import {
  BadRequestException,
  ForbiddenException,
  Get,
  Injectable,
  NotFoundException,
  Query,
  StreamableFile,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Between, In } from "typeorm";
import * as fs from "fs";
import * as path from "path";
import { diskStorage } from "multer";
import { Response } from "express";
import { LessonPlan } from "./lesson-plan.entity";
import { Deadline } from "../deadlines/deadline.entity";
import { UnitsService } from "../units/units.service";
import { DeadlinesService } from "../deadlines/deadlines.service";
import { UpdateStatusDto } from "./dto/update-status.dto";
import AdmZip = require('adm-zip');
import { PDFDocument } from 'pdf-lib';
import * as mammoth from 'mammoth';
import * as cheerio from 'cheerio'; /// để quét ảnh trong word
const pdf = require('pdf-parse');
// import archiver from "archiver";
const archiver = require("archiver");

import { UnitType } from "src/units/unit.entity";
import { AssignedByType } from "src/deadlines/deadline.entity";
import { User } from "src/users/user.entity";
import { CreateLessonPlanDto } from "./dto/create-lesson-plan.dto";

@Injectable()
export class LessonPlansService {
  constructor(
    @InjectRepository(LessonPlan)
    private readonly lessonPlanRepository: Repository<LessonPlan>, // Để lưu giáo án

   

    // Nếu bạn vẫn cần một cái repo chung hoặc repo thứ 3, phải có InjectRepository
    // Nếu không dùng thì nên xóa dòng dưới đây đi
    @InjectRepository(LessonPlan)
    private repo: Repository<LessonPlan>,

    private units: UnitsService,
    private deadlineService: DeadlinesService
    
  ) {}
  private slugify(text?: string) {
  if (!text) return "giao-an";

  return text
    .toLowerCase()
    // 🔥 bắt buộc xử lý đ/Đ
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    // bỏ dấu tiếng Việt
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    // ký tự lạ → -
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .substring(0, 100);
}

  async getMonthlyStats() {
    const now = new Date();

    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const previousMonth = currentMonth === 1 ? 12 : currentMonth - 1;
    const previousMonthYear =
      currentMonth === 1 ? currentYear - 1 : currentYear;

    const currentCount = await this.repo.count({
      where: {
        submittedAt: Between(
          new Date(currentYear, currentMonth - 1, 1),
          new Date(currentYear, currentMonth, 0)
        ),
      },
    });

    const previousCount = await this.repo.count({
      where: {
        submittedAt: Between(
          new Date(previousMonthYear, previousMonth - 1, 1),
          new Date(previousMonthYear, previousMonth, 0)
        ),
      },
    });

    let percent = 0;
    if (previousCount > 0) {
      percent = ((currentCount - previousCount) / previousCount) * 100;
    }

    return {
      current: currentCount,
      previous: previousCount,
      percent: Math.round(percent),
    };
  }
// --- HÀM Nộp chính
async createSubmission(dto: any, file: Express.Multer.File, user: any) {
  // 1. Lấy thông tin deadline
  const dl = await this.deadlineService.findOne(Number(dto.deadlineId));
  if (!dl) throw new NotFoundException('Không tìm thấy thời hạn nộp bài.');

  // 2. Kiểm tra chữ ký tổng quát trong ZIP
  const status = await this.checkZipSignatures(file);

  // 3. Kiểm tra ZIP rỗng
  if (status.total === 0) {
    return { 
      requiresConfirm: false, 
      message: "❌ Tệp ZIP không chứa giáo án (.docx, .pdf) hợp lệ." 
    };
  }

  // 4. Xử lý logic Xác nhận nộp (nếu chưa ký đủ)
  if (!status.allSigned && dto.forceUpload !== 'true') {
    return {
      requiresConfirm: true,
      message: `${status.message}. Bạn vẫn muốn nộp chứ?`,
      data: status
    };
  }

  // 5. Bung ZIP để lấy danh sách file thực tế
  const zip = new AdmZip(file.path);
  const validEntries = zip.getEntries().filter(e => 
    !e.isDirectory && 
    (e.entryName.toLowerCase().endsWith('.docx') || e.entryName.toLowerCase().endsWith('.pdf'))
  );

  // 6. Tính toán GroupId chung
  const sharedGroupId = Number(dto.groupId) || (dl.id * 1000 + user.unitId);

  // 7. Tạo danh sách các đối tượng Entity (Sử dụng .create để khớp Type)
  const entities = validEntries.map((entry) => {
    return this.lessonPlanRepository.create({
      week: dl.week,
      month: dl.month,
      year: dl.year,
      title: `${dl.title} (${entry.name})`,
      unitId: user.unitId,
      submittedById: user.id,
      status: status.allSigned ? 'DA_KY' : 'CHUA_KY',
      isValid: status.allSigned ? 1 : 0,
      filePath: file.path, 
      fileName: entry.entryName,
      submittedAt: new Date(),
      deadlineId: dl.id,
      groupId: sharedGroupId,
      type: 'SUBMISSION'
    } as any); // Thêm 'as any' nếu DTO của bạn vẫn còn lệch với Entity);
  });
  // Việc truyền mảng 'entities' vào save() sẽ khớp với Overload dành cho mảng
// 2Lưu mảng entities (Khớp với Overload 1 of 3)
const savedLessons = await this.lessonPlanRepository.save(entities);
  // 9. Trả về kết quả
  return {
    requiresConfirm: false,
    data: savedLessons,
    message: `✅ Đã nộp thành công ${savedLessons.length} giáo án.`
  };
}

