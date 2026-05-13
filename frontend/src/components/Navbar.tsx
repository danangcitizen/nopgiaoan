import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="w-full pl-56 pr-6 py-3 bg-white border-b flex justify-between items-center shadow-sm">
      <div className="font-bold text-lg">Hệ thống quản lý</div>

      <div className="flex items-center gap-4">
        {isAuthenticated && (
          <>
            <span className="font-medium">{user?.username}</span>
            <button
              onClick={handleLogout}
              className="px-4 py-1 bg-red-600 text-white rounded shadow hover:bg-red-500"
            >
              Đăng xuất
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
