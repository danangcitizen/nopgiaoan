
import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = () => {
  const { loading, accessToken, user } = useAuth();
  const location = useLocation();

  // ✅ 1. CHỜ AuthContext init xong
  if (loading) {
    return <div style={{ padding: 16 }}>Đang kiểm tra đăng nhập...</div>;
  }

  // ✅ 2. CHỈ kiểm tra TOKEN
  if (!accessToken) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // ✅ 3. Ép đổi mật khẩu nếu cần (sau khi đã có token)
  if (user?.forceChangePassword) {
    return <Navigate to="/change-password" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