  // --- HÀM PHỤ 1: DUYỆT TỆP ZIP ---
  async checkZipSignatures(file: Express.Multer.File) {
    let totalFiles = 0;   // KHAI BÁO BIẾN TẠI ĐÂY
    let signedCount = 0;

    try {
      const zip = new AdmZip(file.path);
      const entries = zip.getEntries();

      for (const entry of entries) {
        const name = entry.entryName.toLowerCase();
        // Bỏ qua file rác hệ thống
        if (entry.isDirectory || name.includes('macosx') || name.split('/').pop()?.startsWith('~$')) continue;

        if (name.endsWith('.docx') || name.endsWith('.pdf')) {
          totalFiles++; // Sửa lỗi ts(2304) bằng cách dùng biến đã khai báo ở trên
          
          const isSigned = name.endsWith('.docx') 
          ? await this.processDocx(entry.getData()) 
          : await this.processPdf(entry.getData());
          
          if (isSigned) signedCount++;
        }
      }

      return {
        total: totalFiles,
        signed: signedCount,
        allSigned: totalFiles > 0 && totalFiles === signedCount,
        message: `Đã có ${signedCount}/${totalFiles} file đã ký`
      };
    } catch (error) {
      return { total: 0, signed: 0, allSigned: false, message: "Lỗi quét tệp ZIP" };
    }
  }

  // --- HÀM PHỤ 2: QUÉT PDF (Trang 2 trở đi) ---
  private async processPdf(pdfBuffer: Buffer): Promise<boolean> {
    try {
      const pdf = require('pdf-parse');
      const pdfData = await pdf(pdfBuffer);
      const fullText = pdfData.text.toUpperCase();
      
      // Mốc "KẾT LUẬN" nằm ở trang 2
      const hasMarker = fullText.includes("KẾT LUẬN") || fullText.includes("PHÊ DUYỆT");

      const pdfDoc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
      const pages = pdfDoc.getPages();

      // Quét từ trang 2 (i = 1)
      for (let i = 1; i < pages.length; i++) {
        const page = pages[i];
        const resources = (page as any).node.get(pdfDoc.context.obj('Resources'));
        const xObjects = resources?.get(pdfDoc.context.obj('XObject'));

        if (xObjects) {
          const xObjectKeys = xObjects.keys();
          for (const key of xObjectKeys) {
            const xObject = xObjects.get(key);
            if (xObject.get(pdfDoc.context.obj('Subtype'))?.toString() === '/Image') {
              // Xác nhận có chữ ký nếu có mốc nội dung hoặc ở trang cuối
              if (hasMarker || i === pages.length - 1) return true;
            }
          }
        }
      }
      return false;
    } catch (e) {
      return false;
    }
  }
  // --- HÀM PHỤ 3: QUÉT WORD (Tìm ảnh chữ ký) ---
  private async processDocx(buffer: Buffer): Promise<boolean> {
    try {
      // Dùng mammoth để tìm thẻ <img> 
      const result = await mammoth.convertToHtml({ buffer: buffer });
      const html = result.value.toUpperCase();
      
      const hasImage = html.includes('<IMG');
      const hasMarker = html.includes("PHÊ DUYỆT") || html.includes("ĐẠI ĐỘI TRƯỞNG")|| html.includes("KẾT LUẬN");

      return hasImage && hasMarker;
    } catch (error) {
      return false;
    }
  }


