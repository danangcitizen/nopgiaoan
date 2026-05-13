import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, MoreThan, MoreThanOrEqual, Repository } from 'typeorm';

import { Deadline, AssignedByType } from './deadline.entity';
import { LessonPlan } from '../lesson-plans/lesson-plan.entity';
import { CreateDeadlineDto } from './dto/create-deadline.dto';
import { UpdateDeadlineDto } from './dto/update-deadline.dto';
import { UnitsService } from 'src/units/units.service';
import { UnitType } from 'src/units/unit.entity';
import { Unit } from "../units/unit.entity";
import { User } from 'src/users/user.entity';
import { UsersService } from 'src/users/users.service';
import { NotificationsService } from 'src/notification/notification.service';

@Injectable()
export class DeadlinesService {
  constructor(
    @InjectRepository(Deadline)
    private repo: Repository<Deadline>,

    @InjectRepository(LessonPlan)
    private lessonRepo: Repository<LessonPlan>,

    private units: UnitsService,
    private users: UsersService,
    private notify: NotificationsService,

  ) {}
  

  // ========================
  // FIND ONE
  // ========================
  async findOne(id: number) {
    const dl = await this.repo.findOne({
      where: { id },
      relations: ['unit'],
    });

    if (!dl) throw new NotFoundException('Không tìm thấy deadline');

    return this.attachStatus(dl);
  }
  toAssignedByType(type: UnitType): AssignedByType {
  switch (type) {
    case UnitType.LU_DOAN:
      return AssignedByType.LU_DOAN;
    case UnitType.TIEU_DOAN:
      return AssignedByType.TIEU_DOAN;
    case UnitType.DAI_DOI:
      return AssignedByType.DAI_DOI;
    default:
      throw new ForbiddenException("Đơn vị này không có quyền giao hạn");
  }
}
async findIdsByCreator(userId: number) {
 const deadlines = await this.repo.find({
  where: {
    createdBy: { id: userId },
  },
  select: ["id"],
});

  return deadlines.map(d => d.id);
}


  async getAssignedByMe(user: any) {
  const unit = await this.units.findOne(user.unitId);

  const assignedBy = this.toAssignedByType(unit.type);

  return this.repo.find({
    where: { assignedBy },
    order: { year: "DESC", month: "DESC", week: "DESC" },
  });
}





  // ========================
  // CHECK QUYỀN GIAO HẠN
  // ========================
  canAssignDeadline(creator: UnitType, target: UnitType) {
  if (creator === UnitType.LU_DOAN) return true;
  if (creator === UnitType.TIEU_DOAN)
    return target === UnitType.DAI_DOI || target === UnitType.TRUNG_DOI;
  if (creator === UnitType.DAI_DOI)
    return target === UnitType.TRUNG_DOI;
  return false;
}


