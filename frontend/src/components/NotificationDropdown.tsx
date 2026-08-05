import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { notificationApi } from "../api/notificationApi";
import { AppNotification } from "../types/notification";
import { Dispatch, SetStateAction } from "react";

interface Props {
  onClose: () => void;
  reloadCount: () => Promise<void>;
  setCount: Dispatch<SetStateAction<number>>; // 🎯 BỔ SUNG TRƯỜNG NÀY VÀO ĐÂY
}

export default function NotificationDropdown({ onClose, reloadCount, setCount }: Props) {
  const [data, setData] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // ✅ Giới hạn preview trong dropdown
  const PREVIEW_LIMIT = 7;

  const previewData = useMemo(
    () => data.slice(0, PREVIEW_LIMIT),
    [data]
  );

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await notificationApi.getMy();
      setData(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleClick = async (n: AppNotification) => {
    try {
      if (!n.isRead) {
        await notificationApi.markRead(n.id);
        reloadCount();
      }

      onClose();

      // Điều hướng theo refType
      if (n.refType === "DEADLINE" && n.refId) {
        navigate(`/upload?tab=upload&deadlineId=${n.refId}`);
        return;
      }
      if (n.refType === "REJECT") {
        navigate(`/upload?tab=history`);
        return;
      }
      if (n.refType === "RESET_PIN_REQUIRED") { 
        navigate(`/profile`);
        return;
      }
      if (n.refType === "DEFAULT_SIGNATURE_PIN_REQUIRED_CHANGED") {
        navigate(`/profile`);
        return;
      }
      if (n.refType === "SIGNATURE_PIN_FIRST") {
        navigate(`/profile`);
        return;
      }

      // fallback (nếu sau này có type khác)
      navigate("/notifications");
    } catch (err) {
      console.error("Notification click error:", err);
    }
  };

  const handleReadAll = async () => {
    try {
      await notificationApi.readAll();
      setCount(0);
      reloadCount();
      await loadData();
    } catch (err) {
      console.error("Read all error:", err);
    }
  };

  const gotoAll = () => {
    onClose();
    navigate("/notifications");
  };

  return (
    <div
      className="
        w-96 bg-white
        rounded-xl
        shadow-xl
        border border-gray-200
        overflow-hidden
      "
    >
      {/* HEADER */}
      <div
        className="
          flex justify-between items-center
          px-4 py-3
          bg-gray-50
          border-b border-gray-100
        "
      >
        <span className="text-sm font-semibold text-gray-800">
          🔔 Thông báo
        </span>

        {data.length > 0 && (
          <button
            onClick={handleReadAll}
            className="text-xs text-blue-600 hover:underline"
          >
            Đánh dấu đã đọc
          </button>
        )}
      </div>

      {/* CONTENT */}
      <div className="max-h-[420px]">
        {loading && (
          <div className="py-8 text-center text-sm text-gray-500">
            Đang tải thông báo...
          </div>
        )}

        {!loading && data.length === 0 && (
          <div className="py-10 text-center">
            <div
              className="
                mx-auto mb-3
                w-12 h-12
                rounded-full
                bg-gray-100
                flex items-center justify-center
                text-gray-400 text-xl
              "
            >
              🔕
            </div>
            <div className="text-sm font-medium text-gray-600">
              Không có thông báo
            </div>
            <div className="text-xs text-gray-400 mt-1">
              Các thông báo mới sẽ hiển thị tại đây
            </div>
          </div>
        )}
<div className="max-h-[360px] overflow-y-auto custom-scroll">
        {!loading && data.length > 0 && (
          <div>
            {/* ✅ Preview list */}
            {previewData.map((n) => (
              <div
                key={n.id}
                onClick={() => handleClick(n)}
                className={`
                  px-4 py-3
                  border-b border-gray-100
                  cursor-pointer
                  transition
                  hover:bg-gray-50
                  ${!n.isRead ? "bg-blue-50/60" : ""}
                `}
              > 
                <div className="flex justify-between items-start gap-2">
                  <div className="text-sm font-medium text-gray-800">
                    {n.title}
                  </div>

                  {!n.isRead && (
                    <span className="mt-1 w-2 h-2 rounded-full bg-blue-500" />
                  )}
                </div>

                <div className="text-sm text-gray-600 mt-1 line-clamp-2">
                  {n.content}
                </div>

                <div className="text-xs text-gray-400 mt-1">
                  {new Date(n.createdAt).toLocaleString("vi-VN")}
                </div>
              </div>
            ))}

            {/* ✅ If many notifications → show footer CTA */}
            {data.length > PREVIEW_LIMIT && (
              <div className="px-4 py-3 bg-gray-50 border-t border-gray-100">
                <button
                  onClick={gotoAll}
                  className="w-full text-center text-sm text-blue-600 hover:underline"
                >
                  Xem tất cả thông báo ({data.length})
                </button>
              </div>
            )}

            {/* ✅ If not many → still show CTA */}
            {data.length > 0 && data.length <= PREVIEW_LIMIT && (
              <div className="px-4 py-3 bg-gray-50 border-t border-gray-100">
                <button
                  onClick={gotoAll}
                  className="w-full text-center text-sm text-blue-600 hover:underline"
                >
                  Xem trang thông báo
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