  async downloadGroupZip(groupId: number, res: Response) {  
    const files = await this.repo.find({
      where: { groupId },
      relations: ["unit", "deadline"],
      order: { submittedAt: "ASC" },
    });

    if (!files.length) {
      throw new NotFoundException("Không có giáo án trong nhóm này");
    }

    const first = files[0];
    const { unit, deadline } = first;

    const safeUnit = unit.name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^\w\d]+/g, "_")
      .toLowerCase();

    const zipName = `giao_an_${safeUnit}_tuan_${deadline.week}_thang_${deadline.month}.zip` || `giao_an_${safeUnit}_tuan_${deadline.week}_thang_${deadline.month}.rar`;

    res.setHeader("Content-Disposition", `attachment; filename="${zipName}"`);
    res.setHeader("Content-Type", "application/zip");

    const archive = archiver("zip","rar", { zlib: { level: 9 } });
    archive.pipe(res);

    for (const f of files) {
      const filePath = path.join(
        process.cwd(),
        "uploads",
        "lesson-plans",
        f.fileName
      );

      if (fs.existsSync(filePath)) {
        archive.file(filePath, { name: f.fileName });
      }
    }

    await archive.finalize();
  }
  async downloadSingleZip(id: number, res: Response) {
    // 1. Lấy bản ghi mới nhất theo id (khớp với logic của bạn)
    const plan = await this.repo.findOne({
      where: { id },
      order: { submittedAt: "DESC" },
    });

    if (!plan) {
      throw new NotFoundException("Không tìm thấy giáo án trong nhóm này.");
    }

    // 2. Xử lý đường dẫn file
    // Đảm bảo plan.filePath lưu từ root project (ví dụ: 'uploads/abc.zip')
    const fullPath = path.isAbsolute(plan.filePath) 
      ? plan.filePath 
      : path.join(process.cwd(), plan.filePath);

    // 3. Kiểm tra sự tồn tại của file vật lý
    if (!fs.existsSync(fullPath)) {
      console.error(`[File Error] Không tìm thấy file tại: ${fullPath}`);
      throw new NotFoundException("Tệp tin ZIP không còn tồn tại trên máy chủ.");
    }

    // 4. Thực hiện Download
    // res.download tự động xử lý Stream và Header Content-Disposition
    // plan.fileName lấy từ cột fileName trong MySQL của bạn
    return res.download(fullPath, plan.fileName, (err) => {
      if (err) {
        console.error("Lỗi khi đang truyền file:", err);
        if (!res.headersSent) {
          res.status(500).send("Không thể tải file.");
        }
      }
    });
  }
  async downloadLesson(id: number, user: any, res: Response) {
    const lesson = await this.repo.findOne({ where: { id } });
  
    if (!lesson) {
      throw new NotFoundException("Không tìm thấy giáo án");
    }
  
    // TEMPLATE: ai cũng tải được
    if (lesson.type !== "TEMPLATE") {
      // SUBMISSION: check quyền
      if (user.role !== "ADMIN" && lesson.unitId !== user.unitId) {
        throw new ForbiddenException("Không có quyền tải file này");
      }
    }
  
    const filePath = path.resolve(lesson.filePath);
  
    if (!fs.existsSync(filePath)) {
      throw new NotFoundException("File không tồn tại");
    }
  
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${lesson.fileName}"`
    );
    res.setHeader("Content-Type", "application/zip");
  
    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  }
  async searchGroups(filter: {
    week?: number;
    month?: number;
    status?: string;
    keyword?: string;
  }) {
    const qb = this.repo
      .createQueryBuilder("lp")
      .leftJoin("lp.unit", "unit")
      .leftJoin("lp.deadline", "deadline")
      .select([
        "lp.groupId AS groupId",
        "MAX(lp.submittedAt) AS submittedAt",
        // "COUNT(lp.id) AS fileCount",
        "MAX(lp.status) AS status",

        "unit.id AS unitId",
        "unit.name AS unitName",

        "deadline.week AS week",
        "deadline.month AS month",
        "deadline.title AS title",
      ])
      // ⭐ CHỈ DEADLINE TỪ LỮ ĐOÀN
      .where("deadline.assignedBy IN (:...assignedBy)", {
        assignedBy: [
          AssignedByType.LU_DOAN,
          AssignedByType.TIEU_DOAN,
          AssignedByType.DAI_DOI,
        ],
      })
      .groupBy("lp.groupId")
      .addGroupBy("unit.id")
      .addGroupBy("unit.name")
      .addGroupBy("deadline.week")
      .addGroupBy("deadline.month")
      .addGroupBy("deadline.title");

    if (filter.week) qb.andWhere("deadline.week = :week", filter);
    if (filter.month) qb.andWhere("deadline.month = :month", filter);
    if (filter.status) qb.andWhere("lp.status = :status", filter);
    if (filter.keyword)
      qb.andWhere("deadline.title LIKE :kw", {
        kw: `%${filter.keyword}%`,
      });

    return qb.orderBy("submittedAt", "DESC").getRawMany();
  }

  async getSubmissionHistory(user: User, page = 1, limit = 8) {
    /* ================= 1️⃣ LẤY ĐƠN VỊ USER ================= */
    const unit = await this.units.findOne(user.unitId);
    if (!unit) return { data: [], total: 0 };
  
    // Lữ đoàn không có lịch sử nộp
    if (unit.type === UnitType.LU_DOAN) {
      return { data: [], total: 0 };
    }
  
    /* ================= 2️⃣ MAP CẤP GIAO ================= */
    const ASSIGNED_BY_MAP: Record<UnitType, AssignedByType[]> = {
      [UnitType.TIEU_DOAN]: [AssignedByType.LU_DOAN],
      [UnitType.DAI_DOI]: [
        AssignedByType.LU_DOAN,
        AssignedByType.TIEU_DOAN,
      ],
      [UnitType.TRUNG_DOI]: [AssignedByType.DAI_DOI],
      [UnitType.LU_DOAN]: [],
    };
  
    /* ================= 3️⃣ QUERY ================= */
    const qb = this.repo
      .createQueryBuilder("lp")
      .leftJoin("lp.deadline", "deadline")
      // ✅ JOIN đơn vị giao
      .leftJoin("deadline.assignedByUnit", "assignedUnit")
      .where("lp.unitId = :unitId", { unitId: unit.id })
      .andWhere("deadline.assignedBy IN (:...assignedBy)", {
        assignedBy: ASSIGNED_BY_MAP[unit.type],
      })
  
      /* ===== GROUP THEO FOLDER ===== */
      .select([
        "lp.groupId AS groupId",
        "MAX(lp.submittedAt) AS submittedAt",
        "MAX(lp.status) AS status",
  
        "deadline.title AS title",
        "deadline.week AS week",
        "deadline.month AS month",
  
        // ✅ ĐƠN VỊ GIAO CỤ THỂ
        "assignedUnit.id AS assignedByUnitId",
        "assignedUnit.name AS assignedByUnitName",
        "assignedUnit.type AS assignedByUnitType",
      ])
      .groupBy("lp.groupId")
      .addGroupBy("deadline.title")
      .addGroupBy("deadline.week")
      .addGroupBy("deadline.month")
      .addGroupBy("assignedUnit.id")
      .addGroupBy("assignedUnit.name")
      .addGroupBy("assignedUnit.type")
      .orderBy("submittedAt", "DESC");
  
    /* ================= 4️⃣ TOTAL ================= */
    const total = await qb.getRawMany().then((r) => r.length);
  
    /* ================= 5️⃣ DATA ================= */
    const data = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getRawMany();
  
    return { data, total };
  }
  

  // ======================
  // FIND BY UNIT
  // ======================
  async findByUnit(unitId: number, week?: number, month?: number) {
    const qb = this.repo
      .createQueryBuilder("lp")
      .leftJoinAndSelect("lp.unit", "unit")
      .leftJoinAndSelect("lp.submittedBy", "submittedBy")
      .leftJoinAndSelect("lp.deadline", "deadline")
      .where("lp.unitId = :unitId", { unitId });

    if (week) qb.andWhere("lp.week = :week", { week });
    if (month) qb.andWhere("lp.month = :month", { month });

    return qb.orderBy("lp.submittedAt", "DESC").getMany();
  }

  findMine(unitId: number) {
    return this.repo.find({
      where: { unitId },
      relations: ["unit"],
      order: { submittedAt: "DESC" },
    });
  }

  async getSubordinateLessons(deadlineId: number, user: any) {
    const unit = await this.units.findOne(user.unitId);

    let childType: UnitType | null = null;

    if (unit.type === UnitType.TIEU_DOAN) {
      childType = UnitType.DAI_DOI;
    }

    if (unit.type === UnitType.DAI_DOI) {
      childType = UnitType.TRUNG_DOI;
    }

    if (!childType) return [];

    // 🔥 LẤY ĐÚNG CẤP DƯỚI CỦA ĐƠN VỊ HIỆN TẠI
    const childUnits = await this.units.findByTypeAndParent(childType, unit.id);

    const childUnitIds = childUnits.map((u) => u.id);

    if (childUnitIds.length === 0) return [];

    return this.repo.find({
      where: {
        deadlineId,
        unitId: In(childUnitIds),
      },
      relations: ["unit"],
      order: { submittedAt: "DESC" },
    });
  }

  //   // ======================
  // UPDATE STATUS
  // ======================
  async updateStatus(id: number, dto: UpdateStatusDto) {
    const plan = await this.repo.findOne({ where: { id } });
    if (!plan) throw new NotFoundException("Không tìm thấy giáo án");

    plan.status = dto.status as "DA_KY" | "CHUA_KY";
    return this.repo.save(plan);
  }
  async getVisibleLessonPlans(user: any) {
    const unit = await this.units.findOne(user.unitId);

    let visibleUnitIds: number[] = [];

    // 1️⃣ Lữ đoàn → thấy Tiểu đoàn + Đại đội
    if (unit.type === "LU_DOAN") {
      const children = await this.units.getChildrenUnits(unit.id); // Tiểu đoàn
      const daiDoi = (
        await Promise.all(
          children.map((c) => this.units.getChildrenUnits(c.id))
        )
      ).flat(); // Đại đội

      visibleUnitIds = [
        ...children.map((c) => c.id),
        ...daiDoi.map((d) => d.id),
      ];
    }

    // 2️⃣ Tiểu đoàn → CHỈ thấy Đại đội (❌ không Trung đội)
    else if (unit.type === "TIEU_DOAN") {
      const daiDoi = await this.units.getChildrenUnits(unit.id);
      visibleUnitIds = daiDoi.map((d) => d.id);
    }

    // 3️⃣ Đại đội → thấy Trung đội
    else if (unit.type === "DAI_DOI") {
      const trungDoi = await this.units.getChildrenUnits(unit.id);
      visibleUnitIds = trungDoi.map((t) => t.id);
    }

    // 4️⃣ Trung đội → chỉ thấy của mình
    else if (unit.type === "TRUNG_DOI") {
      visibleUnitIds = [unit.id];
    }

    return this.repo.find({
      where: visibleUnitIds.map((id) => ({ unitId: id })),
      relations: ["unit", "submittedBy", "deadline"],
      order: { submittedAt: "DESC" },
    });
  }

  // ======================
  // FIND ALL
  // ======================
  async findAll() {
    return this.repo.find({
      relations: ["unit", "submittedBy", "deadline"],
      order: { submittedAt: "DESC" },
    });
  }

  // ======================
  // FIND BY USER
  // ======================
  async findForUser(userId: number) {
    return this.repo.find({
      where: { submittedById: userId },
      relations: ["unit", "deadline"],
      order: { submittedAt: "DESC" },
    });
  }

  // ======================
  // SEARCH ADVANCED
  // ======================
  async search(filter: {
    unitId?: number;
    unitName?: string;
    name?: string;
    week?: number;
    month?: number;
    status?: string;
    keyword?: string;
  }) {
    const qb = this.repo
      .createQueryBuilder("lp")
      .leftJoinAndSelect("lp.unit", "unit")
      .leftJoinAndSelect("lp.submittedBy", "submittedBy")
      .leftJoinAndSelect("lp.deadline", "deadline");

    if (filter.unitId)
      qb.andWhere("lp.unitId = :unitId", { unitId: filter.unitId });
    if (filter.unitName)
      qb.andWhere("unit.name LIKE :unitName", {
        unitName: `%${filter.unitName}%`,
      });
    if (filter.name)
      qb.andWhere("lp.fileName LIKE :name", { name: `%${filter.name}%` });
    if (filter.week) qb.andWhere("lp.week = :week", { week: filter.week });
    if (filter.month) qb.andWhere("lp.month = :month", { month: filter.month });
    if (filter.status)
      qb.andWhere("lp.status = :status", { status: filter.status });
    if (filter.keyword)
      qb.andWhere("lp.fileName LIKE :kw", { kw: `%${filter.keyword}%` });

    return qb.orderBy("lp.id", "DESC").getMany();
  }

  

  async getRecentSubmittedToLuDoan({
    week,
    month,
    year,
    limit = 20,
  }: {
    week: number;
    month: number;
    year: number;
    limit?: number;
  }) {
    return await this.repo
      .createQueryBuilder("lp")
      .leftJoin("lp.unit", "unit")
      .leftJoin("lp.deadline", "deadline")
      .where("deadline.assignedBy = :lv", { lv: "LU_DOAN" })
      .andWhere("unit.type IN (:...allowed)", {
        allowed: ["DAI_DOI", "TIEU_DOAN"],
      })
      .andWhere("lp.week = :week", { week })
      .andWhere("lp.month = :month", { month })
      .andWhere("lp.year = :year", { year })
      .select([
        "lp.groupId AS groupId",
        "unit.name AS unitName",
        "lp.week AS week",
        "lp.month AS month",
        "MAX(lp.title) AS title",
        // "COUNT(lp.id) AS fileCount",
        "MAX(lp.submittedAt) AS submittedAt",
      ])

      .groupBy("lp.groupId")
      .addGroupBy("unit.name")
      .addGroupBy("lp.week")
      .addGroupBy("lp.month")
      .orderBy("submittedAt", "DESC")
      .limit(limit)
      .getRawMany();
  }

  private async adminDelete(plan: LessonPlan, admin: any) {
    const filePath = path.join(
      process.cwd(),
      "uploads",
      "lesson-plans",
      plan.fileName
    );

    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    await this.repo.remove(plan);

    return {
      message: "ADMIN xoá giáo án thành công",
    };
  }

  private async userDelete(plan: LessonPlan) {
    const filePath = path.join(
      process.cwd(),
      "uploads",
      "lesson-plans",
      plan.fileName
    );

    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    await this.repo.remove(plan);

    return {
      message: "Xoá giáo án thành công (USER)",
      id: plan.id,
    };
  }
 async removeGroup(groupId: number, user: any) {
  const plans = await this.repo.find({
    where: { groupId },
    relations: ["submittedBy"],
    order: { submittedAt: "ASC" },
  });

  if (!plans.length) {
    throw new NotFoundException("Không tìm thấy giáo án");
  }

  // ✅ chỉ cho xoá nếu là người nộp
  if (plans[0].submittedById !== user.id) {
    throw new ForbiddenException("Không có quyền gỡ giáo án này");
  }

  // ✅ giới hạn 24h (lấy file đầu tiên)
  const TIME_LIMIT = 24 * 60 * 60 * 1000;
  const submittedAt = plans[0].submittedAt?.getTime() ?? 0;

  if (Date.now() - submittedAt > TIME_LIMIT) {
    throw new ForbiddenException("Đã quá hạn 24h");
  }

  // ✅ xoá file vật lý + db
  for (const plan of plans) {
    const filePath = path.join(
      process.cwd(),
      "uploads",
      "lesson-plans",
      plan.fileName
    );

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  await this.repo.remove(plans);

  return { message: "Đã gỡ toàn bộ giáo án trong nhóm" };
}


async uploadTemplate(
  admin: User,
  dto: {
    title: string;
    week?: number;
    month: number;
    year: number;
  },
  file: Express.Multer.File,
) {
  // 🔐 chỉ ADMIN
  if (admin.role !== "ADMIN") {
    throw new ForbiddenException("Chỉ ADMIN được upload giáo án mẫu");
  }

  // 📎 bắt buộc có file
  if (!file) {
    throw new BadRequestException("Chưa chọn file giáo án mẫu (.zip)");
  }

  // 🧾 chỉ cho ZIP
  if (!file.originalname.toLowerCase().endsWith(".zip")) {
    throw new BadRequestException("Chỉ cho phép upload file .zip");
  }

  // =========================
  // 🔥 RENAME FILE THEO TIÊU ĐỀ
  // =========================
  const oldPath = file.path;
  const dir = path.dirname(oldPath);

  const newFileName =
    this.slugify(dto.title) + "-" + Date.now() + ".zip";

  const newPath = path.join(dir, newFileName);

  fs.renameSync(oldPath, newPath);

  // cập nhật lại thông tin file
  file.filename = newFileName;
  file.path = newPath;

  // =========================
  // 💾 LƯU DB
  // =========================
  const template = new LessonPlan();

  template.title = dto.title;
  template.week = dto.week ?? null;
  template.month = dto.month;
  template.year = dto.year;

  template.fileName = file.filename; // ✅ tên mới
  template.filePath = file.path;     // ✅ path mới

  template.type = "TEMPLATE";
  template.status = "DA_KY";

  template.unitId = null;
  template.deadlineId = null;

  template.submittedById = admin.id;

  return await this.repo.save(template);
}
async getTemplates(filter: {
  week?: number;
  month?: number;
  year?: number;
  keyword?: string;
  page?: number;
  limit?: number;
}) {
  const {
    week,
    month,
    year,
    keyword,
    page = 1,
    limit = 5,
  } = filter;

  const qb = this.repo.createQueryBuilder("lp");

  // ===== ĐIỀU KIỆN BẮT BUỘC =====
  qb.where("lp.type = :type", { type: "TEMPLATE" });

  // ===== LỌC =====
  if (week !== undefined) {
    qb.andWhere("lp.week = :week", { week });
  }

  if (month !== undefined) {
    qb.andWhere("lp.month = :month", { month });
  }

  if (year !== undefined) {
    qb.andWhere("lp.year = :year", { year });
  }

  if (keyword) {
    qb.andWhere("lp.title LIKE :kw", {
      kw: `%${keyword}%`,
    });
  }

  // ===== SẮP XẾP =====
  qb.orderBy("lp.submittedAt", "DESC");

  // ===== PHÂN TRANG =====
  qb.skip((page - 1) * limit).take(limit);

  const [data, total] = await qb.getManyAndCount();

  return {
    data,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}






  // ======================
  // UN-SUBMITTED UNITS
  // ======================

  async getUnsubmittedUnits() {
    const deadline = await this.deadlineService.findDeadlineOfCurrentWeek();

    if (!deadline) {
      return { unsubmitted: [], count: 0, deadline: null };
    }

    const allUnits = await this.units.findAll();

    const submitted = await this.repo
      .createQueryBuilder("lp")
      .select("DISTINCT lp.unitId")
      .where("lp.deadlineId = :id", { id: deadline.id })
      .getRawMany();

    const submittedIds = submitted.map((u) => u.lp_unitId);

    const unsubmitted = allUnits.filter((u) => !submittedIds.includes(u.id));

    return {
      count: unsubmitted.length,
      unsubmitted,
      deadline,
    };
  }
  // async getDashboardRecentForLuDoan({ limit = 10 }: { limit?: number }) {
    async getDashboardRecentForLuDoan() {
    return await this.repo
      .createQueryBuilder("lp")
      .leftJoin("lp.unit", "unit")
      .leftJoin("lp.deadline", "deadline")
      // ✅ JOIN ĐƠN VỊ GIAO
      .leftJoin("deadline.assignedByUnit", "assignedUnit")
  
      .where("deadline.assignedBy IN (:...assignedBy)", {
        assignedBy: [
          AssignedByType.LU_DOAN,
          AssignedByType.TIEU_DOAN,
          AssignedByType.DAI_DOI,
        ],
      })
      .andWhere("unit.type IN (:...types)", {
        types: ["TIEU_DOAN", "DAI_DOI", "TRUNG_DOI"],
      })
  
      .select([
        "MAX(lp.id) AS lessonId",
        "lp.groupId AS groupId",
  
        // ===== ĐƠN VỊ NỘP =====
        "unit.name AS unitName",
        "unit.type AS unitType",
  
        // ===== ĐƠN VỊ GIAO =====
        "assignedUnit.id AS assignedByUnitId",
        "assignedUnit.name AS assignedByUnitName",
        "assignedUnit.type AS assignedByUnitType",
  
        "deadline.week AS week",
        "deadline.month AS month",
        "MAX(deadline.title) AS title",
        "MAX(lp.status) AS status",
        "MAX(lp.submittedAt) AS submittedAt",
      ])
  
      .groupBy("lp.groupId")
      .addGroupBy("unit.name")
      .addGroupBy("unit.type")
      .addGroupBy("assignedUnit.id")
      .addGroupBy("assignedUnit.name")
      .addGroupBy("assignedUnit.type")
      .addGroupBy("deadline.week")
      .addGroupBy("deadline.month")
  
      .orderBy("submittedAt", "DESC")
      // .limit(limit)
      .getRawMany();
  }
  




}
