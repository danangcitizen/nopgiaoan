import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { LessonPlan } from '../lesson-plans/lesson-plan.entity';
import { Unit, UnitType } from '../units/unit.entity';
import { Deadline } from '../deadlines/deadline.entity';
import { getWeekNumber } from '../common/utils/date.util';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(LessonPlan)
    private lessonRepo: Repository<LessonPlan>,

    @InjectRepository(Unit)
    private unitRepo: Repository<Unit>,

    @InjectRepository(Deadline)
    private deadlineRepo: Repository<Deadline>,
  ) {}

  // ============================
  // 📌 1) Tổng quan hệ thống
  // ============================
  async getSummary() {
    const submitted = await this.lessonRepo.count();
    const signed = await this.lessonRepo.count({ where: { status: 'DA_KY' } });
  
    // Đơn vị phải nộp (TRUNG ĐỘI trở lên)
    const requiredUnits = await this.unitRepo.count({
      where: [
  { type: UnitType.TRUNG_DOI },
  { type: UnitType.DAI_DOI },
  { type: UnitType.TIEU_DOAN },
]
,
    });
  
    // Đơn vị đã nộp → DISTINCT unitId
    const rawUnits = await this.lessonRepo
      .createQueryBuilder("lp")
      .select("DISTINCT lp.unitId", "unitId")
      .getRawMany();
  
    const submittedUnits = rawUnits.length;
  
    const unsubmitted = Math.max(requiredUnits - submittedUnits, 0);
  
    return {
      submitted,
      signed,
      requiredUnits,
      submittedUnits,
      unsubmitted,
    };
  }
  
  
  
  // ============================
  // 📌 2) Tiến độ nộp theo đơn vị
  // ============================
  async getUnitProgress(unitId: number) {
  // 1️⃣ Lấy toàn bộ deadline
  const deadlines = await this.deadlineRepo.find({
    order: { dueDate: "ASC" },
  });

  if (deadlines.length === 0) {
    return {
      completed: 0,
      total: 0,
      percent: 0,
      details: [],
    };
  }

  // 2️⃣ Lấy bài nộp của đơn vị này
  const submissions = await this.lessonRepo.find({
    where: { unitId },
  });

  const submittedSet = new Set(
    submissions.map((s) => s.deadlineId),
  );

  const completed = deadlines.filter((d) =>
    submittedSet.has(d.id),
  ).length;

  const total = deadlines.length;
  const percent = Math.round((completed / total) * 100);

  return {
    completed,
    total,
    percent,
    details: deadlines.map((d) => ({
      deadlineId: d.id,
      week: d.week,
      month: d.month,
      dueDate: d.dueDate,
      completed: submittedSet.has(d.id),
    })),
  };
}



  // ============================
  // 📌 3) Lấy hạn nộp tuần hiện tại
  // ============================
  async getCurrentWeekDeadline() {
    const now = new Date();
    const week = getWeekNumber(now);
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const deadline = await this.deadlineRepo.findOne({
      where: { week, month, year },
      relations: ['unit'],
    });

    return deadline || null;
  }

  // ============================
  // 📌 4) Lấy toàn bộ hạn nộp + trạng thái
  // ============================
  async getWeekDeadlines() {
    const today = new Date();
    const weekDeadlines = await this.deadlineRepo.find({ relations: ['unit'] });

    return weekDeadlines.map((d) => {
      const deadlineDate = new Date(d.dueDate);

      let status = 'Đang nộp';

      if (deadlineDate < today) status = 'Quá hạn';
      else {
        const diffDays = Math.ceil(
          (deadlineDate.getTime() - today.getTime()) / (1000 * 3600 * 24),
        );

        if (diffDays <= 1) status = 'Sắp hết hạn';
      }

      return {
        unitName: d.unit?.name,
        week: d.week,
        month: d.month,
        deadline: d.dueDate,
        status,
      };
    });
  }

  // ============================
  // 📌 5) Đơn vị chưa nộp tuần hiện tại
  // ============================
  async getUnsubmittedUnits() {
    const now = new Date();
  
    const week = getWeekNumber(now);
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
  
    const deadline = await this.deadlineRepo.findOne({
      where: { week, month, year },
      relations: ['unit'],
    });
  
    if (!deadline) {
      return { unsubmitted: [], count: 0 };
    }
  
    const allUnits = await this.unitRepo.find();
  
    const submitted = await this.lessonRepo
      .createQueryBuilder('lp')
      .select('DISTINCT lp.unitId')
      .where('lp.week = :week', { week })
      .andWhere('lp.month = :month', { month })
      .getRawMany();
  
    const submittedIds = submitted.map((u) => u.lp_unitId);
  
    const unsubmitted = allUnits.filter((u) => !submittedIds.includes(u.id));
  
    return {
      count: unsubmitted.length,
      unsubmitted,
      deadline,
    };
  }
  

  // ============================
  // 📌 6) Giáo án nộp gần đây
  // ============================
  // lesson-plans.service.ts
