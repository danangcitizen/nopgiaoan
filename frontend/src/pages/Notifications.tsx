import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { notificationApi } from "../api/notificationApi";
import { AppNotification } from "../types/notification";

const PAGE_SIZE = 8;

export default function Notifications() {
  const [data, setData] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(false);

  // filter
  const [filter, setFilter] = useState<"ALL" | "UNREAD">("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // pagination
  const [page, setPage] = useState(1);

  const navigate = useNavigate();

  // ===== LOAD DATA =====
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

  // reset page khi đổi filter
  useEffect(() => {
    setPage(1);
  }, [filter, fromDate, toDate]);

  // ===== CLICK NOTIFICATION =====
  const handleClick = async (n: AppNotification) => { // LESSON_PLAN
    try {
      if (!n.isRead) {
        await notificationApi.markRead(n.id);
        setData(prev =>
          prev.map(x =>
            x.id === n.id ? { ...x, isRead: true } : x
          )
        );
      }

      if (n.refType === "DEADLINE" && n.refId) {
        navigate(`/upload?tab=upload&deadlineId=${n.refId}`);
        return;
      }
      if (n.refType === "REJECT" && n.refId) {
        navigate(`/upload?tab=history`);
        return;
      }

      navigate("/");
    } catch (err) {
      console.error(err);
    }
  };

  // ===== MARK ALL READ =====
  const handleReadAll = async () => {
    await notificationApi.readAll();
    loadData();
  };

  // ===== FILTER LOGIC =====
  const filteredData = data.filter(n => {
    // đọc / chưa đọc
    if (filter === "UNREAD" && n.isRead) return false;

    const created = new Date(n.createdAt).getTime();

    // từ ngày
    if (fromDate) {
      const from = new Date(fromDate).setHours(0, 0, 0, 0);
      if (created < from) return false;
    }

    // đến ngày
    if (toDate) {
      const to = new Date(toDate).setHours(23, 59, 59, 999);
      if (created > to) return false;
    }

    return true;
  });

  // ===== PAGINATION =====
  const totalPages = Math.ceil(filteredData.length / PAGE_SIZE);

  const pageData = filteredData.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* ===== HEADER ===== */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <h1 className="text-xl font-semibold text-gray-100">
          🔔 Thông báo
        </h1>

        <div className="flex flex-wrap items-center gap-3">
          {/* filter read */}
          <select
            value={filter}
            onChange={e =>
              setFilter(e.target.value as "ALL" | "UNREAD")
            }
            className="border border-gray-300 rounded-md px-3 py-1.5 text-sm"
          >
            <option value="ALL">Tất cả</option>
            <option value="UNREAD">Chưa đọc</option>
          </select>

          {/* filter date */}
          <input
            type="date"
            value={fromDate}
            onChange={e => setFromDate(e.target.value)}
            className="border border-gray-300 rounded-md px-2 py-1 text-sm"
          />

          <span className="text-gray-400 text-sm">→</span>

          <input
            type="date"
            value={toDate}
            onChange={e => setToDate(e.target.value)}
            className="border border-gray-300 rounded-md px-2 py-1 text-sm"
          />

          {(fromDate || toDate) && (
            <button
              onClick={() => {
                setFromDate("");
                setToDate("");
              }}
              className="text-xs text-gray-400 hover:underline"
            >
              Xóa lọc
            </button>
          )}

          {data.length > 0 && (
            <button
              onClick={handleReadAll}
              className="text-sm text-blue-600 hover:underline"
            >
              Đánh dấu tất cả đã đọc
            </button>
          )}
        </div>
      </div>

      {/* ===== CONTENT ===== */}
      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        {loading && (
          <div className="py-12 text-center text-gray-500">
            Đang tải thông báo...
          </div>
        )}

        {!loading && filteredData.length === 0 && (
          <div className="py-16 text-center">
            <div className="text-4xl mb-3">🔕</div>
            <div className="text-gray-600 font-medium">
              Không có thông báo
            </div>
            <div className="text-sm text-gray-400 mt-1">
              Không có dữ liệu phù hợp bộ lọc
            </div>
          </div>
        )}

        {!loading &&
          pageData.map(n => (
            <div
              key={n.id}
              onClick={() => handleClick(n)}
              className={`
                px-5 py-4
                border-b last:border-b-0
                cursor-pointer transition
                hover:bg-gray-100
                ${!n.isRead
                  ? "bg-sky-50 border-l-4 border-sky-400"
                  : "bg-white"
                }
              `}
            >
              <div className="flex items-start gap-3">
                {/* ICON */}
                <div className="mt-1 text-lg"></div>

                {/* CONTENT */}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <div className="font-semibold text-gray-900">
                      {n.title}
                    </div>

                    {!n.isRead && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-100 text-sky-600">
                        Mới
                      </span>
                    )}
                  </div>

                  <div className="text-gray-700 mt-1">
                    {n.content}
                  </div>

                  <div className="text-xs text-gray-400 mt-1">
                    {new Date(n.createdAt).toLocaleString("vi-VN")}
                  </div>
                </div>
              </div>
            </div>
          ))}

        {/* ===== PAGINATION ===== */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-1 py-4 bg-gray-50 border-t">
            <button
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className="px-3 py-1 text-sm rounded border disabled:opacity-40 hover:bg-gray-200"
            >
              ‹
            </button>

            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`
                  px-3 py-1 text-sm rounded border
                  ${page === i + 1
                    ? "bg-blue-600 text-white border-blue-600"
                    : "hover:bg-gray-200"
                  }
                `}
              >
                {i + 1}
              </button>
            ))}

            <button
              disabled={page === totalPages}
              onClick={() => setPage(p => p + 1)}
              className="px-3 py-1 text-sm rounded border disabled:opacity-40 hover:bg-gray-200"
            >
              ›
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
