// src/audit-logs/auditLog.service.ts
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AuditLog } from "src/audit-logs/AuditLog.entity";
import { AuditLogQueryDto } from "src/audit-logs/auditLogQuery.dto";

@Injectable()
export class AuditLogService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogRepo: Repository<AuditLog>,
  ) {}

  async findAll(query: AuditLogQueryDto) {
    const {
      page = 1,
      pageSize = 20,
      adminId,
      targetUserId,
      action,
      fromDate,
      toDate,
      keyword,
      sortOrder = "DESC",
    } = query;

    const qb = this.auditLogRepo.createQueryBuilder("log");

    if (adminId) qb.andWhere("log.adminId = :adminId", { adminId });
    if (targetUserId) qb.andWhere("log.targetUserId = :targetUserId", { targetUserId });
    if (action) qb.andWhere("log.action = :action", { action });
    if (fromDate) qb.andWhere("log.createdAt >= :fromDate", { fromDate });
    if (toDate) qb.andWhere("log.createdAt <= :toDate", { toDate });
    if (keyword) qb.andWhere("log.description LIKE :keyword", { keyword: `%${keyword}%` });

    qb.orderBy("log.createdAt", sortOrder)
      .skip((page - 1) * pageSize)
      .take(pageSize);

    const [data, totalItems] = await qb.getManyAndCount();

    return {
      data,
      pagination: {
        page: Number(page),
        pageSize: Number(pageSize),
        totalItems,
        totalPages: Math.ceil(totalItems / pageSize),
      },
    };
  }

  async getDistinctActions() {
    const result = await this.auditLogRepo
      .createQueryBuilder("log")
      .select("DISTINCT log.action", "action")
      .orderBy("log.action", "ASC")
      .getRawMany();
    return result.map((r) => r.action);
  }

  async findByAdmin(adminId: number) {
    return this.auditLogRepo.find({
      where: { adminId },
      select: ["id", "action", "description", "createdAt"],
      order: { createdAt: "DESC" },
    });
  }
}