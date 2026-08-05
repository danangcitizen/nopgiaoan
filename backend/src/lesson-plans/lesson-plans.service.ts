import {
  BadGatewayException,
  BadRequestException,
  ForbiddenException,
  Get,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  Query,
  StreamableFile,
  UnauthorizedException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Between, In, DeepPartial, FindOptionsWhere } from "typeorm";
import * as fs from "fs";
import * as path from "path";
import { diskStorage } from "multer";
import { Response } from "express";
import { LessonPlan, LessonPlanValidStatus } from "./lesson-plan.entity";
import { Deadline } from "../deadlines/deadline.entity";
import { UnitsService } from "../units/units.service";
import { DeadlinesService } from "../deadlines/deadlines.service";
import { UpdateStatusDto } from "./dto/update-status.dto";
import AdmZip = require("adm-zip");
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import * as mammoth from "mammoth";
import * as cheerio from "cheerio"; /// để quét ảnh trong word
import { exec } from "child_process";
import * as os from "os";
import * as fontkit from "@pdf-lib/fontkit";
import { promisify } from "util";
const execAsync = promisify(exec);
const pdf = require("pdf-parse");
const archiver = require("archiver");
import { createHash } from "crypto";
import sharp from "sharp";
import FormData from "form-data";

const SOFFICE_PATH = `"C:\\Program Files\\LibreOffice\\program\\soffice.exe"`;
import { UnitType } from "src/units/unit.entity";
import { AssignedByType } from "src/deadlines/deadline.entity";
import { User } from "src/users/user.entity";
import { CreateLessonPlanDto, GetLessonStatsDto } from "./dto/create-lesson-plan.dto";
import * as bcrypt from "bcryptjs";
import { ApprovalLogsService } from "src/approval-logs/approval-logs.service";
import { NotificationsService } from "src/notification/notification.service";
import { DigitalSignature } from "src/digital-signatures/digital-signature.entity";
import { DigitalSignaturesService } from "src/digital-signatures/digital-signature.service";
import { CreateApprovalLogDto } from "src/approval-logs/dto/create-approval-log.dto";
import { ApprovalAction, ApprovalLog } from "src/approval-logs/approval-log.entity";
import { log } from "console";
import { UpdateValidDto } from "src/approval-logs/update-valid.dto";
import { data } from "node_modules/cheerio/dist/commonjs/api/attributes";
import { race } from "rxjs";
import { UsersService } from "src/users/users.service";
import { UsersModule } from "src/users/users.module";
import axios from "axios";

@Injectable()
export class LessonPlansService {
  constructor(
    @InjectRepository(LessonPlan)
    private readonly lessonPlanRepository: Repository<LessonPlan>,

    @InjectRepository(Deadline)
    private readonly deadlineRepository: Repository<Deadline>,

    private readonly unitsService: UnitsService,
    private readonly deadlineService: DeadlinesService,
    private readonly digitalSignatureService: DigitalSignaturesService,
    private readonly approvalLogsService: ApprovalLogsService,
    private readonly notificationService: NotificationsService,
    private readonly usersService: UsersService,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>
  ) {}
  private slugify(text?: string) {
    if (!text) return "giao-an";

    return (
      text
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
        .substring(0, 100)
    );
  }
  // private async convertDocxBufferToPdf(buffer: Buffer): Promise<Buffer> {
  //   const tmpDir = path.join(os.tmpdir(), `docx2pdf-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  //   fs.mkdirSync(tmpDir, { recursive: true });

  //   const inputPath = path.join(tmpDir, "input.docx");
  //   fs.writeFileSync(inputPath, buffer);

  //   // ✅ Mỗi lần convert dùng 1 profile LibreOffice RIÊNG (không dùng profile mặc định của Windows user).
  //   // Đây là nguyên nhân gây lỗi "exit code 1, stdout/stderr rỗng": có 1 process soffice.bin khác
  //   // (treo lại từ lần convert trước, hoặc Quickstarter chạy nền) đang giữ lock trên profile mặc định.
  //   const userProfileDir = path.join(tmpDir, "lo_profile");
  //   const userInstallUrl = `file:///${userProfileDir.replace(/\\/g, "/")}`;

  //   try {
  //     const { stdout, stderr } = await execAsync(`${SOFFICE_PATH} --headless --norestore -env:UserInstallation=${userInstallUrl} --convert-to pdf --outdir "${tmpDir}" "${inputPath}"`, {
  //       timeout: 60000,
  //     });

