import axiosClient from "./axiosClient";

const usersApi = {
  getAll: () =>
    axiosClient.get(`/users/getAll`),

  resetPassword: (id: number) =>
    axiosClient.patch(`/users/${id}/reset-password`),

  // Thêm phương thức này vào cuối object
  uploadUserSignature: (formData: FormData) => {
    return axiosClient.post("/users/digital-signatures/assign", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },
  
};

export default usersApi;
