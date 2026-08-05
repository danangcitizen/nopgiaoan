// src/api/dashboardApi.ts
import axiosClient from "./axiosClient";

export interface DashboardSummary {
  submitted: number;
  unsubmitted: number;
  requiredUnits: number;
  signed: number;
}

export interface UnitProgress {
  unitId: number;
  unitName: string;
  submitted: number;
  unsubmitted: number;
  progress: number; // %
  status: string;
}

export interface WeekDeadline {
  unitName: string;
  week: number;
  month: number;
  deadline: string;
  status: string;   // Đang nộp / Sắp hết hạn / Quá hạn
}

// dashboardApi.ts (hoặc file types)
export interface RecentLessonGroup {
  lessonId: number;
  groupId: number;

  // ===== ĐƠN VỊ NỘP =====
  unitId: number;
  unitName: string;

  // ===== ĐƠN VỊ GIAO (MỚI) =====
  assignedByUnitId?: number | null;
  assignedByUnitName?: string | null;
  assignedByUnitType?: "LU_DOAN" | "TIEU_DOAN" | "DAI_DOI" | "LU_DOAN_C_UY" | "TIEU_DOAN_CTV" | null;

  // ===== GIÁO ÁN =====
  week: number;
  month: number;
  title: string;

  fileCount: number;
  status: "DA_KY" | "CHUA_KY";

  submittedAt: string;
}

export interface NotificationItem {
  message: string;
  timeAgo: string;
}

export interface UnitDeadlineStat {  // Bây giờ Interface sẽ dùng chung là UnitDeadlineStat và hàm gọi API sẽ nhận type.
  unitId: number;
  unitName: string;
  totalDeadlines: number;
  submittedDeadlines: number;
  signedDeadlines: number;
  missingDeadlines: number;
  percentCompleted: number;
  percentSigned: number;
}

const dashboardApi = {
  // getRecentLessons: async () => {
  //   const res = await axiosClient.get("/lesson-plans");
  //   const data = Array.isArray(res.data) ? res.data : [];
  //   return data.slice(0, 10); // Lấy 10 bài mới nhất
  // },
  getStats: (params: {
    year: number;
    month?: number;
    week?: number;
  }) => axiosClient
        .get("/dashboard/stats", { params })
        .then(res => res.data),

  downloadGroup: async (groupId: number) => {
    return axiosClient.get(
      `/lesson-plans/download-group/${groupId}`,
      {
        responseType: "blob", // ⭐ RẤT QUAN TRỌNG
      }
    );
  },

  getSummary: async (): Promise<DashboardSummary> => {
    const res = await axiosClient.get("/dashboard/summary");
    return res.data;
  },

  getUnitProgress: async (
    week: number,
    month: number
  ): Promise<UnitProgress[]> => {
    const res = await axiosClient.get("/dashboard/unit-progress", {
      params: { week, month },
    });
    return res.data;
  },
  getProgress: async () => {
    const res = await axiosClient.get("/dashboard/progress/detail");
    return res.data;
  },

  getWeekDeadlines: async (): Promise<WeekDeadline[]> => {
    const res = await axiosClient.get("/dashboard/week-deadlines");
    return res.data;
  },

  getNotifications: async (): Promise<NotificationItem[]> => {
    const res = await axiosClient.get("/dashboard/notifications");
    return res.data;
  },
  getRecentGroups: async (
    limit = 10
  ): Promise<RecentLessonGroup[]> => {
    const res = await axiosClient.get("/dashboard/recent-lessons", {
      params: { limit },
    });
    return res.data;
  },
  getSubmittedCountThisMonth: async () => {
    const res = await axiosClient.get("/dashboard/submitted-count/month");
    return res.data;
  },
  /**
     * Lấy thống kê linh hoạt theo loại đơn vị
     * @param type 'TIEU_DOAN' | 'DAI_DOI' | 'TRUNG_DOI'
     */
  getUnitStats: async (type: string): Promise<UnitDeadlineStat[]> => {
    const res = await axiosClient.get(`/deadlines/stats/units`, {
      params: { type } // Truyền tham số ?type=...
    });
    return Array.isArray(res.data) ? res.data : [];
  },
  

};

export default dashboardApi;
