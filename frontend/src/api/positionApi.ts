import axiosClient from './axiosClient'; // Đường dẫn tới file cấu hình axiosClient của dự án của bạn

const positionApi = {
  getPositions : async () => {
    const res = await axiosClient.get('/positions');
    return res.data;
  },

  /**
   * Xem chi tiết một chức vụ
   * Trả về thông tin chức vụ và danh sách accounts đang tham chiếu (nếu có)
   */
  getPositionById : async (id: number) => {
    const res = await axiosClient.get(`/positions/${id}`);
    return res.data;
  },

  /**
   * Tạo mới một chức vụ
   */
  createPosition : async (data: { name: string; description?: string }) => {
    const res = await axiosClient.post('/positions', data);
    return res.data;
  },

  /**
   * Cập nhật thông tin chức vụ
   */
  updatePosition : async (id: number, data: { name?: string; description?: string }) => {
    const res = await axiosClient.patch(`/positions/${id}`, data);
    return res.data;
  },

  /**
   * Xóa chức vụ
   * Lưu ý: API này có thể trả về lỗi 409 (Conflict) từ Backend 
   * nếu chức vụ đang có nhân sự (Account) tham chiếu tới.
   */
  deletePosition : async (id: number) => {
    const res = await axiosClient.delete(`/positions/${id}`);
    return res.data;
  },
}
export default positionApi;