  // ========================
  // CREATE DEADLINEs - Hoàn thiện (Xử lý triệt để userId NULL cho Notification)
// ========================================================================

async create(dto: CreateDeadlineDto, user: any) {
  // 1. Kiểm tra đơn vị người giao (Người thực hiện lệnh tạo)
  if (!user.unitId) throw new BadRequestException("Thiếu đơn vị giao hạn");
  
  const creatorUnit = await this.units.findOne(user.unitId);
  if (!creatorUnit) throw new BadRequestException("Đơn vị giao hạn không tồn tại");

  const assignedEnum = this.toAssignedByType(creatorUnit.type);
  
  // const title = dto.title?.trim() || `Giáo án tuần ${dto.week} tháng ${dto.month} năm ${dto.year}`;
  // Tối ưu Title: Nếu không nhập thì tự sinh
  const title = dto.title?.trim() || `Giáo án tuần ${dto.week} tháng ${dto.month} năm ${dto.year}`;

  // 2. Kiểm tra danh sách đơn vị nhận (unitIds)
  if (!dto.unitIds || dto.unitIds.length === 0) {
    throw new BadRequestException("Vui lòng chọn ít nhất một đơn vị nhận hạn");
  }

  // 2. Kiểm tra danh sách đơn vị nhận (unitIds)
  if (!dto.unitIds || dto.unitIds.length === 0) {
    throw new BadRequestException("Vui lòng chọn ít nhất một đơn vị nhận hạn");
  }

  const unitIds = dto.unitIds; 
  const createdDeadlines: Deadline[] = [];

  // 3. Sử dụng Transaction để đảm bảo tính toàn vẹn (Tránh việc Deadline tạo xong mà Noti lỗi)
  return await this.repo.manager.transaction(async (transactionalEntityManager) => {
    
    for (const id of unitIds) {
      // Tìm kiếm thông tin đơn vị nhận
      const targetUnit = await this.units.findOne(id);

      if (!targetUnit) {
        throw new BadRequestException(`Đơn vị có ID ${id} không tồn tại`);
      }

      // Kiểm tra quyền giao hạn (Ví dụ: Tiểu đoàn chỉ được giao cho Đại đội)
      if (!this.canAssignDeadline(creatorUnit.type, targetUnit.type)) {
        throw new ForbiddenException(`Không đủ quyền giao hạn cho đơn vị ${targetUnit.name}`);
      }

      // Tạo thực thể Deadline mới
      const deadline = this.repo.create({
        ...dto,
        title,
        unitId: targetUnit.id,
        assignedBy: assignedEnum,
        assignedByUnitId: user.unitId,
        createdById: user.id,
        // Dùng requiredCount từ DTO hoặc mặc định là 1 (Cách 2 bạn chọn)
        requiredCount: dto.requiredCount ?? 1, 
      });

      const savedDeadline = await transactionalEntityManager.save(deadline);
      createdDeadlines.push(savedDeadline);

      // 4. GIẢI QUYẾT LỖI userId NULL: Gửi thông báo cho từng thành viên trong đơn vị
      // Lấy tất cả User thuộc đơn vị nhận này
      const targetUsers = await this.users.findByUnitId(targetUnit.id);
      
      if (targetUsers && targetUsers.length > 0) {
        const notifications = targetUsers.map((u) => ({
          userId: u.id,        // Cấp ID người dùng cụ thể (Sửa lỗi NULL userId)
          title: "📌 Deadline mới",
          content: `Bạn có hạn nộp mới: ${title}`,
          isRead: 0,           // Mặc định là chưa đọc
          refType: "DEADLINE", // Loại tham chiếu
          refId: savedDeadline.id, // ID của deadline vừa tạo
          createdAt: new Date(),
        }));
        
        // Chèn hàng loạt thông báo vào bảng 'notification'
        // Lưu ý: Đảm bảo 'Notification' đã được định nghĩa trong Entity hoặc dùng tên string của table
        await transactionalEntityManager.insert('notification', notifications);
      }
    }

    // Trả về danh sách các deadline đã tạo cho nhiều đơn vị
    return createdDeadlines;
  });
}



  // ========================
  // UPDATE
  // ========================
  async update(id: number, dto: UpdateDeadlineDto) {
    const dl = await this.findOne(id);
    Object.assign(dl, dto);
    return this.repo.save(dl);
  }

  // ========================
  // DELETE
  // ========================
  async remove(id: number) {
    const dl = await this.findOne(id);
    await this.repo.remove(dl);
    return { message: 'Xoá deadline thành công' };
  }


// ========================
// TÍNH TRẠNG THÁI
// ========================
async attachStatus(dl: Deadline) {
  const lessons = await this.lessonRepo.find({
    where: { deadlineId: dl.id },
    order: { submittedAt: "DESC" },
  });

  const submitted = lessons.length;
  const required = dl.requiredCount;
  const lastSubmit = lessons[0]?.submittedAt || null;

  const now = new Date();
  const due = new Date(dl.dueDate);

  const isExpired = now > due;

  let status = "CHƯA NỘP";

  if (submitted === 0) {
    status = isExpired ? "QUÁ HẠN" : "CHƯA NỘP";
  } else {
    status =
      submitted >= required
        ? lastSubmit > due
          ? "NỘP TRỄ"
          : "ĐÃ NỘP"
        : lastSubmit > due
        ? "NỘP TRỄ"
        : "ĐANG NỘP";
  }

  // ✅ CHỐT NGHIỆP VỤ: còn hạn + chưa đủ số lượng => được nộp lại
  const canSubmit = !isExpired && submitted < required;

  return {
    ...dl,
    submitted,
    lastSubmit,
    status,
    canSubmit,   // ⭐ thêm field này
    isExpired,   // (tuỳ bạn dùng)
  };
}

async findDeadlineOfCurrentWeek() {
  const now = new Date();

  // Lấy thứ 2 đầu tuần
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() - (now.getDay() === 0 ? 6 : now.getDay() - 1));

