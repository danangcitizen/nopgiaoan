// src/api/deadlineApi.ts
import axiosClient from "./axiosClient";

/**
 * Interface để định nghĩa kiểu dữ liệu trả về cho thống kê định mức
 */
export interface UnitDeadlineStat {
  unitId: number;
  unitName: string;
  totalDeadlines: number;      // Tổng chỉ tiêu
  submittedDeadlines: number;  // Đã nộp
  signedDeadlines: number;     // Đã ký
  missingDeadlines: number;    // Còn thiếu
  percentCompleted: number;    // % nộp bài
  percentSigned: number;       // % đã ký duyệt
}

function normalizeDeadline(d: any) {
  if (!d) return d;

  return {
    ...d,
    dueDate: d.dueDate ? d.dueDate.replace(" ", "T") : null
  };
}

const deadlineApi = {

  // ADMIN: lấy tất cả
  getAll: async () => {
    const res = await axiosClient.get("/deadlines");
    const data = res.data ?? [];

    return data.map((d: any) => normalizeDeadline(d));
  },

  // 🔥 HÀM MỚI: Lấy thống kê định mức linh hoạt cho UI Dashboard
  getUnitStats: async (type: string): Promise<UnitDeadlineStat[]> => {
    // URL thực tế: /api/deadlines/stats/units?type=TIEU_DOAN
    const res = await axiosClient.get("/deadlines/stats/units", {
      params: { type } 
    });
    return Array.isArray(res.data) ? res.data : [];
  },

  // USER: chỉ lấy của đơn vị mình
  getMine: async () => {
    const res = await axiosClient.get("/deadlines/my");
    const data = res.data ?? [];
    return data.map((d: any) => normalizeDeadline(d));
  },

  // create: (data: any) => axiosClient.post("/deadlines", data),
  create: (data: any) =>
    axiosClient.post("/deadlines", {
      ...data,
      unitIds: data.unitIds?.map((id: any) => Number(id)),
    }),

  update: (id: number, data: any) =>
    axiosClient.patch(`/deadlines/${id}`, data),

  delete: (id: number) => axiosClient.delete(`/deadlines/${id}`),
  getNearestDeadline : async () => {
  const res = await axiosClient.get("/deadlines/nearest");
  return res.data;
}
};

export default deadlineApi;
