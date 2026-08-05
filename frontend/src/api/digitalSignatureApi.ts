import axiosClient from "./axiosClient";

const formatSignatureUrl = (url: string | undefined | null): string => {
  if (!url) return "";

  // Nếu là link tuyệt đối sẵn (đường dẫn internet/cloud storage) thì giữ nguyên
  if (url.startsWith("http://") || url.startsWith("https://")) return url;

  // Lấy domain gốc của Backend từ biến môi trường, tự fallback về IP mạng LAN nếu chạy Local
  const baseUrl = import.meta.env?.VITE_API_URL || "http://192.168.190.237:3000";

  // Loại bỏ các dấu gạch chéo dư thừa ở đầu chuỗi (ví dụ: /uploads thành uploads) để nối chuỗi chuẩn sạch
  return `${baseUrl}/${url.replace(/^\/+/, "")}`;
};
const digitalSignatureApi = {
  // Lấy hồ sơ chữ ký số của 1 user
  findByUserId: (userId: number) => {
    return axiosClient.get(`/digital-signatures/${userId}`);
  },

  getMySigInfo: (userId: number) => {
    return axiosClient.get(`/digital-signatures/user/my-pin-info/${userId}`);
  },

  // SỬA TẠI ĐÂY: Ép đi thẳng về cổng Backend, trùng khớp Key đặt tên với NestJS DTO
  createOrUpdateSignature: (userId: number | string, file: File) => {
    const formData = new FormData();

    formData.append("userId", String(userId));
    formData.append("file", file);

    return axiosClient.post(`digital-signatures/upload`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  // ✅ Thiết lập PIN mặc định lần đầu
  //setFirstPin: (userId: number) => axiosClient.patch(`/digital-signatures/user/${userId}/set-first-pin`),

  // ✅ Thêm hàm này — đúng route đã viết ở controller
  setPin: (userId: number, pin: string) => axiosClient.patch(`/digital-signatures/user/${userId}/set-pin`, { pin }),
  // ✅ THÊM ĐOẠN NÀY

  resetPin: (userId: number) => axiosClient.patch(`/digital-signatures/user/${userId}/reset-pin`),

  // 🆕 Lấy trạng thái PIN (đã đặt chưa, có bắt buộc đổi không, ngày cập nhật)
  getPinInfo: (userId: number) => {
    return axiosClient.get(`/digital-signatures/${userId}/pin-info`);
  },

  // 🆕 Xác thực PIN lúc ký
  verifyPin: (userId: number, pin: string) => {
    return axiosClient.post(`/digital-signatures/${userId}/verify-pin`, { pin });
  },

  // ✅ Đổi PIN
  changePin: (
    userId: number,
    data: {
      currentPin: string;
      confirmPin: string;
      newPin: string;
    }
  ) => axiosClient.patch(`/digital-signatures/user/${userId}/change-pin`, data),

  deleteSignature: (userId: number) =>
    axiosClient.delete(`/digital-signatures/user/${userId}/delete`),
};

export default digitalSignatureApi;
