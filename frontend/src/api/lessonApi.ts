
import { data } from "react-router-dom";
import { HistoryGroup, ILessonPlan, Lesson, LessonPlanValidStatus, PaginatedResponse, VisibleLesson } from "../types/interfaces";
import axiosClient from "./axiosClient";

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
    const res = await axiosClient.get("/lesson-plans/visible", {
      headers: {
        "Cache-Control": "no-cache",
        "Pragma": "no-cache",
      },
      params: { _t: Date.now() },
    });
    return res.data;
  },

  /* ===== UPLOAD (SUBMISSION ZIP) ===== */
  async uploadLesson(formData: FormData) {
    const res = await axiosClient.post("/lesson-plans/upload", formData);
    return res.data;
  },
  // Hàm cập nhật trạng thái phê duyệt ký số của cấp trên
  updateStatus: (id: number, data: { status: 'DA_KY' | 'CHUA_KY'; signatureId?: number | null }) => {
    return axiosClient.patch(`/lesson-plans/${id}/status`, data);
  },
  updateValid: (  id: number,  data: {    status: LessonPlanValidStatus; note: string }, ) => { 
    return axiosClient.patch(  `/lesson-plans/${id}/valid`, data );
  },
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
  // 📥 Download template / lesson (ZIP)
  async downloadGroupZip(id: number, fileName?: string) {
    const res = await axiosClient.get(
      `/lesson-plans/download/${id}`,
      { responseType: "blob" }
    );

    const blob = new Blob([res.data], { type: "application/zip" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = fileName || "giao_an.zip";
    document.body.appendChild(a);
    a.click();
    a.remove();

    URL.revokeObjectURL(url);
  },
  async downloadGroup(id: number)  {
    const res = await axiosClient.get(
      `/lesson-plans/downloadSingle/${id}`,
      { responseType: "blob" }
    );
  
    const blob = new Blob([res.data], { type: "application/zip" });
    const url = URL.createObjectURL(blob);
  
    const a = document.createElement("a");
    a.href = url;
    a.download = "giao_an.zip";
    a.click();
  
    URL.revokeObjectURL(url);
  },
  /* ===== HISTORY (GROUP) ===== */
  async getHistory(
    page = 1,
    limit = 20
  ): Promise<{ data: HistoryGroup[]; total: number }> {
    const res = await axiosClient.get("/lesson-plans/history", {
      params: { page, limit },
    });
    return res.data;
  },

  /* ===== GROUP ===== */
  removeGroup(groupId: number, reason?: string) {
    return axiosClient.delete(`/lesson-plans/group/${groupId}`, 
      {data: {reason},}
    );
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

  async getPendingApprovals(approverId: number): Promise<{ data: ILessonPlan[] }> {
    if (!approverId || isNaN(approverId)) {
      console.warn("getPendingApprovals: approverId truyền vào không hợp lệ", approverId);
      return { data: [] };
    }
    const res = await axiosClient.get("/lesson-plans/approvals/pending", {
      params: { approverId }
    });
    return {
      data: Array.isArray(res.data) ? res.data : (res.data?.data || [])
    };
  },


  async getApprovalHistory(): Promise<{ data: ILessonPlan[] }> {
    const res = await axiosClient.get("/lesson-plans/approvals/history");
    return {
      data: Array.isArray(res.data) ? res.data : (res.data?.data || [])
    };
  },

  async approveLessonPlan(id: number, pinHash: string): Promise<any> {
    return await axiosClient.patch(`/lesson-plans/${id}/approve`, { pinHash });
  },
  
  async previewLesson(id: number): Promise<string> {
    const res = await axiosClient.get(`/lesson-plans/${id}/preview`, {
      responseType: "blob",
    });
    const contentType = res.headers["content-type"] || "application/octet-stream";
    const blob = new Blob([res.data], { type: contentType });
    return URL.createObjectURL(blob);
  },
};

export default lessonApi;
