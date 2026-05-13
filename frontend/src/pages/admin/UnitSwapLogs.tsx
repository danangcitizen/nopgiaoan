import { useEffect, useMemo, useState } from "react";
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  ArrowLeft,
} from "lucide-react";
import unitApi from "../../api/unitApi";
import { useNavigate } from "react-router-dom";

const PAGE_SIZE = 6;
export default function UnitSwapLogs() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  // ===== DATE RANGE FILTER =====
  const [fromDate, setFromDate] = useState(""); // YYYY-MM-DD
  const [toDate, setToDate] = useState("");   // YYYY-MM-DD

  const navigate = useNavigate();

  /* ================= FETCH LOGS ================= */
  useEffect(() => {
    unitApi
      .getSwapLogs()
      .then((res) => setLogs(res || []))
      .finally(() => setLoading(false));
  }, []);

  /* ================= FILTER: FROM → TO ================= */
  const filteredLogs = useMemo(() => {
    if (!fromDate && !toDate) return logs;

    return logs.filter((log) => {
      const logDate = new Date(log.createdAt)
        .toISOString()
        .slice(0, 10); // YYYY-MM-DD

      if (fromDate && logDate < fromDate) return false;
      if (toDate && logDate > toDate) return false;

      return true;
    });
  }, [logs, fromDate, toDate]);

  /* ================= RESET PAGE WHEN FILTER CHANGES ================= */
  useEffect(() => {
    setPage(1);
  }, [fromDate, toDate]);

  /* ================= PAGINATION ================= */
  const totalPages = Math.ceil(filteredLogs.length / PAGE_SIZE);

  const pagedLogs = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredLogs.slice(start, start + PAGE_SIZE);
  }, [filteredLogs, page]);

  /* ================= LOADING ================= */
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b1422] flex items-center justify-center">
        <div className="text-gray-400">
          Đang tải nhật ký hoán đổi…
        </div>
      </div>
    );
  }

  /* ================= RENDER ================= */
  return (
    <div className="min-h-screen bg-[#0b1422] p-6">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* ===== HEADER ===== */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate("/units")}
            className="text-white hover:text-sky-400"
          >
            <ArrowLeft />
          </button>
          <Shuffle className="text-sky-400" />
          <h1 className="text-xl font-bold text-white">
            Nhật ký hoán đổi đơn vị
          </h1>
        </div>

        {/* ===== DATE RANGE FILTER ===== */}
        <div
          className="
            bg-gray-900/60 p-4 rounded-xl
            border border-white/10
            flex flex-wrap items-center gap-4
          "
        >
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">Từ ngày</span>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="px-3 py-2 rounded bg-gray-800 text-white text-sm outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">Đến ngày</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="px-3 py-2 rounded bg-gray-800 text-white text-sm outline-none"
            />
          </div>

          {(fromDate || toDate) && (
            <button
              onClick={() => {
                setFromDate("");
                setToDate("");
              }}
              className="text-xs text-sky-400 hover:underline"
            >
              Bỏ lọc
            </button>
          )}
        </div>

        {/* ===== TABLE ===== */}
        <div
          className="
            bg-gray-900/80 backdrop-blur
            border border-white/10
            rounded-xl overflow-hidden
          "
        >
          <table className="w-full text-sm">
            <thead className="bg-gray-800/80 text-gray-300">
              <tr>
                <th className="px-4 py-3 text-left">Thời gian</th>
                <th className="px-4 py-3 text-left">Admin</th>
                <th className="px-4 py-3 text-left">Nội dung</th>
                <th className="px-4 py-3 text-left">IP</th>
              </tr>
            </thead>

            <tbody>
              {pagedLogs.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-6 text-center text-gray-400"
                  >
                    Không có nhật ký trong khoảng đã chọn
                  </td>
                </tr>
              )}

              {pagedLogs.map((log) => (
                <tr
                  key={log.id}
                  className="
                    border-t border-white/5
                    hover:bg-slate-800/60
                    transition
                  "
                >
                  {/* TIME */}
                  <td className="px-4 py-3 text-gray-400 text-xs flex items-center gap-1">
                    <Clock size={12} />
                    {new Date(log.createdAt).toLocaleString("vi-VN")}
                  </td>

                  {/* ADMIN */}
                  <td className="px-4 py-3 text-sky-300 font-medium">
                    Admin
                  </td>

                  {/* DESC */}
                  <td className="px-4 py-3 text-white">
                    {log.description}
                  </td>

                  {/* IP */}
                  <td className="px-4 py-3 text-gray-400">
                    {log.ipAddress || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* ===== PAGINATION ===== */}
          {totalPages > 1 && (
            <div
              className="
                flex items-center justify-between
                px-4 py-3 border-t border-white/10
                bg-gray-900/60
              "
            >
              <span className="text-xs text-gray-400">
                Trang {page} / {totalPages}
              </span>

              <div className="flex gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="
                    px-3 py-1 rounded-md
                    bg-gray-700/50 text-gray-300
                    hover:bg-gray-700
                    disabled:opacity-40
                  "
                >
                  <ChevronLeft size={14} />
                </button>

                <button
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="
                    px-3 py-1 rounded-md
                    bg-gray-700/50 text-gray-300
                    hover:bg-gray-700
                    disabled:opacity-40
                  "
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
