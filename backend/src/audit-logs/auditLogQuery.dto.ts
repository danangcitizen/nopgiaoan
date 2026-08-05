// dto/audit-log-query.dto.ts
export class AuditLogQueryDto {
    page?: number = 1;
    pageSize?: number = 20;
    adminId?: number;
    targetUserId?: number;
    action?: string;
    fromDate?: string; // ISO date string
    toDate?: string;
    keyword?: string;
    sortOrder?: 'ASC' | 'DESC' = 'DESC';
  }