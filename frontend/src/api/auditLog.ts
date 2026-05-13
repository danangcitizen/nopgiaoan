import axiosClient from "./axiosClient";

export const getMyAuditLogs = async () => {
  const res = await axiosClient.get("/auth/getMyLogs");
  return res.data;
};