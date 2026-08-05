import axiosClient from './axiosClient';

const accountApi =  {
  // Lấy danh sách tài khoản (có phân trang, tìm kiếm, tự động JOIN position)
  getAccounts : async (params?: { page?: number; limit?: number; search?: string }) => {
    const res = await axiosClient.get('/accounts', { params });
    return res.data;
  },

  // Xem chi tiết một tài khoản
  getAccountById : async (id: number) => {
    const res = await axiosClient.get(`/accounts/${id}`);
    return res.data;
  },

  // Tạo mới tài khoản (Truyền positionId dạng số)
  createAccount : async (data: {
    fullName: string;
    rank?: string;
    positionId?: number;
    unit?: string;
    start_date: string;
    end_date?: string | null;
    is_active?: number;
  }) => {
    const res = await axiosClient.post('/accounts', data);
    return res.data;
  },

  // Cập nhật tài khoản
  updateAccount : async (
    id: number,
    data: {
      fullName?: string;
      rank?: string;
      positionId?: number | null; // Truyền null nếu muốn xóa chức vụ hiện tại của họ
      unit?: string;
      start_date?: string;
      end_date?: string | null;
      is_active?: number;
    },
  ) => {
    const res = await axiosClient.patch(`/accounts/${id}`, data);
    return res.data;
  },

  // Xóa tài khoản
  deleteAccount : async (id: number) => {
    const res = await axiosClient.delete(`/accounts/${id}`);
    return res.data;
  },
  // 1. Hàm tải file mẫu (nhận về dữ liệu dạng blob)
  downloadTemplate: async () => {
    return axiosClient.get('/accounts/template', {
      responseType: 'blob', // Bắt buộc phải có để xử lý file binary
    });
  },

  // 2. Hàm upload file Excel
  importExcel: async (file: File, force = false) => {
    const formData = new FormData();
    formData.append('file', file);
  
    return axiosClient.post(`/accounts/import?force=${force}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  exportExcel: async () => {
    return axiosClient.get("/accounts/export", {
      responseType: "blob",
    });
  },
}
export default accountApi