// import axios from "axios";
// const axiosClient = axios.create({
//   baseURL: "http://10.174.17.237:3000/api", 
// });
import axiosClient from "./axiosClient";

/* =========================
   📦 INTERFACES (CHUNG)
========================= */
export interface Lesson {
  id: number;
  week: number | null;
  month: number;
  year?: number;
  title?: string;
  status: "DA_KY" | "CHUA_KY";
  unitId: number | null;
  fileName: string;       // ZIP
  submittedAt: string;
  type?: "SUBMISSION" | "TEMPLATE";
  assignedBy?: "LU_DOAN" | "TIEU_DOAN" | "DAI_DOI";
}

export interface VisibleLesson {
  id: number;
  week: number | null;
  month: number;
  year: number;
  title?: string;
  status: "DA_KY" | "CHUA_KY";
  fileName: string;
  submittedAt: string;
  unit: {
    id: number;
    name: string;
  };
}

export interface HistoryGroup {
  groupId: number;
  title: string;
  week: number | null;
  month: number;
  submittedAt: string;
  status: "DA_KY" | "CHUA_KY";

  // ===== CŨ – GIỮ ĐỂ FALLBACK DATA CŨ =====
  assignedBy?: "LU_DOAN" | "TIEU_DOAN" | "DAI_DOI" | null;

  // ===== MỚI – ĐƠN VỊ GIAO CỤ THỂ =====
  assignedByUnitId?: number | null;
  assignedByUnitName?: string | null;
  assignedByUnitType?: "LU_DOAN" | "TIEU_DOAN" | "DAI_DOI" | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/* =========================
   📊 STATS
========================= */
const getMonthlyStats = async () => {
  const res = await axiosClient.get("/lesson-plans/stats/monthly");
  return res.data;
};

/* =========================
   📦 MAIN API
========================= */
const lessonApi = {
  /* ===== LIST ===== */
  async getAll(): Promise<Lesson[]> {
    const res = await axiosClient.get("/lesson-plans");
    return Array.isArray(res.data) ? res.data : [];
  },

  async getMyLessons(): Promise<Lesson[]> {
    const res = await axiosClient.get("/lesson-plans/my");
    return res.data;
  },

  async getVisible(): Promise<VisibleLesson[]> {
    const res = await axiosClient.get("/lesson-plans/visible");
    return res.data;
  },

  /* ===== UPLOAD (SUBMISSION ZIP) ===== */
  async uploadLesson(formData: FormData) {
    const res = await axiosClient.post("/lesson-plans/upload", formData);
    return res.data;
  },

  /* ===== TEMPLATE (ADMIN / ALL USER) ===== */

  // 📘 Lấy danh sách template
  async getTemplates(params?:  {
    keyword?: string;
    month?: number;
    year?: number;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Lesson>> {
    const res = await axiosClient.get("/lesson-plans/templates", {
      params,
    });
    return res.data;
  },

  // 📤 Admin upload template (ZIP)
  async uploadTemplate(formData: FormData) {
    const res = await axiosClient.post(
      "/lesson-plans/upload-template",
      formData
    );
    return res.data;
  },

  async handleBlobDownload(request: Promise<any>, defaultName: string) {
    try {
      const res = await request;

      // Kiểm tra nếu Backend trả về lỗi (JSON) thay vì file (Blob)
      if (res.data instanceof Blob && res.data.type === "application/json") {
        const text = await res.data.text();
        const error = JSON.parse(text);
        throw new Error(error.message || "Yêu cầu không hợp lệ");
      }

      const fileName = defaultName || "giao_an.zip";
      this.saveBlob(res.data, fileName);
      return res.data;
    } catch (err: any) {
      console.error("Download error:", err);
      // Bạn có thể tích hợp toast.error ở đây nếu muốn
      throw err;
    }
  },
  // Hàm phụ trợ thực hiện tải xuống
  saveBlob(data: any, fileName: string) {
    const blob = new Blob([data], { type: "application/zip" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.style.display = "none";
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },
  async smartDownload(item: any) {
    // 1. CHỐNG LỖI NaN: Kiểm tra dữ liệu đầu vào
    const id = Number(item?.id);
    const groupId = Number(item?.groupId);

    let endpoint = "";
    let finalFileName = item?.fileName || (item?.title ? `${item.title}.zip` : "giao_an.zip");

    if (!isNaN(id) && id > 0) {
      // Nếu có ID hợp lệ -> Tải file đơn lẻ
      endpoint = `/lesson-plans/downloadSingle/${id}`;
    } else if (!isNaN(groupId) && groupId > 0) {
      // Nếu không có ID nhưng có GroupID hợp lệ -> Tải cả nhóm
      endpoint = `/lesson-plans/download-group/${groupId}`;
    } else {
      // Nếu cả hai đều NaN hoặc không hợp lệ
      console.error("Dữ liệu tải không hợp lệ:", item);
      throw new Error("Không xác định được mã định danh giáo án (ID/GroupID is NaN)");
    }

    // 2. Gọi hàm handleBlobDownload đã tối ưu ở bước trước
    return this.handleBlobDownload(
      axiosClient.get(endpoint, { responseType: "blob" }),
      finalFileName
    );
  },
  /* ===== HISTORY (GROUP) ===== */
  async getHistory(
    page = 1,
    limit = 10
  ): Promise<{ data: HistoryGroup[]; total: number }> {
    const res = await axiosClient.get("/lesson-plans/history", {
      params: { page, limit },
    });
    return res.data;
  },

  /* ===== GROUP ===== */
  removeGroup(groupId: number) {
    return axiosClient.delete(`/lesson-plans/group/${groupId}`);
  },

  



  /* ===== SEARCH ===== */
  async searchGroups(params: {
    week?: number;
    month?: number;
    status?: string;
    keyword?: string;
  }) {
    const res = await axiosClient.get("/lesson-plans/search-groups", {
      params,
    });
    return res.data;
  },

  /* ===== UN-SUBMITTED ===== */
  async getUnsubmitted() {
    const res = await axiosClient.get("/lesson-plans/unsubmitted");
    return res.data;
  },

  /* ===== DASHBOARD ===== */
  getDashboardRecentLuDoan(){
    return axiosClient.get("/lesson-plans/dashboard/recent-lu-doan");
  },



};

export default lessonApi;