  // Chủ nhật cuối tuần
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  return this.repo.findOne({
    where: {
      dueDate: Between(monday, sunday),
    },
    relations: ['unit'],
  });
}




  // ========================
  // LẤY DEADLINE CHO ĐƠN VỊ USER
  // ========================
 async getForUnit(unitId: number) {
  const unit = await this.units.findOne(unitId);

  // 🚫 LỮ ĐOÀN KHÔNG CÓ HẠN NỘP
  if (unit.type === UnitType.LU_DOAN) {
    return [];
  }

  let where: any[] = [];

  // ---------------------------
  // TRUNG ĐỘI → hạn Đại đội giao
  // ---------------------------
  if (unit.type === UnitType.TRUNG_DOI) {
    where.push({ unitId, assignedBy: AssignedByType.DAI_DOI });
  }

  // ---------------------------
  // ĐẠI ĐỘI → hạn Lữ đoàn + Tiểu đoàn giao
  // ---------------------------
  else if (unit.type === UnitType.DAI_DOI) {
    where.push(
      { unitId, assignedBy: AssignedByType.LU_DOAN },
      { unitId, assignedBy: AssignedByType.TIEU_DOAN },
    );
  }

  // ---------------------------
  // TIỂU ĐOÀN → hạn Lữ đoàn giao cho TĐ
  // (❗ KHÔNG trả hạn giao xuống ĐĐ ở API này)
  // ---------------------------
  else if (unit.type === UnitType.TIEU_DOAN) {
    where.push({ unitId, assignedBy: AssignedByType.LU_DOAN });
  }

  const list = await this.repo.find({
    where,
    relations: ["unit"],
    order: { year: "DESC", month: "DESC", week: "DESC" },
  });

  // return Promise.all(list.map(dl => this.attachStatus(dl)));
  const results = await Promise.all(list.map(dl => this.attachStatus(dl)));

// ✅ chỉ trả các deadline còn nộp được (sau khi gỡ sẽ tự hiện lại nếu còn hạn)
return results.filter((d: any) => d.canSubmit);
}
  // 

