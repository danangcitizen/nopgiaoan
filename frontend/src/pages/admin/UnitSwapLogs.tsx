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

const PAGE_SIZE = 10;
export default function UnitSwapLogs() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  // ===== DATE RANGE FILTER =====
  const [fromDate, setFromDate] = useState(""); // YYYY-MM-DD
  const [toDate, setToDate] = useState(""); // YYYY-MM-DD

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
      const logDate = new Date(log.createdAt).toISOString().slice(0, 10); // YYYY-MM-DD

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
        <div className="text-gray-400">Đang tải nhật ký hoán đổi…</div>
      </div>
    );
  }

  /* ================= RENDER ================= */
  return (
    <div
      className="
    min-h-screen

    bg-slate-50
    dark:bg-slate-950

    px-4
    sm:px-6
    lg:px-8

    py-6
    transition-colors
  "
    >
      <div className="mx-auto max-w-7xl space-y-6">
        {/* ================= HEADER ================= */}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/units")}
              className="
            flex
            h-10
            w-10
            items-center
            justify-center

            rounded-xl

            border
            border-slate-300
            dark:border-slate-700

            bg-white
            dark:bg-slate-900

            text-slate-600
            dark:text-slate-300

            hover:bg-slate-100
            dark:hover:bg-slate-800

            transition
          "
            >
              <ArrowLeft size={18} />
            </button>

            <div>
              <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-800 dark:text-white">
                <Shuffle className="text-sky-500" size={22} />
                Nhật ký hoán đổi đơn vị
              </h1>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Theo dõi lịch sử thay đổi vị trí đơn vị.
              </p>
            </div>
          </div>
        </div>

        {/* ================= FILTER ================= */}

        <div
          className="
        rounded-2xl

        border
        border-slate-200
        dark:border-slate-800

        bg-white
        dark:bg-slate-900

        p-4
        lg:p-5

        shadow-sm
      "
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">
                Từ ngày
              </label>

              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="
              w-full

              rounded-xl

              border
              border-slate-300
              dark:border-slate-700

              bg-white
              dark:bg-slate-800

              px-4
              py-2.5

              text-slate-700
              dark:text-white

              outline-none

              focus:border-sky-500
              focus:ring-4
              focus:ring-sky-500/20
            "
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">
                Đến ngày
              </label>

              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="
              w-full

              rounded-xl

              border
              border-slate-300
              dark:border-slate-700

              bg-white
              dark:bg-slate-800

              px-4
              py-2.5

              text-slate-700
              dark:text-white

              outline-none

              focus:border-sky-500
              focus:ring-4
              focus:ring-sky-500/20
            "
              />
            </div>

            <div className="flex items-end">
              {(fromDate || toDate) && (
                <button
                  onClick={() => {
                    setFromDate("");
                    setToDate("");
                  }}
                  className="
                w-full

                rounded-xl

                border
                border-slate-300
                dark:border-slate-700

                bg-slate-100
                dark:bg-slate-800

                py-2.5

                text-sm
                font-medium

                text-sky-600
                dark:text-sky-400

                hover:bg-slate-200
                dark:hover:bg-slate-700

                transition
              "
                >
                  Bỏ bộ lọc
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ================= TABLE ================= */}

        <div
          className="
        overflow-hidden

        rounded-2xl

        border
        border-slate-200
        dark:border-slate-800

        bg-white
        dark:bg-slate-900

        shadow-sm
      "
        >
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead
                className="
              bg-slate-100
              dark:bg-slate-800

              text-slate-700
              dark:text-slate-300
            "
              >
                <tr>
                  <th className="px-5 py-3 text-left whitespace-nowrap">
                    Thời gian
                  </th>

                  <th className="px-5 py-3 text-left whitespace-nowrap">
                    Admin
                  </th>

                  <th className="px-5 py-3 text-left">Nội dung</th>

                  <th className="px-5 py-3 text-left whitespace-nowrap">IP</th>
                </tr>
              </thead>

              <tbody>
                {pagedLogs.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="
                    py-12

                    text-center

                    text-slate-500
                    dark:text-slate-400
                  "
                    >
                      Không có nhật ký trong khoảng thời gian đã chọn.
                    </td>
                  </tr>
                )}

                {pagedLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="
                  border-t
                  border-slate-200
                  dark:border-slate-800

                  hover:bg-slate-50
                  dark:hover:bg-slate-800/60

                  transition
                "
                  >
                    <td className="px-5 py-4 whitespace-nowrap text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-2">
                        <Clock size={14} />
                        {new Date(log.createdAt).toLocaleString("vi-VN")}
                      </div>
                    </td>

                    <td className="px-5 py-4 font-medium text-sky-600 dark:text-sky-400">
                      Admin
                    </td>

                    <td className="px-5 py-4 text-slate-700 dark:text-slate-200">
                      {log.description}
                    </td>

                    <td className="px-5 py-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {log.ipAddress || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ================= PAGINATION ================= */}

          {totalPages > 1 && (
            <div
              className="
            flex

            flex-col
            gap-3

            sm:flex-row
            sm:items-center
            sm:justify-between

            border-t
            border-slate-200
            dark:border-slate-800

            bg-slate-50
            dark:bg-slate-900

            px-5
            py-4
          "
            >
              <span className="text-sm text-slate-500 dark:text-slate-400">
                Trang {page} / {totalPages}
              </span>

              <div className="flex gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="
                rounded-xl

                border
                border-slate-300
                dark:border-slate-700

                bg-white
                dark:bg-slate-800

                p-2

                hover:bg-slate-100
                dark:hover:bg-slate-700

                disabled:opacity-40

                transition
              "
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="
                rounded-xl

                border
                border-slate-300
                dark:border-slate-700

                bg-white
                dark:bg-slate-800

                p-2

                hover:bg-slate-100
                dark:hover:bg-slate-700

                disabled:opacity-40

                transition
              "
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
