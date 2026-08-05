import { BellIcon } from "@heroicons/react/24/outline";
import { useEffect, useRef, useState } from "react";
import { notificationApi } from "../api/notificationApi";
import NotificationDropdown from "./NotificationDropdown";

export default function NotificationBell() {
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const loadCount = async () => {
    try {
      const res = await notificationApi.countUnread();
      // Đảm bảo dữ liệu nhận vào luôn là số nguyên sạch
      setCount(Number(res?.data) || 0);
    } catch (error) {
      console.error("Lỗi lấy số lượng thông báo:", error);
    }
  };

  useEffect(() => {
    loadCount();
    const interval = setInterval(loadCount, 15000); // poll mỗi 15s
    return () => clearInterval(interval);
  }, []);

  /* ===== Đóng dropdown khi click ra ngoài vùng ref ===== */
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      {/* 🔔 Nút quả chuông */}
      <button
        onClick={() => {
          setOpen((prev) => !prev);
          if (!open) loadCount(); // Cập nhật lại số lượng khi chuẩn bị mở
        }}
        className="
          relative p-2 rounded-full
          hover:bg-slate-100 dark:hover:bg-white/10 transition duration-200
          focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-white/20
        "
      >
        <BellIcon className="w-6 h-6 text-slate-600 dark:text-gray-200" />

        {/* 🎯 Badge: Chỉ render khi có từ 1 thông báo chưa đọc trở lên */}
        {count > 0 && (
          <span
            className="
              absolute -top-0.5 -right-0.5
              min-w-[18px] h-[18px] px-1.5
              flex items-center justify-center
              rounded-full bg-red-600 text-white
              text-[10px] font-bold leading-none
              shadow-md select-none
              animate-pulse-slow
            "
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </button>

      {/* 📂 Khung danh sách Dropdown */}
      {open && (
        <div className="absolute right-0 mt-2 z-[999] w-80 sm:w-96"> 
          <NotificationDropdown
            onClose={() => setOpen(false)}
            reloadCount={loadCount}
            setCount={setCount} // 👈 Gửi thêm hàm cập nhật số lượng trực tiếp xuống Dropdown
          />
        </div>
      )}
    </div>
  );
}