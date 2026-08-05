// src/audit-logs/audit-log.controller.ts
import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { AuditLogService } from "./auditLog.service";
import { AuditLogQueryDto } from "src/audit-logs/auditLogQuery.dto";
import { JwtAuthGuard } from "src/auth/Guard/jwt-auth.guard";
import { Roles } from "src/auth/decorators/roles.decorator";

@ApiTags("Audit Logs")
@ApiBearerAuth("jwt")
@UseGuards(JwtAuthGuard)
@Controller("audit-logs")
export class AuditLogController {
  constructor(private readonly auditLogService: AuditLogService) {}

  @Roles("ADMIN")
  @Get()
  getAuditLogs(@Query() query: AuditLogQueryDto) {
    return this.auditLogService.findAll(query);
  }

  @Roles("ADMIN")
  @Get("actions")
  getAuditLogActions() {
    return this.auditLogService.getDistinctActions();
  }
}