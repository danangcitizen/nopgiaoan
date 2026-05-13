import axiosClient from "./axiosClient";

const authApi = {
  login: async (payload: any) => {
    const res = await axiosClient.post("/auth/login", payload);
    return res.data; // { accessToken, refreshToken, user? }
  },

  me: async () => {
    const res = await axiosClient.get("/auth/me");
    return res.data; // user profile
  },
  findAll: async () => {
    const res = await axiosClient.get("/auth/getAll");
    
    return res; // user profile
  },
   resetPassword: (id: number) =>
    axiosClient.patch(`/auth/${id}/reset-password`),

  changePassword: (data: any) => {
    return axiosClient.post("/auth/change-password", data);
  },

  security: async () => {
    const res = await axiosClient.get("/auth/security");
    return res.data;
  },

  logout: () => {
    return axiosClient.post("/auth/logout");
  },

  logoutAll: () => {
    return axiosClient.post("/auth/logout-all");
  },
  getSecurity: async () => {
  const res = await axiosClient.get("/auth/security");
  return res.data;
},
getActiveUsers: async () => {
  const res = await axiosClient.get("/auth/active");
  return res.data;
},
};

export default authApi;
