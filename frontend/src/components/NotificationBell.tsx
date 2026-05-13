import { BellIcon } from "@heroicons/react/24/outline";
import { useEffect, useRef, useState } from "react";
import { notificationApi } from "../api/notificationApi";
import NotificationDropdown from "./NotificationDropdown";

export default function NotificationBell() {
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const loadCount = async () => {
    const res = await notificationApi.countUnread();
    setCount(res.data || 0);
  };

  useEffect(() => {
    loadCount();
  }, []);

  /* ===== Close when click outside ===== */
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      {/* 🔔 Bell button */}
      <button
        onClick={() => {
          setOpen(prev => !prev);
          if (!open) loadCount();
        }}
        className="
          relative p-2 rounded-full
          hover:bg-white/10 transition
          focus:outline-none
        "
      >
        <BellIcon className="w-6 h-6 text-gray-200" />

        {/* Badge */}
        {count > 0 ? ( //
          <span
            className="
              absolute -top-1 -right-1
              min-w-[18px] h-[18px]
              px-1
              flex items-center justify-center
              rounded-full
              bg-red-600 text-white
              text-[11px] font-semibold
              leading-none
            "
          >
            {count}
          </span>
        ) : 
        <span
        className="
          absolute -top-1 -right-1
          min-w-[18px] h-[18px]
          px-1
          flex items-center justify-center
          rounded-full
          bg-blue-600 text-white
          text-[11px] font-semibold
          leading-none
        "
      >
        {count}
      </span>}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 mt-3 z-[999]">
          <NotificationDropdown
            onClose={() => setOpen(false)}
            reloadCount={loadCount}
          />
        </div>
      )}
    </div>
  );
}
