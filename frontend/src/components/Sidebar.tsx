import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Upload, ListChecks, ChevronDown, ChevronRight, History, File, UploadIcon, Clock11, CalendarClock, Clock, FileClock, FileArchive } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { SIDEBAR_WIDTH } from "../constants/layout";

export default function Sidebar() {
  const { user } = useAuth();
  const location = useLocation();

  const [openGA, setOpenGA] = useState(true);

  const uploadMenus = [
    {
      tab: "upload",
      label: (
        <span className="flex items-center gap-2">
          <UploadIcon size={16} /> Nộp giáo án
        </span>
      ),
      canShow: true,
    },
    {
      tab: "deadline",
      label: (
        <span className="flex items-center gap-2">
          <Clock size={16} /> Xem hạn nộp
        </span>
      ),
      canShow: true,
    },
    {
      tab: "setDeadline",
      label: (
        <span className="flex items-center gap-2">
          <CalendarClock size={16} /> Giao hạn
        </span>
      ),
      canShow: !!user && ["LU_DOAN", "TIEU_DOAN", "DAI_DOI", "LU_DOAN_C_UY", "TIEU_DOAN_CTV"].includes(user.unitType),
    },
    {
      tab: "subordinate",
      label: (
        <span className="flex items-center gap-2">
          <ListChecks size={16} /> Giáo án cấp dưới / duyệt
        </span>
      ),
      canShow: !!user && ["LU_DOAN", "TIEU_DOAN", "DAI_DOI", "LU_DOAN_C_UY", "TIEU_DOAN_CTV"].includes(user.unitType),
    },
    {
      tab: "history",
      label: (
        <span className="flex items-center gap-2">
          <History size={16} /> Lịch sử nộp
        </span>
      ),
      canShow: true,
    },
    {
      tab: `approvalHistory`,
      label: (
        <span className="flex items-center gap-2">
          <FileClock size={16} /> Lịch sử duyệt
        </span>
      ),

      canShow: !!user && ["LU_DOAN", "TIEU_DOAN", "DAI_DOI", "LU_DOAN_C_UY", "TIEU_DOAN_CTV"].includes(user.unitType),
    },
    {
      tab: "template",
      label: (
        <span className="flex items-center gap-2">
          <FileArchive size={16} /> File mẫu
        </span>
      ),
      canShow: true,
    },
  ];

  return (
    <aside
      className="
        fixed top-14 left-0 z-40
        hidden md:flex flex-col
        h-[calc(100vh-56px)]
        overflow-y-auto
        border-r border-slate-700/50
        bg-slate-900 dark:bg-[#0b1422]
        text-white dark:text-slate-200
        shadow-lg
        transition-colors
      "
      style={{ width: SIDEBAR_WIDTH }}
    >
      <nav className="mt-4 px-2 text-sm space-y-2">
        {/* ===== TRANG CHỦ ===== */}
        <Link to="/" className={`flex items-center gap-3 px-3 py-2 rounded-md transition ${location.pathname === "/" ? "bg-white/20" : "hover:bg-white/10"}`}>
          <Home size={18} />
          <span className="whitespace-nowrap">Trang chủ</span>
        </Link>

        {/* ===== GIÁO ÁN (thư mục) ===== */}
        <div>
          <button
            onClick={() => setOpenGA(!openGA)}
            className={`flex items-center justify-between w-full px-3 py-2 rounded-md transition ${location.pathname.startsWith("/upload") ? "bg-white/20" : "hover:bg-white/10"}`}
          >
            <span className="flex items-center gap-3">
              📂
              <span className="whitespace-nowrap">Giáo án</span>
            </span>
            <span>{openGA ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</span>
          </button>

          {openGA && (
            <div className="mt-1 flex flex-col text-[14px]">
              {uploadMenus
                .filter((item) => item.canShow)
                .map((item) => (
                  <Link
                    key={item.tab}
                    to={`/upload?tab=${item.tab}`}
                    className={`px-3 py-1 rounded transition whitespace-nowrap ${location.search.includes(item.tab) ? "text-green-300 font-semibold" : "hover:bg-white/10"}`}
                  >
                    {item.label}
                  </Link>
                ))}
            </div>
          )}
        </div>

        {/* ===== ĐƠN VỊ ===== */}
        <Link to="/units" className={`flex items-center gap-3 px-3 py-2 rounded-md transition ${location.pathname === "/units" ? "bg-white/20" : "hover:bg-white/10"}`}>
          <ListChecks size={18} />
          <span className="whitespace-nowrap">Đơn vị</span>
        </Link>
      </nav>
    </aside>
  );
}