async getRecentGroups(limit = 10) {
  return this.lessonRepo
    .createQueryBuilder("lp")
    .leftJoin("lp.unit", "unit")
    .leftJoin("lp.deadline", "deadline")
    .select([
      "lp.groupId AS groupId",

      "MAX(lp.submittedAt) AS submittedAt",
      "COUNT(lp.id) AS fileCount",

      // ✅ trạng thái folder: chỉ cần 1 file CHƯA_KÝ → folder CHƯA_KÝ
      `
      CASE 
        WHEN SUM(CASE WHEN lp.status = 'CHUA_KY' THEN 1 ELSE 0 END) > 0 
        THEN 'CHUA_KY' 
        ELSE 'DA_KY' 
      END AS status
      `,

      "unit.id AS unitId",
      "unit.name AS unitName",

      "deadline.week AS week",
      "deadline.month AS month",
      "deadline.title AS title",
    ])
    .groupBy("lp.groupId")
    .addGroupBy("unit.id")
    .addGroupBy("deadline.id")
    .orderBy("submittedAt", "DESC")
    .limit(limit)
    .getRawMany();
}





  // ============================
  // 📌 7) Thông báo hệ thống (demo)
  // ============================
  getNotifications() {
    return [
      { message: 'Cập nhật hạn nộp tuần 3', timeAgo: '20 phút trước' },
      { message: 'Nhắc nộp giáo án – Tiểu đoàn 2', timeAgo: '2 giờ trước' },
      { message: 'Mẫu giáo án mới đã được tải lên', timeAgo: 'Hôm qua' },
    ];
  }
  async getSubmittedCountThisMonth(user: {
  unitId: number;
  unitType: UnitType;
}) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0,
    23,
    59,
    59
  );

  // ======================
  // 1️⃣ TRUNG / ĐẠI / TIỂU
  // → đếm CHÍNH MÌNH NỘP
  // ======================
  if (user.unitType !== UnitType.LU_DOAN) {
    const count = await this.lessonRepo.count({
      where: {
        unitId: user.unitId,
        submittedAt: Between(start, end),
      },
    });

    return {
      month: now.getMonth() + 1,
      count,
    };
  }

  // ======================
  // 2️⃣ LỮ ĐOÀN
  // → đếm hồ sơ nộp theo
  // DEADLINE DO LỮ ĐOÀN GIAO
  // ======================
  const count = await this.lessonRepo
    .createQueryBuilder("lp")
    .innerJoin("lp.deadline", "d")
    .where("d.assignedBy = :assignedBy", {
      assignedBy: "LU_DOAN",
    })
    .andWhere("lp.submittedAt BETWEEN :start AND :end", {
      start,
      end,
    })
    .getCount();

  return {
    month: now.getMonth() + 1,
    count,
  };
}

}
