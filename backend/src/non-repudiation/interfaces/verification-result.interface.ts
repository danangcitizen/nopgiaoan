export interface IVerificationResult {
    isValid: boolean;     // Văn bản và chữ ký có hợp lệ, nguyên vẹn không
    message: string;     // Thông báo chi tiết hệ thống (Hợp lệ / Bị sửa đổi / Giả mạo)
    signer?: string;     // Chuỗi thông tin chức vụ, họ tên Chỉ huy lúc ký (signerInfo)
    verifiedAt: Date;    // Thời điểm thực hiện quét xác minh
  }