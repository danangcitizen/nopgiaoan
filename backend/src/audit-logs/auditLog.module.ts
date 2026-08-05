// src/audit-logs/audit-log.module.ts
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuditLog } from "./AuditLog.entity";
import { AuditLogService } from "./auditLog.service";
import { AuditLogController } from "src/audit-logs/auditLog.controller";

@Module({
  imports: [TypeOrmModule.forFeature([AuditLog])],
  controllers: [AuditLogController],
  providers: [AuditLogService],
  exports: [AuditLogService],
})
export class AuditLogModule {}