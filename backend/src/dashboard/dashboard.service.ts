import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, FindOptionsWhere, In } from 'typeorm';
import { LessonPlan, LessonPlanValidStatus } from '../lesson-plans/lesson-plan.entity';
import { Unit, UnitType } from '../units/unit.entity';
import { Deadline } from '../deadlines/deadline.entity';
import { getWeekNumber } from '../common/utils/date.util';
import { GetLessonStatsDto } from 'src/lesson-plans/dto/create-lesson-plan.dto';
import { UnitsService } from 'src/units/units.service';
import { UnitStat } from 'src/dashboard/types/unit-stat';



@Injectable()
export class DashboardService {

  constructor(
    @InjectRepository(LessonPlan)
    private readonly lessonRepo: Repository<LessonPlan>,
  
    @InjectRepository(Unit)
    private readonly unitRepo: Repository<Unit>,
  
    @InjectRepository(Deadline)
    private readonly deadlineRepo: Repository<Deadline>,
  
    private readonly unitsService: UnitsService,
  ) {}

  async getStats(dto: GetLessonStatsDto, user: any) {
    // 1. Lấy danh sách toàn bộ Unit mà user này có quyền nhìn thấy
    const visibleUnitIds = await this.unitsService.getVisibleUnitIds(user);
    const visibleUnits = await this.unitRepo.find({
      where: { id: In(visibleUnitIds) },
    });
  
    const unitIds = visibleUnits.map((u) => u.id);
  
    if (unitIds.length === 0) {
      return {
        totalRequired: 0,
        submitted: 0,
        signed: 0,
        percentApproved: 0,
        percentFailed: 0,
        details: [] as UnitStat[],
      };
    }
  
    // 2. Xác định thời gian filter (nếu không truyền thì lấy năm/tháng hiện tại)
    const now = new Date();
    const year = dto.year ?? now.getFullYear();
    const month = dto.month ;
    const week = dto.week;
  
    // 3. Lấy Deadlines theo CÙNG kỳ với lessons (đồng bộ year/month/week)
    const deadlineWhere: FindOptionsWhere<any> = {
      unitId: In(unitIds),
      year,
      month,
    };
    if (week) deadlineWhere.week = week;
  
    const deadlines = await this.deadlineRepo.find({ where: deadlineWhere });
 
    const lessonWhere: FindOptionsWhere<LessonPlan> = {
      unitId: In(unitIds),
      type: "SUBMISSION",
      year,
      month,
    };
    if (week) lessonWhere.week = week;
  
    const lessons = await this.lessonRepo.find({
      where: lessonWhere,
      select: {
        id: true,
        unitId: true,
        status: true,
        isValid: true,
        submittedAt: true,
        approvedAt: true,
      },
    });
    const deadlinesByUnit = new Map<number, typeof deadlines>();
    for (const d of deadlines) {
      const arr = deadlinesByUnit.get(d.unitId) ?? [];
      arr.push(d);
      deadlinesByUnit.set(d.unitId, arr);
    }

    const lessonsByUnit = new Map<number, typeof lessons>();
    for (const l of lessons) {
      if (l.unitId == null) continue; // bỏ qua lesson không có unitId (dữ liệu lỗi)
      const arr = lessonsByUnit.get(l.unitId) ?? [];
      arr.push(l);
      lessonsByUnit.set(l.unitId, arr);
    }
  
    const nowTs = Date.now();
    const MS_PER_DAY = 1000 * 60 * 60 * 24;
  
    const details: UnitStat[] = visibleUnits.map((unit) => {
      const unitDeadlines = deadlinesByUnit.get(unit.id) ?? [];
      const unitLessons = lessonsByUnit.get(unit.id) ?? [];
  
      const signed = unitLessons.filter((l) => l.status === "DA_KY");
      const pending = unitLessons.filter((l) => l.status === "CHUA_KY");
      const failed = pending.filter(
        (l) => l.isValid !== LessonPlanValidStatus.VALID
      );

      const approvalDurations = signed
      .filter(
        (l): l is typeof l & { submittedAt: Date; approvedAt: Date } =>
          l.submittedAt != null && l.approvedAt != null
      )
      .map(
        (l) =>
          (l.approvedAt.getTime() - l.submittedAt.getTime()) / MS_PER_DAY
      );
      const averageTimeApproved =
        approvalDurations.length === 0
          ? 0
          : Math.round(
              (approvalDurations.reduce((s, v) => s + v, 0) /
                approvalDurations.length) *
                10
            ) / 10;
  
      return {
        unitId: unit.id,
        unitName: unit.name,
        parentId: unit.parentId,
        level: unit.type,
        totalRequiredLessons: unitDeadlines.reduce(
          (sum, d) => sum + d.requiredCount,
          0
        ),
        submittedLessons: unitLessons.length,
        pendingApprovedLessons: pending.length,
        signedLessons: signed.length,
        percentApproved:
          unitLessons.length === 0
            ? 0
            : Math.round((signed.length / unitLessons.length) * 100),
        percentFailed:
          unitLessons.length === 0
            ? 0
            : Math.round((failed.length / unitLessons.length) * 100),
        averageTimeApproved,
        expiringDeadlines: unitDeadlines.filter(
          (d) =>
            d.dueDate && (d.dueDate.getTime() - nowTs) / MS_PER_DAY <= 3
        ).length,
      };
    });
  
    // 7. Tính toán các biến Tổng hệ thống
    const totalRequired = deadlines.reduce((sum, d) => sum + d.requiredCount, 0);
    const totalSubmitted = lessons.length;
    const totalSigned = lessons.filter((l) => l.status === "DA_KY").length;
    const totalFailed = lessons.filter(
      (l) => l.status === "CHUA_KY" && l.isValid !== LessonPlanValidStatus.VALID
    ).length;
  
    return {
      totalRequired,
      submitted: totalSubmitted,
      signed: totalSigned,
      percentApproved:
        totalSubmitted === 0
          ? 0
          : Math.round((totalSigned / totalSubmitted) * 100),
      percentFailed:
        totalSubmitted === 0
          ? 0
          : Math.round((totalFailed / totalSubmitted) * 100),
      details, // ✅ trả về mảng đã tính, không hardcode []
    };
  }
  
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
