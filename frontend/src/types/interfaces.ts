export interface LessonPlanApprovalProps {
  user?: {
    id: number;
    role: string;
    unitId: number;
    unitType?: string;
  } | null;
}

export interface IUnit {
  id: number;
  name: string;
  type: "LU_DOAN" | "TIEU_DOAN" | "DAI_DOI" | "TRUNG_DOI" | "LU_DOAN_C_UY" | "TIEU_DOAN_CTV" | "DAI_DOI_CTV"; // Đã cập nhật thêm TRUNG_DOI
  parentId: number | null;
}

export interface ILessonPlan {
  id: number; // Mã ID duy nhất của giáo án (Tự động tăng, Khóa chính)
  title: string; // Tiêu đề của giáo án (Ví dụ: "Giáo án tuần 2 tháng 7 năm 2026")
  fileName: string; // Tên tệp tin gốc khi tải lên (Ví dụ: "giao_an_t2.zip")
  filePath: string; // Đường dẫn lưu trữ file
  week: number; // Tuần học (1, 2, 3...)
  month: number; // Tháng học (1, 2, 3...)
  year: number; // Năm học/Năm huấn luyện
  unitId: number; // ID của đơn vị nộp giáo án (Đại đội, Tiểu đoàn
  unit?: IUnit; //
  submittedById: number; // ID của tài khoản người nộp (Giáo viên / Trợ lý / Đại đội trưởng...)
  submittedAt: string; // Thời điểm nộp giáo án lên hệ thống (Định dạng Ngày/Gi
  status: "DA_KY" | "CHUA_KY"; // Trạng thái ký số (ĐÃ KÝ hoặc CHƯA KÝ)
  signatureId: number; // ID chứng thư/phôi
  isValid: "VALID" | "INVALID_SIGNATURE" | "CORRUPTED" | "OUTDATED";
  deadlineId: number; // ID của hạn nộp (Liên kết với bảng lịch giao hạn nộp)
  groupId: number; // ID nhóm giáo án (nếu phân chia theo nhóm bộ môn)
  requiredCount: number; // Số lượng chữ ký bắt buộc cần có đối với loại giáo án này
  type: "SUBMISSION" | "TEMPLATE"; // Phân loại: Bài nộp (SUBMISSION) ho
  approvedById: number | null; // ID của tài khoản chỉ huy đã duyệt bài (Mặc định null)
  approvedAt: string | null; // Thời gian chỉ huy ký duyệt (Mặc định null)
}
export interface Lesson {
  id: number;
  week: number | null;
  month: number;
  year?: number;
  title?: string;
  status: "DA_KY" | "CHUA_KY";
  unitId: number | null;
  fileName: string; // ZIP
  submittedAt: string;
  type?: "SUBMISSION" | "TEMPLATE";
  assignedBy?: "LU_DOAN" | "TIEU_DOAN" | "DAI_DOI" | "LU_DOAN_C_UY" | "TIEU_DOAN_CTV";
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
  assignedBy?: "LU_DOAN" | "TIEU_DOAN" | "DAI_DOI" | "LU_DOAN_C_UY" | "TIEU_DOAN_CTV" | null;

  // ===== MỚI – ĐƠN VỊ GIAO CỤ THỂ =====
  assignedByUnitId?: number | null;
  assignedByUnitName?: string | null;
  assignedByUnitType?: "LU_DOAN" | "TIEU_DOAN" | "DAI_DOI" | "LU_DOAN_C_UY" | "TIEU_DOAN_CTV" | null;
}
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
export interface ApprovalLog {
  id: number;
  lessonPlanId: number;
  approverId: number;
  action: "SEND" | "APPROVE" | "FAILED" | "REJECT";
  note: string;
  createdAt: string;
  approver?: {
    username: string;
    fullName: string;
    rank?: string;
  };
}
export interface ApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { status: "DA_KY" | "CHUA_KY"; pin?: string; comment: string }) => Promise<void>;
  planTitle: string;
}

export enum LessonPlanValidStatus {
  VALID = "VALID", // File nguyên vẹn, chữ ký số đúng cấu trúc và nộp đúng hạn
  INVALID_SIGNATURE = "INVALID_SIGNATURE", // Nội dung file đã bị chỉnh sửa hoặc giả mạo sau khi thực hiện ký số
  CORRUPTED = "CORRUPTED", // file bị hỏng cấu trúc khi upload, lỗi giải nén ZIP hoặc không thể đọc
  OUTDATED = "OUTDATED", // Quá hạn nộp bài dựa theo mốc deadline
  FAILED = "FAILED", // g.a sai yêu cầu
}
export interface Deadline {
  id: number;
  week: number;
  month: number;
  year: number;
  dueDate: string;
  appliesToAll: boolean;
  unitId: number | null;
  requiredCount: number;
  assignedBy: "LU_DOAN" | "TIEU_DOAN" | "DAI_DOI" | "LU_DOAN_C_UY" | "TIEU_DOAN_CTV";
  assignedByUnitId: number;
  createdById: number;
  title: string;

  unit?: IUnit;
  // createdBy?: User;
}
export interface LogItem {
  id: number;
  lessonPlanId: number;
  approverId: number;
  approverInfo: string;
  action: "SEND" | "APPROVE" | "REJECT" | "FAILED";
  note: string;
  createdAt: string;
}
export interface User {
  id: number;

  username: string;

  fullName: string;

  rank: string;

  position: string;

  role: string;

  forceChangePassword: boolean;

  hasPin: boolean;

  unit?: {
    id: number;
    name: string;
  };

  digitalSignature?: {
    id: number;
    imagePath: string;
  };
}

export interface UnitStat {
  unitId: number;
  parentId?: number;
  level: "LU_DOAN" | "TIEU_DOAN" | "DAI_DOI" | "TRUNG_DOI" | "LU_DOAN_C_UY" | "TIEU_DOAN_CTV" | "DAI_DOI_CTV";
  unitName: string;
  totalRequiredLessons: number;
  submittedLessons: number;
  pendingApprovedLessons: number;
  signedLessons: number;
  percentApproved: number;
  percentFailed: number;
  averageTimeApproved: number;
  expiringDeadlines: number;
}
