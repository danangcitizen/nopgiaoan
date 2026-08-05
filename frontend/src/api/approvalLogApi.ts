import axiosClient from "./axiosClient"; // dùng lại axiosClient đã cấu hình sẵn của dự án

export const getApprovalLogsByLessonPlan = async (lessonPlanId: number) => {
  const res = await axiosClient.get(`/approval-logs/lesson-plan/${lessonPlanId}`);
  return res.data;
};

export const getApprovalLogs = async (params?: {
  lessonPlanId?: number;
  action?: "SEND" | "APPROVE" | "REJECT" | "FAILED";
  page?: number;
  limit?: number;
}) => {
  const res = await axiosClient.get("/approval-logs", { params });
  return res.data;
};

export const getApprovalLogByLessonId = async (lessonId: number) => {
    const res = await axiosClient.get(`/approval-logs/lesson-plan/${lessonId}`);
    return res.data;
  };

export const createApprovalLog = async (payload: {
  lessonPlanId: number;
  approverId: number;
  approverInfo: string;
  action: "SEND" | "APPROVE" | "REJECT" | "FAILED";
  note?: string;
}) => {
  const res = await axiosClient.post("/approval-logs", payload);
  return res.data;
};