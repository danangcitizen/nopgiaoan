import React, { useEffect, useMemo, useState } from "react";
import lessonApi from "../api/lessonApi";
import { downloadGroupZip } from "../utils/downloadZip";

const PAGE_SIZE = 20;

const RecentLessons: React.FC = () => {
  const [list, setList] = useState<any[]>([]);
  const [keyword, setKeyword] = useState("");
  const [week, setWeek] = useState("");
  const [month, setMonth] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);


  // =========================
  // 📡 Fetch dữ liệu
  // =========================
  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await lessonApi.searchGroups(
        {
          week: week ? Number(week) : undefined,
          month: month ? Number(month) : undefined,
          status: status || undefined,
          keyword: keyword || undefined,
        }
      );

      setList(Array.isArray(res) ? res : []);
      setPage(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);
  const getAssignedLabel = (
    assignedByUnitName?: string | null,
    assignedByUnitType?: string | null
  ) => {
    if (assignedByUnitName) {
      return assignedByUnitName;
    }

    switch (assignedByUnitType) {
      case "LU_DOAN":
        return "Lữ đoàn";
      case "TIEU_DOAN":
        return "Tiểu đoàn";
      case "DAI_DOI":
        return "Đại đội";
      default:
        return "—";
    }
  };

  // =========================
  // 📄 Pagination
  // =========================
  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));

  const visibleList = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return list.slice(start, start + PAGE_SIZE);
  }, [list, page]);

  // =========================
  // 🖼 UI
  // =========================
  return (
    <div className="p-6 space-y-6 bg-gray-900 min-h-screen text-gray-100">
      <h1 className="text-xl font-bold">Tất cả giáo án đã nộp</h1>

      {/* =========================
          FILTER
      ========================= */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 bg-gray-800 p-4 rounded-xl border border-gray-700">
        <input
          placeholder="Tìm theo tiêu đề / đơn vị..."
          className="bg-gray-700 border border-gray-600 text-gray-200
                     rounded-lg px-3 py-2 placeholder-gray-400
                     focus:ring-2 focus:ring-sky-500 outline-none"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />

        <select
          className="bg-gray-700 border border-gray-600 text-gray-200
                     rounded-lg px-3 py-2 focus:ring-2 focus:ring-sky-500"
          value={week}
          onChange={(e) => setWeek(e.target.value)}
        >
          <option value="">Tuần</option>
          {[1, 2, 3, 4].map((w) => (
            <option key={w} value={w}>
              Tuần {w}
            </option>
          ))}
        </select>

        <select
          className="bg-gray-700 border border-gray-600 text-gray-200
                     rounded-lg px-3 py-2 focus:ring-2 focus:ring-sky-500"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        >
          <option value="">Tháng</option>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
            <option key={m} value={m}>
              Tháng {m}
            </option>
          ))}
        </select>

        <select
          className="bg-gray-700 border border-gray-600 text-gray-200
                     rounded-lg px-3 py-2 focus:ring-2 focus:ring-sky-500"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">Trạng thái</option>
          <option value="DA_KY">Đã ký</option>
          <option value="CHUA_KY">Chưa ký</option>
        </select>

        <button
          onClick={fetchAll}
          className="bg-sky-600 hover:bg-sky-700 text-white rounded-lg px-4 py-2 transition"
        >
          Lọc
        </button>
      </div>

      {/* =========================
          TABLE
      ========================= */}
      <div className="bg-gray-800 rounded-xl p-4 border border-gray-700 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-700 bg-gray-700/50">
              <th className="text-left p-2">Đơn vị</th>
              <th className="text-left p-2">Tuần / Tháng</th>
              <th className="text-left p-2">Tên giáo án</th>
              <th className="text-left p-2">Trạng thái</th>
              <th className="text-left p-2">Thời gian nộp</th>
              <th className="text-left p-2">ZIP</th>
            </tr>
          </thead>

          <tbody>
            {visibleList.length === 0 && !loading && (
              <tr>
                <td colSpan={6} className="text-center text-gray-400 py-6">
                  Không có dữ liệu
                </td>
              </tr>
            )}

            {visibleList.map((g: any) => (
              <tr
                key={g.groupId}
                className="border-b border-gray-700 hover:bg-gray-700/40"
              >
                <td className="p-2 font-medium">{g.unitName}</td>
                {/* <td className="px-3 py-2 text-sky-300 font-medium">
                            {getAssignedLabel(
                              g.assignedByUnitName,
                              g.assignedByUnitType
                            )}
                          </td> */}
                <td className="p-2">
                  Tuần {g.week} / Tháng {g.month}
                </td>

                <td className="p-2">📦 {g.title}</td>

                <td className="p-2">
                  {g.status === "DA_KY" ? (
                    <span className="px-2 py-1 bg-green-800 text-green-200 rounded text-xs">
                      ✔ ĐÃ KÝ
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-red-800 text-red-200 rounded text-xs">
                      ✖ CHƯA KÝ
                    </span>
                  )}
                </td>

                <td className="p-2 text-gray-300">
                  {new Date(g.submittedAt).toLocaleString("vi-VN")}
                </td>

                <td className="p-2">
                  <button
                    onClick={() => downloadGroupZip(g)}
                    className="inline-flex items-center gap-1
                      px-3 py-1 rounded-lg
                      bg-sky-600/20 text-sky-300
                      hover:bg-sky-600 hover:text-white transition"
                  >
                    ⬇ ZIP
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* =========================
            PAGINATION
        ========================= */}
        <div className="flex items-center justify-center gap-3 mt-4">
          <button
            className="px-3 py-1 bg-gray-700 border border-gray-600
              text-gray-300 rounded-lg disabled:opacity-40"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            ← Trước
          </button>

          <span className="text-gray-300">
            Trang {page} / {totalPages}
          </span>

          <button
            className="px-3 py-1 bg-gray-700 border border-gray-600
              text-gray-300 rounded-lg disabled:opacity-40"
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Sau →
          </button>
        </div>

        {loading && (
          <p className="text-sm text-gray-400 mt-2 text-center">
            Đang tải dữ liệu…
          </p>
        )}
      </div>
    </div>
  );
};

export default RecentLessons;
