// src/api/unitApi.ts
import axiosClient from "./axiosClient";
const unitApi = {
  // 🌳 Lấy cây đơn vị
  getUnitTree: async () => {
    const res = await axiosClient.get("/units/tree");
    return res.data;
  },
  getChildrenUnits: async () => {
    const res = await axiosClient.get("/units/children");
    return res.data;
  },
  // 📋 Lấy danh sách đơn vị phẳng
  getUnits: async () => {
    const res = await axiosClient.get("/units");
    return res.data;
  },

  // 🔁 Hoán đổi đơn vị
  swapUnits: async (unitAId: number, unitBId: number) => {
    const res = await axiosClient.patch("/units/swap", {
      unitAId,
      unitBId,
    });
    return res.data;
  },

  // 📜 Nhật ký hoán đổi
  getSwapLogs: async () => {
    const res = await axiosClient.get("/units/swap-logs");

    return res.data;
  },

  // ➕ TẠO ĐƠN VỊ & TÀI KHOẢN (Admin dùng chung)
  createPlatoon: (data: {
    name: string;
    parentId: number;
    type: "TRUNG_DOI" | "DAI_DOI" | "TIEU_DOAN"; // Khai báo rõ kiểu dữ liệu
  }) => {
    return axiosClient.post("/units", data);
  },
  deletePlatoon: (platoonId: number) => {
    return axiosClient.delete(`/units/platoon/${platoonId}`);
  },
};

export default unitApi;
