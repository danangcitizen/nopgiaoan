import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApprovalLog, ApprovalAction } from './approval-log.entity';
import { CreateApprovalLogDto } from './dto/create-approval-log.dto';
import { QueryApprovalLogDto } from 'src/approval-logs/dto/query-approval-log';
@Injectable()
export class ApprovalLogsService {
  constructor(
    @InjectRepository(ApprovalLog)
    private readonly approvalLogRepo: Repository<ApprovalLog>,
  ) {}

  /** Tạo log mới (dùng nội bộ khi SEND/APPROVE/REJECT/FAILED xảy ra) */
  async create(dto: CreateApprovalLogDto): Promise<ApprovalLog> {
    const log = this.approvalLogRepo.create({
      ...dto,
      action: dto.action as ApprovalAction,
      approverInfo: dto.approverInfo ?? `User #${dto.approverId}`,
    });
    return this.approvalLogRepo.save(log);
  }

  /**
   * Alias của create() — giữ lại vì code cũ (vd: lesson-plans.service.ts)
   * đang gọi approvalLogsService.log(...) ở nhiều chỗ.
   */
  async log(dto: CreateApprovalLogDto): Promise<ApprovalLog> {
    return this.create(dto);
  }

  /** Lấy toàn bộ lịch sử theo lessonPlanId, sắp xếp mới nhất trước */
  async findByLessonPlan(lessonPlanId: number): Promise<ApprovalLog[]> {
    return this.approvalLogRepo.find({
      where: { lessonPlanId },
      order: { createdAt: 'DESC' },
    });
  }

  /** Danh sách có filter + phân trang (dùng cho trang quản trị log) */
  async findAll(
    query: QueryApprovalLogDto,
  ): Promise<{ data: ApprovalLog[]; total: number; page: number; limit: number }> {
    const { lessonPlanId, action, page = 1, limit = 20 } = query;

    const qb = this.approvalLogRepo
      .createQueryBuilder('log')
      .orderBy('log.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (lessonPlanId) {
      qb.andWhere('log.lessonPlanId = :lessonPlanId', { lessonPlanId });
    }
    if (action) {
      qb.andWhere('log.action = :action', { action });
    }

    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit };
  }

  async findOne(id: number): Promise<ApprovalLog | null> {
    return this.approvalLogRepo.findOne({ where: { id } });
  }
}