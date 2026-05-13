import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Home,
  Upload,
  ListChecks,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
// import logo from "../images/logo575.webp";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
  const { user } = useAuth();
  const location = useLocation();

  const [openGA, setOpenGA] = useState(
    location.pathname.startsWith("/upload")
  );

  const isUploadPage = location.pathname === "/upload";

  // ===============================
  // 🔐 MENU GIÁO ÁN (ĐỒNG BỘ TAB_LIST)
  // ===============================
  const uploadMenus = [
    { tab: "upload", label: "Nộp giáo án", canShow: true },

    { tab: "deadline", label: "Xem hạn nộp", canShow: true },

    {
      tab: "setDeadline",
      label: "Giao hạn",
      canShow:
        !!user &&
        ["LU_DOAN", "TIEU_DOAN", "DAI_DOI"].includes(user.unitType),
    },

    {
      tab: "subordinate",
      label: "Giáo án cấp dưới",
      canShow:
        !!user &&
        ["DAI_DOI", "TIEU_DOAN"].includes(user.unitType),
    },

    { tab: "history", label: "Lịch sử nộp", canShow: true },

    { tab: "template", label: "File mẫu giáo án", canShow: true },
  ];

  return (
    <div
      className="
        group fixed top-14 left-0
        bottom-0 bg-[#0b1422]
        transition-all duration-300
        w-14 hover:w-64
        overflow-hidden flex flex-col
        z-50
      "
    >
      {/* LOGO FULL */}
      <div
        className="
          flex items-center gap-3
          px-4 py-4
          opacity-0 group-hover:opacity-100
          transition-all duration-300
        "
      >
        {/* <img src={logo} className="h-10 w-auto" /> */}
        <span className="text-white text-lg font-semibold whitespace-nowrap">
          Quản lý giáo án
        </span>
      </div>

      {/* LOGO MINI */}
      <div
        className="
          absolute top-4 left-4
          opacity-100 group-hover:opacity-0
          transition-all duration-300
        "
      >
        <Home
            size={18}
            className="opacity-100 text-white group-hover:opacity-0 transition-all duration-300 mt-16 transition-x-200 ease-in-out"
          />
                     
        <Upload
          size={18}
          className="opacity-100 text-white group-hover:opacity-0 transition-all duration-300 mt-8 transition-x-200 ease-in-out"
        />
        <ListChecks
          size={18}
          className="opacity-100 text-white group-hover:opacity-0 transition-all duration-300 mt-8 transition-x-200 ease-in-out"
        />
      </div>

      {/* MENU */}
      <nav className="mt-4 px-2 text-sm space-y-2 text-white">

        {/* ===== TRANG CHỦ ===== */}
        <Link
          to="/"
          className={`flex items-center gap-3 px-3 py-2 rounded-md transition
            ${
              location.pathname === "/"
                ? "bg-white/20"
                : "hover:bg-white/10"
            }`}
        >
          <Home
            size={18}
            className="opacity-0 group-hover:opacity-100 transition-all duration-300"
          />
          <span
            className="
              whitespace-nowrap
              opacity-0 group-hover:opacity-100
              translate-x-[-20px] group-hover:translate-x-0
              transition-all duration-300
            "
          >
            Trang chủ
          </span>
        </Link>

        {/* ===== GIÁO ÁN ===== */}
        <div>
          <button
            onClick={() => setOpenGA(!openGA)}
            className={`flex items-center justify-between w-full px-3 py-2 rounded-md transition
              ${
                isUploadPage
                  ? "bg-white/20"
                  : "hover:bg-white/10"
              }`}
          >
            <span className="flex items-center gap-3">
              <Upload
                size={18}
                className="opacity-0 group-hover:opacity-100 transition-all duration-300"
              />
              <span
                className="
                  whitespace-nowrap
                  opacity-0 group-hover:opacity-100
                  translate-x-[-20px] group-hover:translate-x-0
                  transition-all duration-300
                "
              >
                Giáo án
              </span>
            </span>

            <span className="opacity-0 group-hover:opacity-100 transition-all duration-300">
              {openGA ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </span>
          </button>

          {/* ===== MENU CON ===== */}
          <div
            className={`
              ml-8 mt-1 flex flex-col text-[14px]
              overflow-hidden transition-all duration-300
              ${openGA ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"}
            `}
          >
            {uploadMenus
              .filter((item) => item.canShow)
              .map((item) => (
                <Link
                  key={item.tab}
                  to={`/upload?tab=${item.tab}`}
                  className={`
                    px-2 py-1 rounded transition whitespace-nowrap
                    ${
                      location.search.includes(item.tab)
                        ? "text-green-300 font-semibold"
                        : "hover:bg-white/10"
                    }
                  `}
                >
                  ⮑ {item.label}
                </Link>
              ))}
          </div>
        </div>

        {/* ===== ĐƠN VỊ ===== */}
        <Link
          to="/units"
          className={`flex items-center gap-3 px-3 py-2 rounded-md transition
            ${
              location.pathname === "/units"
                ? "bg-white/20"
                : "hover:bg-white/10"
            }`}
        >
          <ListChecks
            size={18}
            className="opacity-0 group-hover:opacity-100 transition-all duration-300"
          />
          <span
            className="
              whitespace-nowrap
              opacity-0 group-hover:opacity-100
              translate-x-[-20px] group-hover:translate-x-0
              transition-all duration-300
            "
          >
            Đơn vị
          </span>
        </Link>
      </nav>
    </div>
  );
}
