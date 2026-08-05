// src/components/dashboard/helpers.ts

export const formatDateTime = (value?: string | null) => {
    if (!value) return "—";
  
    return new Date(value).toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };
  
  export const getDeadlineStatus = (dueDate: string) => {
    const diffMs = new Date(dueDate).getTime() - Date.now();
    const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  
    if (diffMs <= 0) {
      return {
        text: "❌ Đã quá hạn",
        color: "text-red-500",
      };
    }
  
    if (days <= 2) {
      return {
        text: `⚠️ Còn ${days} ngày`,
        color: "text-red-400",
      };
    }
  
    if (days <= 5) {
      return {
        text: `⏳ Còn ${days} ngày`,
        color: "text-amber-400",
      };
    }
  
    return {
      text: `✅ Còn ${days} ngày`,
      color: "text-emerald-500",
    };
  };
  
  export const getAssignedLabel = (
    assignedByUnitName?: string | null,
    assignedByUnitType?: string | null
  ) => {
    if (assignedByUnitName) {
      return assignedByUnitName;
    }
  
    switch (assignedByUnitType) {
      case "LU_DOAN":
        return "Lữ đoàn";
  
      case "LU_DOAN_C_UY":
        return "Chính ủy Lữ đoàn";
  
      case "TIEU_DOAN":
        return "Tiểu đoàn";
  
      case "TIEU_DOAN_CTV":
        return "Chính trị viên Tiểu đoàn";
  
      case "DAI_DOI":
        return "Đại đội";
  
      case "DAI_DOI_CTV":
        return "Chính trị viên Đại đội";
  
      case "TRUNG_DOI":
        return "Trung đội";
  
      default:
        return "—";
    }
  };
  
  export const getSubmittedLabel = (unitType?: string) => {
    if (unitType === "LU_DOAN") {
      return "Số lần nộp giáo án theo chỉ thị Lữ đoàn";
    }
  
    return "Số lần đơn vị đã nộp trong tháng";
  };
  
  export const STATS_LABELS = {
    TIEU_DOAN: "TIỂU ĐOÀN",
    TIEU_DOAN_CTV: "CTV TIỂU ĐOÀN",
    DAI_DOI: "ĐẠI ĐỘI",
    DAI_DOI_CTV: "CTV ĐẠI ĐỘI",
    TRUNG_DOI: "TRUNG ĐỘI",
  } as const;
  
  export type StatsType =
    | "TIEU_DOAN"
    | "TIEU_DOAN_CTV"
    | "DAI_DOI"
    | "DAI_DOI_CTV"
    | "TRUNG_DOI";