  //     const outputPath = path.join(tmpDir, "input.pdf");
  //     if (!fs.existsSync(outputPath)) {
  //       throw new Error(`LibreOffice không tạo ra file PDF. stdout: ${stdout || "(rỗng)"} | stderr: ${stderr || "(rỗng)"}`);
  //     }
  //     return fs.readFileSync(outputPath);
  //   } catch (error: any) {
  //     // Log chi tiết thật để biết nguyên nhân thực sự (trước đây bị nuốt mất)
  //     console.error("Lỗi exec LibreOffice convert:", "| code:", error?.code, "| stdout:", error?.stdout, "| stderr:", error?.stderr, "| message:", error?.message);
  //     throw error;
  //   } finally {
  //     fs.rmSync(tmpDir, { recursive: true, force: true });
  //   }
  // }
  private async convertDocxToPdf(filePath: string): Promise<Buffer> {
    try {
      const form = new FormData();

      form.append("files", fs.createReadStream(filePath), {
        filename: path.basename(filePath),
        contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });

      const response = await axios.post("http://localhost:3001/forms/libreoffice/convert", form, {
        headers: form.getHeaders(),
        responseType: "arraybuffer",
        timeout: 60000,
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
      });

      return Buffer.from(response.data);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new BadGatewayException(`Không thể chuyển đổi DOCX sang PDF. Gotenberg trả về: ${error.response?.status ?? error.message}`);
      }

      throw new InternalServerErrorException("Có lỗi xảy ra khi chuyển đổi DOCX sang PDF.");
    }
  }
  async getMonthlyStats() {
    const now = new Date();

    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const previousMonth = currentMonth === 1 ? 12 : currentMonth - 1;
    const previousMonthYear = currentMonth === 1 ? currentYear - 1 : currentYear;

    const currentCount = await this.lessonPlanRepository.count({
      where: {
        submittedAt: Between(new Date(currentYear, currentMonth - 1, 1), new Date(currentYear, currentMonth, 0)),
      },
    });

    const previousCount = await this.lessonPlanRepository.count({
      where: {
        submittedAt: Between(new Date(previousMonthYear, previousMonth - 1, 1), new Date(previousMonthYear, previousMonth, 0)),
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
  async createSubmission(dto: any, file: Express.Multer.File, user: any) {
    const dl = await this.deadlineService.findOne(Number(dto.deadlineId));
    if (!dl) throw new NotFoundException("Không tìm thấy thời hạn nộp bài.");
    const requiredCount = dl?.requiredCount ?? 1;
    const approvedById = dl.assignedByUnitId || null;

    // 2. Kiểm tra chữ ký tổng quát trong ZIP
    const status = await this.checkZipSignatures(file);

    // 3. Kiểm tra ZIP rỗng
    if (status.total === 0) {
      return {
        requiresConfirm: false,
        message: "❌ Tệp ZIP không chứa giáo án (.docx, .pdf) hợp lệ.",
      };
    }

    // 3.5. KIỂM TRA SỐ LƯỢNG FILE THỪA
    if (status.total > requiredCount) {
      return {
        requiresConfirm: false,
        message: `❌ Trong tệp ZIP (${status.total} tệp) > yêu cầu (${requiredCount} tệp). Vui lòng lọc bỏ tệp thừa.`,
      };
    }

    // 3.6. KIỂM TRA SỐ LƯỢNG FILE THIẾU
    if (status.total < requiredCount && dto.forceUpload !== "true") {
      return {
        requiresConfirm: true,
        message: `⚠️ Trong file ZIP (${status.total} tệp) chưa đủ với yêu cầu (${requiredCount} tệp). Bạn vẫn muốn nộp đợt này chứ?`,
        data: status,
      };
    }

    // 4. Xử lý logic Xác nhận nộp do CHƯA KÝ
    if (!status.allSigned && dto.forceUpload !== "true") {
      return {
        requiresConfirm: true,
        message: `${status.message}. Bạn vẫn muốn nộp chứ?`,
        data: status,
      };
    }

    // 5. Bung ZIP
    const zip = new AdmZip(file.path);
    const validEntries = zip.getEntries().filter((e) => !e.isDirectory && (e.entryName.toLowerCase().endsWith(".docx") || e.entryName.toLowerCase().endsWith(".pdf")));

    // 6. Tính toán GroupId và Thư mục lưu trữ
    const sharedGroupId = Number(dto.groupId) || dl.id * 1000 + user.unitId;
    const isOverdue = dl.dueDate ? new Date() > new Date(dl.dueDate) : false;

    const baseUploadDir = path.dirname(file.path);
    const extractDir = path.join(baseUploadDir, "extracted", sharedGroupId.toString());

    if (!fs.existsSync(extractDir)) {
      fs.mkdirSync(extractDir, { recursive: true });
    }

    let finalValidStatus: LessonPlanValidStatus = LessonPlanValidStatus.VALID;
    if (status.allSigned) {
      finalValidStatus = LessonPlanValidStatus.INVALID_SIGNATURE;
    } else if (isOverdue) {
      finalValidStatus = LessonPlanValidStatus.OUTDATED;
    }

    const userFindOneService = await this.usersService.findOne(user.id);
    // ✨ CHUẨN HÓA SUBMITTER INFO: Lấy từ thông tin tĩnh của user trong phiên đăng nhập
    const userRank = userFindOneService.rank ? userFindOneService.rank.trim() : "Chưa xác định";
    const userPosition = userFindOneService.position ? userFindOneService.position.trim() : "Giáo viên";
    const userFullName = userFindOneService.fullName ? userFindOneService.fullName.trim() : userFindOneService.username;
    const userUnitName = user.unitName ? user.unitName.trim() : "Chưa xác định";
    const dynamicSubmitterInfo = `${userRank} ${userFullName} - ${userPosition} - ${userUnitName}`.trim();

    // 7. Tạo danh sách các đối tượng Entity
    const entities = validEntries.map((entry) => {
      const pureFileName = entry.entryName.split("/").pop() || "giao_an_loai_le";
      const targetFileName = `${Date.now()}_${path.basename(entry.entryName)}`;
      const targetFilePath = path.join(extractDir, targetFileName);

      fs.writeFileSync(targetFilePath, entry.getData());

      // Tính mã băm SHA-256
      const fileBuffer = fs.readFileSync(targetFilePath);
      const hashSum = createHash("sha256");
      hashSum.update(fileBuffer);
      const singleFileHash = hashSum.digest("hex");

      const data: DeepPartial<LessonPlan> = {
        week: dl.week,
        month: dl.month,
        year: dl.year,
        title: `${dl.title}`,
        unitId: user.unitId,
        submittedById: user.id,
        submitterInfo: dynamicSubmitterInfo, // 🌟 LƯU THÔNG TIN ĐỊNH DANH TĨNH VÀO DB
        status: "CHUA_KY",
        isValid: finalValidStatus,
        filePath: targetFilePath,
        fileName: pureFileName,
        fileHash: singleFileHash,
        submittedAt: new Date(),
        deadlineId: dl.id,
        groupId: sharedGroupId,
        type: "SUBMISSION",
        requiredCount: requiredCount,
        approvedById: approvedById,
        approvedAt: null,
      };

      return this.lessonPlanRepository.create(data);
    });

    // 8. Lưu vào Database
    const savedLessons = await this.lessonPlanRepository.save(entities);

    // 9. Ghi Approval Logs
    const logPromises = savedLessons.map((plan) => {
      return this.approvalLogsService.log({
        lessonPlanId: plan.id,
        approverId: user.id,
        action: ApprovalAction.APPROVE,
        note: `Đồng chí ${userFullName} (${userPosition}) đã nộp giáo án lên hệ thống thành công. Thư mục mã nhóm chung: ${sharedGroupId}.`,
      });
    });
    await Promise.all(logPromises);

    try {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    } catch (e) {
      console.error("Không thể xóa file ZIP tạm:", e.message);
    }

    return {
      requiresConfirm: false,
      data: savedLessons,
      message: `✅ Đã nộp thành công ${savedLessons.length} giáo án lẻ và thiết lập mã băm toàn vẹn.`,
    };
  }

  // --- HÀM PHỤ 1: DUYỆT TỆP ZIP ---
  async checkZipSignatures(file: Express.Multer.File) {
    let totalFiles = 0; // KHAI BÁO BIẾN TẠI ĐÂY
    let signedCount = 0;

    try {
      const zip = new AdmZip(file.path);
      const entries = zip.getEntries();

      for (const entry of entries) {
        const name = entry.entryName.toLowerCase();
        // Bỏ qua file rác hệ thống
        if (entry.isDirectory || name.includes("macosx") || name.split("/").pop()?.startsWith("~$")) continue;

        if (name.endsWith(".docx") || name.endsWith(".pdf")) {
          totalFiles++; // Sửa lỗi ts(2304) bằng cách dùng biến đã khai báo ở trên

          const isSigned = name.endsWith(".docx") ? await this.processDocx(entry.getData()) : await this.processPdf(entry.getData());

          if (isSigned) signedCount++;
        }
      }

      return {
        total: totalFiles,
        signed: signedCount,
        allSigned: totalFiles > 0 && totalFiles === signedCount,
        message: `Đã có ${signedCount}/${totalFiles} file đã ký`,
      };
    } catch (error) {
      return { total: 0, signed: 0, allSigned: false, message: "Lỗi quét tệp ZIP" };
    }
  }

  // --- HÀM PHỤ 2: QUÉT PDF (Trang 2 trở đi) ---
  private async processPdf(pdfBuffer: Buffer): Promise<boolean> {
    try {
      const pdf = require("pdf-parse");
      const pdfData = await pdf(pdfBuffer);
      const fullText = pdfData.text.toUpperCase();

      // Mốc "KẾT LUẬN" nằm ở trang 2
      const hasMarker = fullText.includes("KẾT LUẬN") || fullText.includes("PHÊ DUYỆT");

      const pdfDoc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
      const pages = pdfDoc.getPages();

      // Quét từ trang 2 (i = 1)
      for (let i = 1; i < pages.length; i++) {
        const page = pages[i];
        const resources = (page as any).node.get(pdfDoc.context.obj("Resources"));
        const xObjects = resources?.get(pdfDoc.context.obj("XObject"));

        if (xObjects) {
          const xObjectKeys = xObjects.keys();
          for (const key of xObjectKeys) {
            const xObject = xObjects.get(key);
            if (xObject.get(pdfDoc.context.obj("Subtype"))?.toString() === "/Image") {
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

      const hasImage = html.includes("<IMG");
      const hasMarker = html.includes("PHÊ DUYỆT") || html.includes("ĐẠI ĐỘI TRƯỞNG") || html.includes("KẾT LUẬN");

      return hasImage && hasMarker;
    } catch (error) {
      return false;
    }
  }

  async downloadGroupZip(groupId: number, res: Response) {
    const files = await this.lessonPlanRepository.find({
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

    const archive = archiver("zip", "rar", { zlib: { level: 9 } });
    archive.pipe(res);

    for (const f of files) {
      const filePath = path.join(process.cwd(), "uploads", "lesson-plans", f.fileName);

      if (fs.existsSync(filePath)) {
        archive.file(filePath, { name: f.fileName });
      }
    }

    await archive.finalize();
  }
  async downloadSingleZip(id: number, res: Response) {
    // 1. Lấy bản ghi mới nhất theo id (khớp với logic của bạn)
    const plan = await this.lessonPlanRepository.findOne({
      where: { id },
      order: { submittedAt: "DESC" },
    });

    if (!plan) {
      throw new NotFoundException("Không tìm thấy giáo án trong nhóm này.");
    }

    // 2. Xử lý đường dẫn file
    // Đảm bảo plan.filePath lưu từ root project (ví dụ: 'uploads/abc.zip')
    const fullPath = path.isAbsolute(plan.filePath) ? plan.filePath : path.join(process.cwd(), plan.filePath);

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
    const lesson = await this.lessonPlanRepository.findOne({ where: { id } });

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

    res.setHeader("Content-Disposition", `attachment; filename="${lesson.fileName}"`);
    res.setHeader("Content-Type", "application/zip");

    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  }
  async searchGroups(filter: { week?: number; month?: number; status?: string; keyword?: string }) {
    const qb = this.lessonPlanRepository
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
        assignedBy: [AssignedByType.LU_DOAN, AssignedByType.TIEU_DOAN, AssignedByType.DAI_DOI],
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
    const unit = await this.unitsService.findOne(user.unitId);
    if (!unit) return { data: [], total: 0 };

    // Lữ đoàn không có lịch sử nộp
    if (unit.type === UnitType.LU_DOAN) {
      return { data: [], total: 0 };
    }

    /* ================= 2️⃣ MAP CẤP GIAO ================= */
    const ASSIGNED_BY_MAP: Record<UnitType, AssignedByType[]> = {
      [UnitType.TIEU_DOAN]: [AssignedByType.LU_DOAN],
      [UnitType.DAI_DOI]: [AssignedByType.LU_DOAN, AssignedByType.TIEU_DOAN],
      [UnitType.TRUNG_DOI]: [AssignedByType.DAI_DOI],
      [UnitType.LU_DOAN]: [],
      [UnitType.TIEU_DOAN_CTV]: [AssignedByType.LU_DOAN_C_UY],
      [UnitType.DAI_DOI_CTV]: [AssignedByType.LU_DOAN_C_UY, AssignedByType.TIEU_DOAN_CTV],
      [UnitType.LU_DOAN_C_UY]: [],
    };

    /* ================= 3️⃣ QUERY ================= */
    const qb = this.lessonPlanRepository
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

  async findByUnit(unitId: number, week?: number, month?: number) {
    const qb = this.lessonPlanRepository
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
    return this.lessonPlanRepository.find({
      where: { unitId },
      relations: ["unit"],
      order: { submittedAt: "DESC" },
    });
  }

  async getSubordinateLessons(deadlineId: number, user: any) {
    const unit = await this.unitsService.findOne(user.unitId);

    let childType: UnitType | null = null;

    if (unit.type === UnitType.TIEU_DOAN) {
      childType = UnitType.DAI_DOI;
    }

    if (unit.type === UnitType.DAI_DOI) {
      childType = UnitType.TRUNG_DOI;
    }

    if (!childType) return [];

    // 🔥 LẤY ĐÚNG CẤP DƯỚI CỦA ĐƠN VỊ HIỆN TẠI
    const childUnits = await this.unitsService.findByTypeAndParent(childType, unit.id);

    const childUnitIds = childUnits.map((u) => u.id);

    if (childUnitIds.length === 0) return [];

    return this.lessonPlanRepository.find({
      where: {
        deadlineId,
        unitId: In(childUnitIds),
      },
      relations: ["unit"],
      order: { submittedAt: "DESC" },
    });
  }

  async updateValid(id: number, isValid_: LessonPlanValidStatus, note_: string | undefined, user: User) {
    const plan = await this.lessonPlanRepository.findOne({
      where: { id },
    });
    if (!plan) {
      throw new NotFoundException("Không tìm thấy giáo án trên hệ thống.");
    }
    if (!user?.id) {
      throw new UnauthorizedException("Không xác định được người duyệt.");
    }
    const approverId = user.id;
    if (!plan.submittedById) {
      throw new UnauthorizedException("Không xác định được người gởi.");
    }

    plan.isValid = isValid_;
    await this.lessonPlanRepository.save(plan);

    let action: ApprovalAction;
    if (isValid_ === LessonPlanValidStatus.VALID) {
      action = ApprovalAction.APPROVE;
    } else if (isValid_ === LessonPlanValidStatus.FAILED) {
      action = ApprovalAction.FAILED;
    } else {
      action = ApprovalAction.REJECT;
    }

    const reasonMap: Record<LessonPlanValidStatus, string> = {
      [LessonPlanValidStatus.VALID]: "",
      [LessonPlanValidStatus.INVALID_SIGNATURE]: "Chữ ký không hợp lệ",
      [LessonPlanValidStatus.CORRUPTED]: "File bị lỗi/hỏng",
      [LessonPlanValidStatus.OUTDATED]: "Giáo án đã cũ, không còn hiệu lực",
      [LessonPlanValidStatus.FAILED]: "Giáo án sai yêu cầu",
    };

    const reasonLabel = reasonMap[isValid_];

    if (action === ApprovalAction.APPROVE) {
      await this.approvalLogsService.log({
        lessonPlanId: plan.id,
        approverId,
        action,
        note: `Đồng chí ${user.username} đã duyệt giáo án ${plan.fileName}.`,
      });

      await this.notificationService.createNotification({
        title: "✅ Giáo án được duyệt",
        content: `Giáo án ${plan.fileName} của bạn đã được duyệt.`,
        userId: plan.submittedById,
        refType: "APPROVE",
        refId: plan.id,
      });
    } else if (action === ApprovalAction.FAILED) {
      await this.approvalLogsService.log({
        lessonPlanId: plan.id,
        approverId,
        action,
        note: `Đồng chí ${user.username} đã từ chối duyệt giáo án ${plan.fileName}. Lí do: ${reasonLabel}${note_ ? " - " + note_ : ""}`,
      });

      await this.notificationService.createNotification({
        title: "❌ Giáo án bị từ chối",
        content: `Giáo án ${plan.fileName} của bạn đã bị từ chối. Lí do: ${reasonLabel}${note_ ? " - " + note_ : ""}`,
        userId: plan.submittedById,
        refType: "FAILED",
        refId: plan.id,
      });
    } else {
      await this.approvalLogsService.log({
        lessonPlanId: plan.id,
        approverId,
        action,
        note: `Đồng chí ${user.username} đã từ chối duyệt giáo án ${plan.fileName}. Lí do: ${reasonLabel}${note_ ? " - " + note_ : ""}`,
      });

      await this.notificationService.createNotification({
        title: "❌ Giáo án bị từ chối",
        content: `Giáo án ${plan.fileName} của bạn đã bị từ chối. Lí do: ${reasonLabel}${note_ ? " - " + note_ : ""}`,
        userId: plan.submittedById,
        refType: "REJECT",
        refId: plan.id,
      });
    }

    return plan;
  }

  private async drawHybridStampToFile(filePath: string, user: any, fileHash: string) {
    // Đọc byte dữ liệu từ tệp PDF hiện tại trên ổ cứng server
    const existingPdfBytes = fs.readFileSync(filePath);
    const pdfDoc = await PDFDocument.load(existingPdfBytes);

    // Embed Font chữ đậm nét để ghi nhãn
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const pages = pdfDoc.getPages();
    const lastPage = pages[pages.length - 1]; // Đóng dấu cố định vào trang phê duyệt cuối cùng
    const { width } = lastPage.getSize();

    // Thiết lập tọa độ góc dưới bên phải (vùng trống dưới chữ ĐẠI ĐỘI TRƯỞNG)
    const x = width - 230;
    const y = 50;

    // 📸 PHẦN A: Chèn hình ảnh chữ ký thô nền trong suốt của Chỉ huy
    // Thực tế: Ảnh được lưu trong thư mục hoặc lưu dạng blob trong DB. Ở đây dùng ảnh mẫu tĩnh gắn với user
    const signatureImgPath = path.join(__dirname, `../../uploads/signatures/sig_${user.id}.png`);

    if (fs.existsSync(signatureImgPath)) {
      const imgBuffer = fs.readFileSync(signatureImgPath);
      const embeddedImage = await pdfDoc.embedPng(imgBuffer);

      lastPage.drawImage(embeddedImage, {
        x: x + 40,
        y: y + 15,
        width: 110,
        height: 45,
        opacity: 0.8, // Để mờ nhẹ tạo độ hòa trộn tự nhiên
      });
    }

    // 🔴 PHẦN B: Vẽ Khung Đóng dấu bằng 4 đường thẳng ghép lại thành hình chữ nhật nét đứt
    const boxWidth = 215;
    const boxHeight = 75;
    const borderOptions = {
      borderColor: rgb(0.85, 0.18, 0.18),
      borderWidth: 1.5,
      lineDashArray: [4, 2], // 🎯 Thuộc tính này hoàn toàn hợp lệ đối với drawLine
    };

    // Đường cạnh dưới
    lastPage.drawLine({ start: { x, y }, end: { x: x + boxWidth, y }, ...borderOptions });
    // Đường cạnh phải
    lastPage.drawLine({ start: { x: x + boxWidth, y }, end: { x: x + boxWidth, y: y + boxHeight }, ...borderOptions });
    // Đường cạnh trên
    lastPage.drawLine({ start: { x: x + boxWidth, y: y + boxHeight }, end: { x, y: y + boxHeight }, ...borderOptions });
    // Đường cạnh trái
    lastPage.drawLine({ start: { x, y: y + boxHeight }, end: { x, y }, ...borderOptions });

    // Viết các hàng chữ thông tin chứng thực pháp lý hiển thị rõ ràng khi xem/in ra giấy
    const signerLabel = user.fullName || "VÕ THÀNH CÔNG";
    const rankLabel = user.rank || "Đại úy";
    const positionLabel = user.position || "Đại đội trưởng";

    lastPage.drawText(`KÝ BỞI: ${rankLabel} ${signerLabel.toUpperCase()}`, {
      x: x + 10,
      y: y + 58,
      size: 7.5,
      font: helveticaFont,
      color: rgb(0.85, 0.18, 0.18),
    });

    lastPage.drawText(`CHỨC VỤ: ${positionLabel}`, {
      x: x + 10,
      y: y + 44,
      size: 7.5,
      font: helveticaFont,
      color: rgb(0.85, 0.18, 0.18),
    });

    lastPage.drawText(`THỜI GIAN: ${new Date().toLocaleString("vi-VN")}`, {
      x: x + 10,
      y: y + 30,
      size: 7,
      font: helveticaFont,
      color: rgb(0.85, 0.18, 0.18),
    });

    lastPage.drawText(`MÃ HASH: ${fileHash ? fileHash.substring(0, 16) : "N/A"}...`, {
      x: x + 10,
      y: y + 12,
      size: 6.5,
      font: helveticaFont,
      color: rgb(0.4, 0.4, 0.4),
    });

    // Tiến hành ghi đè dữ liệu mới đã đóng dấu xuống file PDF
    const pdfBytes = await pdfDoc.save();
    fs.writeFileSync(filePath, pdfBytes);
  }
  async getVisibleLessonPlansGroup(user: any) {
    const unit = await this.unitsService.findOne(user.unitId);

    let visibleUnitIds: number[] = [];

    // 1️⃣ Lữ đoàn → thấy Tiểu đoàn + Đại đội
    if (unit.type === "LU_DOAN") {
      const children = await this.unitsService.getChildrenUnits(unit.id); // Tiểu đoàn
      const daiDoi = (await Promise.all(children.map((c) => this.unitsService.getChildrenUnits(c.id)))).flat(); // Đại đội

      visibleUnitIds = [...children.map((c) => c.id), ...daiDoi.map((d) => d.id)];
    }

    // 2️⃣ Tiểu đoàn → CHỈ thấy Đại đội (❌ không Trung đội)
    else if (unit.type === "TIEU_DOAN") {
      const daiDoi = await this.unitsService.getChildrenUnits(unit.id);
      visibleUnitIds = daiDoi.map((d) => d.id);
    }

    // 3️⃣ Đại đội → thấy Trung đội
    else if (unit.type === "DAI_DOI") {
      const trungDoi = await this.unitsService.getChildrenUnits(unit.id);
      visibleUnitIds = trungDoi.map((t) => t.id);
    }

    // 4️⃣ Trung đội → chỉ thấy của mình
    else if (unit.type === "TRUNG_DOI") {
      visibleUnitIds = [unit.id];
    }

    return this.lessonPlanRepository.find({
      where: visibleUnitIds.map((id) => ({ unitId: id })),
      relations: ["unit", "submittedBy", "deadline"],
      order: { submittedAt: "DESC" },
    });
  }
  async getVisibleLessonPlans(user: any) {
    const unit = await this.unitsService.findOne(Number(user.unitId));
    if (!unit) return [];
    let visibleUnitIds: number[] = [unit.id];
    if (unit.type === "LU_DOAN") {
      const children = await this.unitsService.getChildrenUnits(unit.id); // Lấy Tiểu đoàn
      const daiDoi = (await Promise.all(children.map((c) => this.unitsService.getChildrenUnits(c.id)))).flat(); // Làm phẳng mảng Đại đội
      visibleUnitIds = [...visibleUnitIds, ...children.map((c) => c.id), ...daiDoi.map((d) => d.id)];
    } else if (unit.type === "TIEU_DOAN") {
      const daiDoi = await this.unitsService.getChildrenUnits(unit.id);
      visibleUnitIds = [...visibleUnitIds, ...daiDoi.map((d) => d.id)];
    } else if (unit.type === "DAI_DOI") {
      const trungDoi = await this.unitsService.getChildrenUnits(unit.id);
      visibleUnitIds = [...visibleUnitIds, ...trungDoi.map((t) => t.id)];
    } else if (unit.type === "LU_DOAN_C_UY") {
      const children = await this.unitsService.getChildrenUnits(unit.id); // Lấy CTV Tiểu đoàn
      const ctvDaiDoi = (await Promise.all(children.map((c) => this.unitsService.getChildrenUnits(c.id)))).flat(); // Làm phẳng mảng Đại đội
      visibleUnitIds = [...visibleUnitIds, ...children.map((c) => c.id), ...ctvDaiDoi.map((d) => d.id)];
    } else if (unit.type === "TIEU_DOAN_CTV") {
      const children = await this.unitsService.getChildrenUnits(unit.id);
      visibleUnitIds = [...visibleUnitIds, ...children.map((t) => t.id)];
    } else if (unit.type === "DAI_DOI_CTV") {
    } else if (unit.type === "TRUNG_DOI") {
    }
    return this.lessonPlanRepository.find({
      where: {
        unitId: In(visibleUnitIds), // Lọc toàn bộ các file thuộc cụm đơn vị cho phép
        type: "SUBMISSION", // Chỉ lấy các file bài nộp thực tế (bỏ qua file mẫu)
      },
      // Tải kèm các mối quan hệ cấu hình trong Entity để hiển thị đầy đủ thông tin ra UI
      relations: ["unit", "submittedBy", "deadline"],
      // Sắp xếp file mới nộp lên sẽ đứng ở trên cùng
      order: {
        submittedAt: "DESC",
      },
    });
  }
  async findAll() {
    return this.lessonPlanRepository.find({
      // 🔐 QUAN TRỌNG: Kéo bảng digitalSignature và unit vào danh sách tài khoản
      relations: ["submittedBy", "deadline", "digitalSignature", "unit"],
      order: { id: "ASC" },
    });
  }

  async findForUser(userId: number) {
    return this.lessonPlanRepository.find({
      where: { submittedById: userId },
      relations: ["unit", "deadline"],
      order: { submittedAt: "DESC" },
    });
  }

  async search(filter: { unitId?: number; unitName?: string; name?: string; week?: number; month?: number; status?: string; keyword?: string }) {
    const qb = this.lessonPlanRepository.createQueryBuilder("lp").leftJoinAndSelect("lp.unit", "unit").leftJoinAndSelect("lp.submittedBy", "submittedBy").leftJoinAndSelect("lp.deadline", "deadline");

    if (filter.unitId) qb.andWhere("lp.unitId = :unitId", { unitId: filter.unitId });
    if (filter.unitName)
      qb.andWhere("unit.name LIKE :unitName", {
        unitName: `%${filter.unitName}%`,
      });
    if (filter.name) qb.andWhere("lp.fileName LIKE :name", { name: `%${filter.name}%` });
    if (filter.week) qb.andWhere("lp.week = :week", { week: filter.week });
    if (filter.month) qb.andWhere("lp.month = :month", { month: filter.month });
    if (filter.status) qb.andWhere("lp.status = :status", { status: filter.status });
    if (filter.keyword) qb.andWhere("lp.fileName LIKE :kw", { kw: `%${filter.keyword}%` });

    return qb.orderBy("lp.id", "DESC").getMany();
  }
  async getRecentSubmittedToLuDoan({ week, month, year, limit = 20 }: { week: number; month: number; year: number; limit?: number }) {
    return await this.lessonPlanRepository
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

  async removeGroup(groupId: number, user: any, reason?: string) {
    const plans = await this.lessonPlanRepository.find({
      where: { groupId },
      relations: ["submittedBy"],
      order: { submittedAt: "ASC" },
    });

    if (!plans.length) {
      throw new NotFoundException("Không tìm thấy giáo án");
    }

    const firstPlan = plans[0];
    const isOwner = firstPlan.submittedById === user.id;
    let isDirectApprover = false;

    if (!isOwner && firstPlan.unitId !== null) {
      const planUnit = await this.unitsService.findOne(firstPlan.unitId);
      isDirectApprover = planUnit.parent?.id === user.unitId;
    }

    // ✅ chỉ cho gỡ nếu là người nộp HOẶC cấp trên trực tiếp (người phê duyệt)
    if (!isOwner && !isDirectApprover) {
      throw new ForbiddenException("Không có quyền gỡ giáo án này");
    }

    // ✅ cấp trên trực tiếp gỡ giáo án của cấp dưới thì BẮT BUỘC nhập lý do
    if (isDirectApprover && !isOwner) {
      for (const plan of plans) {
        await this.approvalLogsService.log({
          lessonPlanId: plan.id,
          approverId: user.id,
          action: ApprovalAction.REJECT,
          note: reason,
        });
      }
    }
    // ✅ giới hạn 24h chỉ áp dụng khi chính người nộp tự gỡ
    // (cấp trên trực tiếp được gỡ bất kỳ lúc nào, miễn có lý do)
    if (isOwner) {
      const TIME_LIMIT = 24 * 60 * 60 * 1000;
      const submittedAt = firstPlan.submittedAt?.getTime() ?? 0;

      if (Date.now() - submittedAt > TIME_LIMIT) {
        throw new ForbiddenException("Đã quá hạn 24h");
      }
    }

    // ✅ ghi log vào approval_logs khi cấp trên trực tiếp gỡ (coi như hành động REJECT có ghi chú)
    if (isDirectApprover && !isOwner) {
      for (const plan of plans) {
        await this.approvalLogsService.log({
          lessonPlanId: plan.id,
          approverId: user.id,
          action: ApprovalAction.REJECT,
          note: reason,
        });
      }
    }

    // ✅ xoá file vật lý + db
    for (const plan of plans) {
      const filePath = path.join(process.cwd(), "uploads", "lesson-plans", plan.fileName);

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await this.lessonPlanRepository.remove(plans);
    return {
      message: isOwner ? "Đã gỡ toàn bộ giáo án trong nhóm" : "Đã gỡ giáo án của cấp dưới và ghi nhận lý do",
    };
  }

  async uploadTemplate(
    admin: User,
    dto: {
      title: string;
      week?: number;
      month: number;
      year: number;
    },
    file: Express.Multer.File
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

    const newFileName = this.slugify(dto.title) + "-" + Date.now() + ".zip";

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
    template.filePath = file.path; // ✅ path mới

    template.type = "TEMPLATE";
    template.status = "DA_KY";

    template.unitId = null;
    template.deadlineId = null;

    template.submittedById = admin.id;

    return await this.lessonPlanRepository.save(template);
  }
  async getTemplates(filter: { week?: number; month?: number; year?: number; keyword?: string; page?: number; limit?: number }) {
    const { week, month, year, keyword, page = 1, limit = 5 } = filter;

    const qb = this.lessonPlanRepository.createQueryBuilder("lp");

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

  async getUnsubmittedUnits() {
    const deadline = await this.deadlineService.findDeadlineOfCurrentWeek();

    if (!deadline) {
      return { unsubmitted: [], count: 0, deadline: null };
    }

    const allUnits = await this.unitsService.findAll();

    const submitted = await this.lessonPlanRepository.createQueryBuilder("lp").select("DISTINCT lp.unitId").where("lp.deadlineId = :id", { id: deadline.id }).getRawMany();

    const submittedIds = submitted.map((u) => u.lp_unitId);

    const unsubmitted = allUnits.filter((u) => !submittedIds.includes(u.id));

    return {
      count: unsubmitted.length,
      unsubmitted,
      deadline,
    };
  }

  // Dashboard
  async getDashboardRecentForLuDoan() {
    const qb = this.lessonPlanRepository
      .createQueryBuilder("lp")
      .leftJoin("lp.unit", "units")
      .leftJoin("lp.deadline", "deadlines")
      .leftJoin("deadlines.assignedByUnit", "assignedUnit")
      .where("deadlines.assignedBy IN (:...assignedBy)", {
        assignedBy: [AssignedByType.LU_DOAN, AssignedByType.TIEU_DOAN, AssignedByType.DAI_DOI, AssignedByType.LU_DOAN_C_UY, AssignedByType.TIEU_DOAN_CTV],
      })
      .andWhere("units.type IN (:...types)", {
        types: ["TIEU_DOAN", "DAI_DOI", "TRUNG_DOI", "TIEU_DOAN_CTV", "DAI_DOI_CTV"],
      })
      .select([
        "MAX(lp.id) AS lessonId",
        "lp.groupId AS groupId",
        "units.name AS unitName",
        "assignedUnit.name AS assignedByUnitName",
        "MAX(deadlines.title) AS title",
        "MAX(lp.status) AS status",
        "MAX(lp.submittedAt) AS submittedAt",
      ])
      .groupBy("lp.groupId")
      .addGroupBy("units.name")
      .addGroupBy("assignedUnit.name");

    // console.log(qb.getSql());

    const rows = await qb.getRawMany();

    // console.log("rows =", rows.length);
    // console.log(rows);

    return rows;
  }

  async getPendingApprovals(approverId: number) {
    // Chốt chặn an toàn: Nếu lỗi từ FE làm approverId biến thành NaN hoặc undefined, chặn lại luôn
    if (!approverId || isNaN(approverId)) {
      throw new BadRequestException("Mã định danh người duyệt (approverId) không hợp lệ hoặc bị trống.");
    }

    const query = this.lessonPlanRepository
      .createQueryBuilder("lesson") // Dùng đúng repo của bạn
      .leftJoinAndSelect("lesson.unit", "unit")
      .where("lesson.status = :status", { status: "CHUA_KY" })
      .andWhere("lesson.type = :type", { type: "SUBMISSION" })

      // 🔥 Sử dụng trường approvedById đã được gán cứng lúc nộp bài
      .andWhere("lesson.approvedById = :approverId", { approverId });

    query.orderBy("lesson.submittedAt", "DESC");

    return await query.getMany();
  }

  /** Phê duyệt */
  async previewLessonFile(id: number, res: Response) {
    try {
      // 1. Lấy thông tin bản ghi từ Database
      const plan = await this.lessonPlanRepository.findOne({ where: { id } });
      if (!plan) {
        return res.status(404).json({ message: "Không tìm thấy giáo án trên hệ thống." });
      }

      // 2. Kiểm tra file vật lý
      if (!plan.filePath || !fs.existsSync(plan.filePath)) {
        return res.status(404).json({ message: "Không tìm thấy tệp tin nội dung giáo án trên máy chủ." });
      }

      // 3. Xác định định dạng file
      const rawFileName = plan.fileName || "giao_an_xem_truoc";
      const extMatch = rawFileName.match(/\.([a-zA-Z0-9]+)$/);
      const ext = extMatch ? extMatch[1].toLowerCase() : "";

      // 📄 PDF: stream trực tiếp
      if (ext === "pdf") {
        res.set({
          "Content-Type": "application/pdf",
          "Content-Disposition": `inline; filename="${encodeURIComponent(rawFileName)}"`,
        });
        return fs.createReadStream(plan.filePath).pipe(res);
      }

      // 📝 DOCX: convert sang PDF hoặc fallback HTML
      if (ext === "docx") {
        try {
          // const buffer = await fs.promises.readFile(plan.filePath);
          // const pdfBuffer = await this.convertDocxBufferToPdf(buffer);
          const pdfBuffer = await this.convertDocxToPdf(plan.filePath);
          res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `inline; filename="${encodeURIComponent(rawFileName.replace(".docx", ".pdf"))}"`,
          });
          return res.end(pdfBuffer);
        } catch (err) {
          console.error("Lỗi convert docx -> pdf:", err);

          const buffer = await fs.promises.readFile(plan.filePath);
          const { value: html } = await mammoth.convertToHtml(
            { buffer },
            {
              convertImage: mammoth.images.imgElement((image) =>
                image.read("base64").then((imageBuffer) => ({
                  src: `data:${image.contentType};base64,${imageBuffer}`,
                }))
              ),
            }
          );

          res.set({ "Content-Type": "text/html; charset=utf-8" });
          return res.end(`<!DOCTYPE html><html><head><meta charset="utf-8"></head>
              <body style="max-width:800px;margin:40px auto;font-family:sans-serif;line-height:1.6;color:#000;background:#fff">
              ${html}</body></html>`);
        }
      }

      // Fallback: stream dữ liệu thô
      res.set({ "Content-Type": "application/octet-stream" });
      return fs.createReadStream(plan.filePath).pipe(res);
    } catch (globalError) {
      console.error("Lỗi hệ thống tại luồng xử lý Preview bài giảng:", globalError);
      return res.status(500).json({
        statusCode: 500,
        message: "Quá trình trích xuất dữ liệu hiển thị xem trước gặp sự cố hệ thống.",
      });
    }
  }

  private wrapTextToLines(font: any, text: string, fontSize: number, maxWidth: number): string[] {
    const words = text.split(" ");
    const lines: string[] = [];
    let currentLine = "";

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const testWidth = font.widthOfTextAtSize(testLine, fontSize);

      if (testWidth > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
  }

  private async drawSignatureToBuffer(pdfBytes: Buffer, signatureImageBytes: Buffer, approverInfo: { rank: string; fullName: string; position: string; unitName: string }): Promise<Buffer> {
    try {
      const pdfDoc = await PDFDocument.load(pdfBytes);
      pdfDoc.registerFontkit(fontkit);

      const fontPath = path.join(process.cwd(), "assets/fonts/cour.ttf");
      if (!fs.existsSync(fontPath)) {
        throw new Error("Thiếu tệp tin font chữ hệ thống cour.ttf (Courier New)");
      }
      const fontBytes = fs.readFileSync(fontPath);
      const customFont = await pdfDoc.embedFont(fontBytes);

      let trimmedImageBytes = signatureImageBytes;
      let imgAspectRatio = 2;

      try {
        const trimmed = await sharp(signatureImageBytes).trim({ threshold: 10 }).png().toBuffer({ resolveWithObject: true });

        trimmedImageBytes = trimmed.data;
        imgAspectRatio = trimmed.info.width / trimmed.info.height;
      } catch (trimError) {
        console.warn("Không trim được ảnh chữ ký, dùng ảnh gốc:", trimError.message);
      }

      const image = await pdfDoc.embedPng(trimmedImageBytes);
      const pages = pdfDoc.getPages();
      const lastPage = pages[pages.length - 1];
      const { width } = lastPage.getSize();

      const boxWidth = 240;
      const boxHeight = 70;
      const boxX = width - boxWidth - 116;
      const boxY = 80;
      const padding = 10;

      // ====================================================================
      // 📐 THU NHỎ VÙNG CHỮ: 1/3 khung (thay vì 2/4 như trước) — nhường thêm
      // không gian cho ảnh chữ ký bên phải.
      // ====================================================================
      const textWidthAllocated = boxWidth / 3;
      const imageWidthAllocated = boxWidth - textWidthAllocated;

      const textX = boxX + padding;
      const textMaxWidth = textWidthAllocated - padding; // vùng thật để chữ word-wrap vào

      const maxImageWidth = imageWidthAllocated - padding;
      const maxImageHeight = boxHeight - padding * 1.5;

      let imageWidth = maxImageWidth;
      let imageHeight = imageWidth / imgAspectRatio;
      if (imageHeight > maxImageHeight) {
        imageHeight = maxImageHeight;
        imageWidth = imageHeight * imgAspectRatio;
      }

      const imageX = boxX + textWidthAllocated + (imageWidthAllocated - imageWidth) / 2;
      const imageY = boxY + boxHeight - imageHeight - padding / 2;

      const borderBlue = rgb(0.1, 0.5, 0.2);
      const borderOptions = { color: borderBlue, thickness: 1, dashArray: [4, 3], dashPhase: 0 };

      lastPage.drawLine({ start: { x: boxX, y: boxY }, end: { x: boxX + boxWidth, y: boxY }, ...borderOptions });
      lastPage.drawLine({ start: { x: boxX + boxWidth, y: boxY }, end: { x: boxX + boxWidth, y: boxY + boxHeight }, ...borderOptions });
      lastPage.drawLine({ start: { x: boxX + boxWidth, y: boxY + boxHeight }, end: { x: boxX, y: boxY + boxHeight }, ...borderOptions });
      lastPage.drawLine({ start: { x: boxX, y: boxY + boxHeight }, end: { x: boxX, y: boxY }, ...borderOptions });

      lastPage.drawImage(image, { x: imageX, y: imageY, width: imageWidth, height: imageHeight });

      const rawName = approverInfo.fullName || "Chưa cập nhật";
      const rawRank = approverInfo.rank || "Chưa cập nhật";
      const rawPosition = approverInfo.position || "Chưa cập nhật";
      const rawUnitName = approverInfo.unitName || "Chưa cập nhật";
      const now = new Date();
      const day = String(now.getDate()).padStart(2, "0");
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const year = now.getFullYear();
      const timeStr = now.toLocaleTimeString("vi-VN");
      const tzOffsetMinutes = -now.getTimezoneOffset();
      const tzSign = tzOffsetMinutes >= 0 ? "+" : "-";
      const tzHours = String(Math.floor(Math.abs(tzOffsetMinutes) / 60)).padStart(2, "0");
      const tzMinutes = String(Math.abs(tzOffsetMinutes) % 60).padStart(2, "0");
      const tzLabel = `GMT${tzSign}${tzHours}:${tzMinutes}`;
      const formattedDate = `${year}.${month}.${day} ${timeStr} (${tzLabel})`;

      // ====================================================================
      // ✍️ CỠ CHỮ CỐ ĐỊNH, TỰ XUỐNG DÒNG khi nội dung dài hơn vùng cho phép
      // ====================================================================
      const textFontSize = 6.5;
      const lineHeight = textFontSize + 2.5;

      const wrapped1 = this.wrapTextToLines(customFont, `Đã ký: ${rawRank} ${rawName} ${rawPosition} ${rawUnitName}`, textFontSize, textMaxWidth).map((text) => ({ text, color: rgb(0.05, 0.1, 0.2) }));
      const wrapped2 = this.wrapTextToLines(customFont, `Lúc: ${formattedDate}`, textFontSize, textMaxWidth).map((text) => ({ text, color: rgb(0.2, 0.2, 0.2) }));

      const allLines = [...wrapped1, ...wrapped2];

      // Căn giữa cả khối chữ theo chiều dọc khung, dựa trên tổng số dòng thực tế (có thể 2, 3, 4 dòng...)
      const totalTextHeight = allLines.length * lineHeight;
      let lineY = boxY + (boxHeight + totalTextHeight) / 2 - lineHeight;

      allLines.forEach(({ text, color }) => {
        lastPage.drawText(text, {
          x: textX,
          y: lineY,
          size: textFontSize,
          font: customFont,
          color,
        });
        lineY -= lineHeight;
      });

      const modifiedPdfBytes = await pdfDoc.save();
      return Buffer.from(modifiedPdfBytes);
    } catch (error) {
      console.error("Lỗi xử lý dựng khung ký số:", error.message);
      throw new BadRequestException("Lỗi kỹ thuật phát sinh trong quá trình chèn cấu trúc chữ ký số.");
    }
  }

  private resolveSignatureImagePath(rawPath: string): string {
    let sigPath = rawPath;
    if (/^https?[:/\\]/i.test(sigPath)) {
      try {
        const targetSegment = "uploads";
        const indexOfSegment = sigPath.indexOf(targetSegment);
        if (indexOfSegment !== -1) {
          sigPath = sigPath.substring(indexOfSegment);
        }
      } catch (e) {
        console.error("Lỗi trích xuất chuỗi đường dẫn phôi chữ ký:", e.message);
      }
    }
    return sigPath;
  }

  /**
   * Đọc file giáo án từ ổ đĩa, tự convert docx -> pdf nếu cần.
   * Trả về buffer PDF sẵn sàng để nạp vào pdf-lib + tên file cuối cùng.
   */
  private async loadPdfBufferForSigning(plan: LessonPlan): Promise<{
    pdfBytesToLoad: Buffer;
    finalFileName: string;
    absolutePlanPath: string;
  }> {
    const absolutePlanPath = path.isAbsolute(plan.filePath)
      ? plan.filePath
      : path.join(process.cwd(), plan.filePath);
  
    if (!fs.existsSync(absolutePlanPath)) {
      throw new BadRequestException(
        "Tệp tin giáo án gốc không tồn tại trên máy chủ.",
      );
    }
  
    const rawFileName =
      plan.fileName || path.basename(absolutePlanPath) || "giao_an";
    const ext = path.extname(rawFileName).toLowerCase();
  
    let pdfBytesToLoad: Buffer;
    let finalFileName = rawFileName;
  
    if (ext === ".docx") {
      try {
        pdfBytesToLoad = await this.convertDocxToPdf(absolutePlanPath);
        finalFileName = rawFileName.replace(/\.docx$/i, ".pdf");
      } catch (err) {
        console.error("Lỗi khi convert DOCX sang PDF:", err);
        throw new BadRequestException(
          "Hệ thống không thể chuyển đổi tệp Word sang PDF để đóng dấu.",
        );
      }
    } else if (ext === ".pdf") {
      pdfBytesToLoad = await fs.promises.readFile(absolutePlanPath);
    } else {
      throw new BadRequestException(
        "Định dạng tệp tin giáo án không được hệ thống hỗ trợ ký số trực quan.",
      );
    }
  
    return {
      pdfBytesToLoad,
      finalFileName,
      absolutePlanPath,
    };
  }

  async generatePreview(id: number, pin: string, userFromReq: any) {
    const plan = await this.lessonPlanRepository.findOne({ where: { id } });
    if (!plan) {
      throw new NotFoundException("Không tìm thấy giáo án yêu cầu.");
    }

    const userFullInfo = await this.userRepository.findOne({
      where: { id: userFromReq.id },
      relations: ["unit"], // ✅ Thêm relation này để lấy thông tin đơn vị
      select: {
        id: true,
        fullName: true,
        position: true,
        rank: true,
        unit: {
          id: true,
          name: true,
        },
      },
    });
    if (!userFullInfo) {
      throw new NotFoundException("Không tìm thấy thông tin Chỉ huy thao tác.");
    }

    const signatureConfig = await this.digitalSignatureService.findWithPinHashByUserId(userFromReq.id);
    if (!signatureConfig || !signatureConfig.pinHash || !signatureConfig.imagePath) {
      throw new BadRequestException("Tài khoản của đồng chí chưa được cấu hình phôi chữ ký số.");
    }

    const isPinValid = await bcrypt.compare(pin, signatureConfig.pinHash);
    if (!isPinValid) {
      throw new BadRequestException("Mã PIN xác thực chữ ký số không chính xác. Vui lòng kiểm tra lại.");
    }

    const sigPath = this.resolveSignatureImagePath(signatureConfig.imagePath);
    const absoluteSignaturePath = path.isAbsolute(sigPath) ? sigPath : path.join(process.cwd(), sigPath);

    if (!fs.existsSync(absoluteSignaturePath)) {
      throw new BadRequestException("Phôi ảnh chữ ký số cá nhân không tồn tại trên hệ thống.");
    }

    try {
      const signatureImageBytes = fs.readFileSync(absoluteSignaturePath);
      const { pdfBytesToLoad, finalFileName } = await this.loadPdfBufferForSigning(plan);

      const previewBuffer = await this.drawSignatureToBuffer(pdfBytesToLoad, signatureImageBytes, {
        rank: userFullInfo.rank ? userFullInfo.rank.trim() : "",
        fullName: userFullInfo.fullName ? userFullInfo.fullName.trim() : "Chưa cập nhật",
        position: userFullInfo.position ? userFullInfo.position.trim() : "Chỉ huy đơn vị",
        unitName: userFullInfo.unit?.id ? userFullInfo.unit.name.trim() : "",
      });

      return {
        fileBuffer: previewBuffer,
        fileName: finalFileName,
      };
    } catch (error) {
      console.error("Lỗi khi đóng dấu bản xem trước:", error.message);
      if (error instanceof BadRequestException) throw error;
      throw new BadRequestException("Xảy ra lỗi kỹ thuật trong quá trình dựng bản xem trước chữ ký số.");
    }
  }

  async approveSubmission(id: number, dto: { pin: string }, user: any) {
    const plan = await this.lessonPlanRepository.findOne({
      where: { id },
      relations: ["submittedBy"],
    });
    if (!plan) {
      throw new NotFoundException("Không tìm thấy giáo án cần phê duyệt trên hệ thống.");
    }
    if (!user) {
      throw new NotFoundException("Không tìm thấy người dùng trên hệ thống.");
    }
    if (plan.status === "DA_KY") {
      throw new BadRequestException("Giáo án này đã được phê duyệt và ký số trước đó.");
    }

    if (plan.isValid === LessonPlanValidStatus.CORRUPTED || plan.isValid === LessonPlanValidStatus.INVALID_SIGNATURE) {
      throw new BadRequestException("Tệp tin này đang bị lỗi kỹ thuật hoặc đã ký trước!");
    }

    if (plan.isValid === LessonPlanValidStatus.OUTDATED) {
      throw new BadRequestException("Tệp tin này đã bị quá hạn nộp");
    }

    const userFullInfo = await this.userRepository.findOne({
      where: { id: user.id },
      relations: ["unit"], // ✅ Thêm relation này để lấy thông tin đơn vị
      select: {
        id: true,
        fullName: true,
        position: true,
        rank: true,
        unit: {
          id: true,
          name: true,
        },
      },
    });
    if (!userFullInfo) {
      throw new NotFoundException("Không tìm thấy thông tin Chỉ huy thao tác.");
    }

    // Trong hàm approveSubmission (Duyệt giáo án):
    const activeSignature = await this.digitalSignatureService.findOne({
      where: { userId: user.id },
      select: ["id", "pinHash", "imagePath"], // Lấy đích danh pinHash ở đây để so sánh nội bộ backend
    });
    if (!activeSignature || !activeSignature.pinHash || !activeSignature.imagePath) {
      throw new BadRequestException("Tài khoản của đồng chí chưa được cấu hình hoặc cấp phát phôi chữ ký số trên hệ thống!");
    }

    const isPinValid = await bcrypt.compare(dto.pin, activeSignature.pinHash);
    if (!isPinValid) {
      throw new BadRequestException("Mã PIN xác thực chữ ký số không chính xác. Vui lòng kiểm tra lại.");
    }
    console.log("plan.id", plan.id);
    console.log("plan.title", plan.title);
    console.log("plan.approvedById", plan.approvedById);
    console.log("user.id", user.id);
    console.log("user.role", user.role);
    if (plan.approvedById && plan.approvedById !== user.id && user.role !== "ADMIN") {
      throw new ForbiddenException("Đồng chí không có thẩm quyền phê duyệt giáo án này.");
    }

    const sigPath = this.resolveSignatureImagePath(activeSignature.imagePath);
    const absoluteSignaturePath = path.isAbsolute(sigPath) ? sigPath : path.join(process.cwd(), sigPath);

    if (!fs.existsSync(absoluteSignaturePath)) {
      throw new BadRequestException("Phôi ảnh chữ ký cá nhân không tồn tại trên hệ thống.");
    }

    let savedPlan: LessonPlan;

    try {
      const signatureImageBytes = fs.readFileSync(absoluteSignaturePath);
      const { pdfBytesToLoad, finalFileName, absolutePlanPath } = await this.loadPdfBufferForSigning(plan);
      const commanderUnit = userFullInfo.unit?.id ? userFullInfo.unit.name.trim() : "";
      const commanderRank = userFullInfo.rank ? userFullInfo.rank.trim() : "";
      const commanderName = userFullInfo.fullName ? userFullInfo.fullName.trim() : "Chưa cập nhật";
      const commanderPosition = userFullInfo.position ? userFullInfo.position.trim() : "Chỉ huy đơn vị";

      // Tiến hành vẽ chữ ký số và ghi đè thông tin Chỉ huy tĩnh
      const signedPdfBuffer = await this.drawSignatureToBuffer(pdfBytesToLoad, signatureImageBytes, {
        rank: commanderRank,
        fullName: commanderName,
        position: commanderPosition,
        unitName: commanderUnit,
      });

      // Xác định đường dẫn lưu file cuối cùng (đổi .docx -> .pdf nếu file gốc là Word)
      let finalSavePath = absolutePlanPath;
      if (plan.fileName?.toLowerCase().endsWith(".docx")) {
        finalSavePath = absolutePlanPath.replace(/\.docx$/i, ".pdf");
        plan.filePath = plan.filePath.replace(/\.docx$/i, ".pdf");
        plan.fileName = finalFileName;
      }

      fs.writeFileSync(finalSavePath, signedPdfBuffer);

      plan.status = "DA_KY";
      plan.approvedAt = new Date();
      plan.isValid = LessonPlanValidStatus.VALID;
      // 🌟 LƯU THÔNG TIN ĐỊNH DANH TĨNH CỦA CHỈ HUY VÀO TRƯỜNG CÓ SẴN
      plan.signerInfo = `${commanderRank} ${commanderName} - ${commanderPosition} - ${commanderUnit}`.trim();

      savedPlan = await this.lessonPlanRepository.save(plan);
    } catch (error) {
      console.error("Lỗi đóng dấu thực tế khi phê duyệt:", error.message);
      if (error instanceof BadRequestException) throw error;
      throw new BadRequestException("Quá trình kết xuất phôi đóng dấu chữ ký số vào tệp tin gặp sự cố.");
    }

    try {
      const logData: CreateApprovalLogDto = {
        lessonPlanId: savedPlan.id,
        approverId: user.id,
        action: "APPROVE",
        note: `Đồng chí ${userFullInfo.fullName || user.username} đã xác thực mã PIN để thực hiện ký số và phê duyệt giáo án thành công.`,
      };
      await this.approvalLogsService.log(logData as any);
    } catch (logError) {
      console.error("Cảnh báo: Luồng ghi log phê duyệt xảy ra lỗi cục bộ:", logError.message);
    }

    return {
      success: true,
      statusCode: 200,
      message: "🎉 Phê duyệt và đóng dấu chữ ký số giáo án thành công!",
      data: savedPlan,
    };
  }
}