async getNearestDeadline(user: any) {
  const now = new Date();

  // ============================
  // 1️⃣ DEADLINE RIÊNG – CHƯA NỘP
  // ============================
  const unitDeadline = await this.repo
    .createQueryBuilder("d")
    .leftJoin(
      "lesson_plans",
      "lp",
      `
        lp.deadlineId = d.id
        AND lp.unitId = :unitId
        AND lp.isValid = true
      `,
      { unitId: user.unitId },
    )
    .where("d.unitId = :unitId", { unitId: user.unitId })
    .andWhere("d.dueDate > :now", { now })
    .andWhere("lp.id IS NULL")
    .orderBy("d.dueDate", "ASC")
    .getOne();

  if (unitDeadline) return unitDeadline;

  // ============================
  // 2️⃣ DEADLINE CHUNG – CHƯA NỘP
  // ============================
  const commonDeadline = await this.repo
    .createQueryBuilder("d")
    .leftJoin(
      "lesson_plans",
      "lp",
      `
        lp.deadlineId = d.id
        AND lp.unitId = :unitId
        AND lp.isValid = true
      `,
      { unitId: user.unitId },
    )
    .where("d.appliesToAll = false")
    .andWhere("d.dueDate > :now", { now })
    .andWhere("lp.id IS NULL")
    .andWhere(`
      NOT EXISTS (
        SELECT 1 FROM deadlines d2
        WHERE d2.unitId = :unitId
          AND d2.week = d.week
          AND d2.month = d.month
      )
    `, { unitId: user.unitId })
    .orderBy("d.dueDate", "ASC")
    .getOne();

  return commonDeadline || null;
}




  // ========================
  // ADMIN GET ALL
  // ========================
  async findAll() {
    const list = await this.repo.find({
      relations: ['unit'],
      order: { year: 'DESC', month: 'DESC', week: 'DESC' },
    });

    const results = await Promise.all(list.map(dl => this.attachStatus(dl)));

    return results.filter(dl => dl.submitted < dl.requiredCount);
  }
 
  // Thống kê doashboard: đếm dealine của TIEU_DOAN
  // ============================================================
  // deadlines.service.ts

  async getUnitStatsByType(type: string) {
    // 1. Lấy danh sách các đơn vị theo loại (ví dụ: TIEU_DOAN)
  const unitsData = await this.units.findByType(type);
  const units = Array.isArray(unitsData) ? unitsData : (unitsData ? [unitsData] : []);
  
  if (units.length === 0) return [];

  // 2. Lấy tất cả Deadline từ Database để lọc
  const allDeadlines = await this.repo.find();

  return await Promise.all(
    units.map(async (unit) => {
      // 🔥 BƯỚC 1: ĐẾM SỐ DEADLINE ĐÃ GIAO (Total)
      // Chỉ lọc những deadline có unitId khớp chính xác với ID của Tiểu đoàn này
      const assignedDeadlines = allDeadlines.filter(
        (d) => d.unitId === unit.id
      );

      const total = assignedDeadlines.length; 
      const assignedIds = assignedDeadlines.map((d) => d.id);

      let submitted = 0;
      let signed = 0;

      // 3. Nếu tiểu đoàn có ít nhất 1 deadline được giao mới tiến hành đếm bài nộp
      if (total > 0 && assignedIds.length > 0) {
        
        // 🔥 BƯỚC 2: ĐẾM SỐ DEADLINE ĐÃ NỘP (Submitted)
        // Đếm số lượng deadlineId duy nhất trong bảng lesson_plans của đơn vị này
        const subRes = await this.lessonRepo.createQueryBuilder('lp')
          .select('COUNT(DISTINCT lp.deadlineId)', 'count')
          .where('lp.unitId = :unitId', { unitId: unit.id })
          .andWhere('lp.deadlineId IN (:...assignedIds)', { assignedIds })
          .getRawOne();
        submitted = parseInt(subRes.count) || 0;

        // 🔥 BƯỚC 3: ĐẾM SỐ DEADLINE ĐÃ KÝ (Signed)
        // Tương tự như trên nhưng thêm điều kiện trạng thái là 'DA_KY'
        const signRes = await this.lessonRepo.createQueryBuilder('lp')
          .select('COUNT(DISTINCT lp.deadlineId)', 'count')
          .where('lp.unitId = :unitId', { unitId: unit.id })
          .andWhere('lp.deadlineId IN (:...assignedIds)', { assignedIds })
          .andWhere("lp.status = 'DA_KY'")
          .getRawOne();
        signed = parseInt(signRes.count) || 0;
      }

      // 4. Trả về kết quả thống kê chi tiết cho từng Tiểu đoàn
      return {
        unitId: unit.id,
        unitName: unit.name,
        totalDeadlines: total,         // Đã giao
        submittedDeadlines: submitted,   // Đã nộp
        signedDeadlines: signed,         // Đã ký
        missingDeadlines: Math.max(total - submitted, 0), // Còn thiếu
        percentCompleted: total > 0 ? Math.round((submitted / total) * 100) : 0,
        percentSigned: total > 0 ? Math.round((signed / total) * 100) : 0,
      };
    }),
  );
  }
}
