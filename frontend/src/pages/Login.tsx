import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import logo575 from "../images/logo575.webp";

export default function Login() {
  const { user, login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");


    try {

      await login({ username, password });
    } catch (err) {
      console.error(err);
      setError("Sai tài khoản hoặc mật khẩu");
    }
  };

  return (
    <div className="h-screen bg-[#E6EBE0] flex items-center justify-center px-4">
      <div className="bg-white shadow-xl rounded-lg w-full max-w-md p-8 border-t-4 border-[#D4AF37]">
        {/* Logo */}
        <div className="flex flex-col items-center mb-6">
          <img src={logo575} className="w-16 mb-2" alt="Logo" />
          <h1 className="text-2xl font-bold text-[#1B3A4B] tracking-wide">
            HỆ THỐNG QUẢN LÝ GIÁO ÁN
          </h1>
          <p className="text-sm text-gray-600">
            Lữ đoàn 575 – Quân Khu 5
          </p>
        </div>

        <h2 className="text-center text-xl font-bold text-[#2F4F4F] mb-4">
          Đăng nhập
        </h2>

        {error && (
          <div className="bg-red-100 text-red-700 p-2 text-sm rounded mb-3">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          {/* Username */}
          <div>
            <label className="block mb-1 text-sm font-medium text-[#2F4F4F]">
              Tài khoản
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Nhập tài khoản..."
              className="w-full px-3 py-2 border rounded focus:ring-2
                         focus:ring-[#D4AF37] focus:border-[#D4AF37]"
              required
              autoComplete="username"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block mb-1 text-sm font-medium text-[#2F4F4F]">
              Mật khẩu
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu..."
              className="w-full px-3 py-2 border rounded focus:ring-2
                         focus:ring-[#D4AF37] focus:border-[#D4AF37]"
              required
              autoComplete="current-password"
            />
          </div>

          {/* Login Button */}
          <button
            type="submit"
            className="w-full bg-[#1B3A4B] text-white py-2 rounded 
                       hover:bg-[#16303d] transition font-semibold"
          >
            Đăng nhập
          </button>
        </form>

        <p className="text-center text-xs text-gray-500 mt-4">
          © 2025 Lữ đoàn 575 – QK5
        </p>
        <p className="text-center text-xs text-gray-500 mt-4">
          <a href="/help">Xem video hướng dẫn.</a>
        </p>
      </div>
    </div>
  );
}
