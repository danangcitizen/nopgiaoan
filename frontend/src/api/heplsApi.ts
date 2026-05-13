import axiosClient from "./axiosClient";
export const getHelpsVideo = async () => {
    const res = await axiosClient.get("/auth/getMyLogs");
    return res.data;
  };