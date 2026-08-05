import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { User, LogOut, Sun, Moon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import NotificationBell from "../components/NotificationBell";
import logo from "../images/logo575.webp";

const Topbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const dropdownRef = useRef<HTMLDivElement>(null);

  /* ===== Close dropdown when click outside ===== */
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <header
      className="
        sticky top-0 z-50 h-14
        relative 
        border-b border-slate-200 dark:border-white/10
        bg-white dark:bg-[#0b1422]
        transition-colors
      "
    >
      {/* 🌊 Sóng thông tin */}
      <div
        className="
          absolute inset-0
          bg-[radial-gradient(circle_at_25%_50%,rgba(34,197,94,0.18),transparent_55%)]
          pointer-events-none
        "
      />
      <div
        className="
          absolute inset-0
          bg-[linear-gradient(120deg,transparent_30%,rgba(59,130,246,0.12),transparent_70%)]
          pointer-events-none
        "
      />

      {/* ===== CONTENT ===== */}
      <div className="relative z-10 h-full px-6 flex items-center justify-between">
        {/* LEFT: LOGO + TITLE */}
        <div className="flex items-center gap-3">
          <img
            src={logo}
            alt="575"
            className="
              h-8 w-8
              rounded-full
              object-cover
              shadow-sm
            "
          />

          <div className="leading-tight">
            <div className="text-slate-900 dark:text-gray-100 font-semibold tracking-wide">
              HỆ THỐNG NỘP GIÁO ÁN
            </div>
            <div className="text-[11px] text-green-600 dark:text-green-400">
              Kịp thời – Chính xác – Bí mật – An toàn
            </div>
          </div>
        </div>

        {/* RIGHT: ACTIONS */}
        <div className="flex items-center gap-4 text-slate-700 dark:text-gray-200">
          {/* 🌗 Theme toggle */}
          <button
            onClick={toggleTheme}
            title={theme === "dark" ? "Chuyển sang Light mode" : "Chuyển sang Dark mode"}
            className="
              p-2 rounded-lg
              hover:bg-slate-100 dark:hover:bg-white/10
              transition
            "
          >
            {theme === "dark" ? (
              <Sun className="w-5 h-5 text-yellow-400" />
            ) : (
              <Moon className="w-5 h-5 text-slate-700" />
            )}
          </button>

          {/* 🔔 Notification */}
          <NotificationBell />

          {/* 👤 Account */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setOpen(prev => !prev)}
              className="
                flex items-center gap-2
                px-3 py-2 rounded-lg
                hover:bg-slate-100 dark:hover:bg-white/10 transition
                text-sm font-medium text-slate-900 dark:text-gray-100
              "
            >
              {/* Avatar */}
              <div
                className="
                  w-8 h-8 rounded-full
                  bg-green-600 text-white
                  flex items-center justify-center
                  text-sm font-semibold
                "
              >
                {user?.username?.charAt(0)?.toUpperCase() || (
                  <User className="w-4 h-4" />
                )}
              </div>

              <span className="hidden sm:inline">
                {user?.username}
              </span>
            </button>

            {/* DROPDOWN */}
            {open && (
              <div
                className="
                  absolute right-0 mt-2 w-44
                  bg-white dark:bg-[#0f1f35]
                  border border-slate-200 dark:border-white/10
                  rounded-lg shadow-lg
                  overflow-hidden z-50
                "
              >
                <button
                  onClick={() => {
                    setOpen(false);
                    navigate("/profile");
                  }}
                  className="
                    flex items-center gap-2
                    px-4 py-2 w-full
                    text-sm text-slate-700 dark:text-gray-200
                    hover:bg-slate-100 dark:hover:bg-white/10
                  "
                >
                  <User className="w-4 h-4" />
                  <span>Tài khoản</span>
                </button>

                <button
                  onClick={logout}
                  className="
                    flex items-center gap-2
                    px-4 py-2 w-full
                    text-sm text-red-500 dark:text-red-400
                    hover:bg-red-50 dark:hover:bg-red-500/10
                  "
                >
                  <LogOut className="w-4 h-4" />
                  <span>Đăng xuất</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;