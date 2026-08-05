// excel.constants.ts
export const VALID_RANKS = [
  "Thiếu úy", "Trung úy", "Thượng úy", "Đại úy", "Thiếu tá", 
  "Trung tá", "Thượng tá", "Đại tá", "Thiếu tướng", "Trung tướng", "Thượng tướng", "Đại tướng"
];

export const VALID_POSITIONS = [
  "bt", "pct", "ctvp/c", "ct", "ctv/c", "pdt", "ctvp/d", "dt", "ctv/d", "Admin"
];

// Định nghĩa chi tiết danh sách đơn vị theo từng phân cấp
export const UNITS_TRUNG_DOI = Array.from({ length: 22 }, (_, i) => `Trung đội ${i + 1}`);
export const UNITS_DAI_DOI = Array.from({ length: 9 }, (_, i) => `Đại đội ${i + 1}`);
export const UNITS_TIEU_DOAN = Array.from({ length: 3 }, (_, i) => `Tiểu đoàn ${i + 1}`);
export const UNITS_LU_DOAN = ["Lữ đoàn 575"];

// Gộp chung lại nếu bạn vẫn cần mảng tổng VALID_UNITS ở nơi khác
export const VALID_UNITS = [
  ...UNITS_TRUNG_DOI,
  ...UNITS_DAI_DOI,
  ...UNITS_TIEU_DOAN,
  ...UNITS_LU_DOAN
];