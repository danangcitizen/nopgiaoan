// auditLogApi.ts
import axiosClient from "./axiosClient";

export interface AuditLogQueryParams {
  page?: number;
  pageSize?: number;
  adminId?: number;
  targetUserId?: number;
  action?: string;
  fromDate?: string;
  toDate?: string;
  keyword?: string;
  sortOrder?: "ASC" | "DESC";
}

// Lấy danh sách audit logs (có filter + phân trang)
export const getAuditLogs = async (params?: AuditLogQueryParams) => {
  const res = await axiosClient.get("/audit-logs", { params });
  return res.data;
};

// Lấy danh sách các loại action (dùng cho dropdown filter)
export const getAuditLogActions = async () => {
  const res = await axiosClient.get("/audit-logs/actions");
  return res.data;
};