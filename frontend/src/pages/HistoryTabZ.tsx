import React, { useEffect, useState } from "react";
import lessonApi from "../api/lessonApi";
import { HistoryGroup } from "../types/interfaces";
import { Ban, RotateCcw, Undo2, XCircle } from "lucide-react";

const PAGE_SIZE = 8;
const DAY_24 = 24 * 60 * 60 * 1000;

interface HistoryTabProps {
  onRefreshDeadline: () => void;
}

const HistoryTab: React.FC<HistoryTabProps> = ({ onRefreshDeadline }) => {
  const [data, setData] = useState<HistoryGroup[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);

  /* ===== FILTER STATE ===== */
  const [filterType, setFilterType] = useState<
    "ALL" | "DAY" | "WEEK" | "MONTH" | "YEAR"
  >("ALL");

  const [filterDate, setFilterDate] = useState("");   // yyyy-mm-dd
  const [filterWeek, setFilterWeek] = useState("");   // yyyy-Wxx
  const [filterMonth, setFilterMonth] = useState(""); // yyyy-mm
  const [filterYear, setFilterYear] = useState(
    new Date().getFullYear().toString()
  );

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  /* ===== LOAD DATA ===== */
  const loadData = async (p = page) => {
    setLoading(true);
    try {
      const res = await lessonApi.getHistory(p, PAGE_SIZE);
      setData(res.data || []);
      setTotal(res.total || 0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(1);
  }, []);

  /* ===== DELETE RULE ===== */
  const canDelete = (submittedAt: string) =>
    Date.now() - new Date(submittedAt).getTime() <= DAY_24;

  /* ===== HELPERS ===== */
  const renderStatus = (status: string) => {
    if (status === "DA_KY") {
      return (
        <span className="px-2 py-1 text-xs rounded bg-green-600/20 text-green-400 font-semibold">
          ✔ ĐÃ KÝ
        </span>
      );
    }
    return (
      <span className="px-2 py-1 text-xs rounded bg-yellow-600/20 text-yellow-300 font-semibold">
        ⏳ CHƯA KÝ
      </span>
    );
  };

  const getAssignedLabel = (
    assignedByUnitName?: string | null,
    assignedByType?: string | null
  ) => {
    if (assignedByUnitName) {
      return assignedByUnitName;
    }

    switch (assignedByType) {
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


  /* ===== FILTER LOGIC ===== */
  const filteredData = data.filter(item => {
    const d = new Date(item.submittedAt);

    if (filterType === "DAY" && filterDate) {
      const t = new Date(filterDate);
      return (
        d.getFullYear() === t.getFullYear() &&
        d.getMonth() === t.getMonth() &&
        d.getDate() === t.getDate()
      );
    }

    if (filterType === "WEEK" && filterWeek) {
      const [y, w] = filterWeek.split("-W").map(Number);
      const firstDay = new Date(y, 0, 1);
      const start = new Date(firstDay.getTime() + (w - 1) * 7 * DAY_24);
      const end = new Date(start.getTime() + 6 * DAY_24);
      return d >= start && d <= end;
    }

    if (filterType === "MONTH" && filterMonth) {
      const [y, m] = filterMonth.split("-").map(Number);
      return d.getFullYear() === y && d.getMonth() + 1 === m;
    }

    if (filterType === "YEAR" && filterYear) {
      return d.getFullYear() === Number(filterYear);
    }

    return true;
  });

  // // /* ===== DOWNLOAD ZIP ===== */
  // const handleDownloadZip = async (ls: HistoryGroup) => {
  //   try {
  //     const res = await lessonApi.downloadGroup(ls.groupId);
  //     const blob = new Blob([res.data], { type: "application/zip" });
  //     const url = URL.createObjectURL(blob);

  //     const a = document.createElement("a");
  //     a.href = url;
  //     a.download = `${ls.title || "giao_an"}.zip`;
  //     a.click();
  //     URL.revokeObjectURL(url);
  //   } catch {
  //     alert("❌ Không tải được ZIP");
  //   }
  // };

  /* ===== DELETE ===== */
  const handleDelete = async (groupId: number) => {
    if (!confirm("Bạn chắc chắn muốn gỡ giáo án này?")) return;

    try {
      setDeleting(groupId);
      await lessonApi.removeGroup(groupId);
      loadData(page);
      onRefreshDeadline();
    } catch {
      alert("Không thể gỡ giáo án (đã quá hạn hoặc không có quyền)");
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* ===== HEADER ===== */}
      <div className="flex flex-wrap justify-between items-end gap-4">
        <h3 className="text-xl font-bold text-white">
          📜 Lịch sử nộp giáo án
        </h3>

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <select
            value={filterType}
            onChange={e => {
              setFilterType(e.target.value as any);
              setPage(1);
            }}
            className="bg-gray-800 border border-gray-600 rounded px-3 py-1 text-white"
          >
            <option value="ALL">Tất cả</option>
            <option value="DAY">Theo ngày</option>
            <option value="WEEK">Theo tuần</option>
            <option value="MONTH">Theo tháng</option>
            <option value="YEAR">Theo năm</option>
          </select>

          {filterType === "DAY" && (
            <input
              type="date"
              value={filterDate}
              onChange={e => setFilterDate(e.target.value)}
              className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-white"
            />
          )}

          {filterType === "WEEK" && (
            <input
              type="week"
              value={filterWeek}
              onChange={e => setFilterWeek(e.target.value)}
              className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-white"
            />
          )}

          {filterType === "MONTH" && (
            <input
              type="month"
              value={filterMonth}
              onChange={e => setFilterMonth(e.target.value)}
              className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-white"
            />
          )}

          {filterType === "YEAR" && (
            <input
              type="number"
              min={2020}
              max={2100}
              value={filterYear}
              onChange={e => setFilterYear(e.target.value)}
              className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-white w-24"
            />
          )}

          {filterType !== "ALL" && (
            <button
              onClick={() => {
                setFilterType("ALL");
                setFilterDate("");
                setFilterWeek("");
                setFilterMonth("");
                setFilterYear(new Date().getFullYear().toString());
                setPage(1);
              }}
              className="text-gray-400 hover:underline"
            >
              Xóa lọc
            </button>
          )}
        </div>
      </div>

      {/* ===== TABLE ===== */}
      <div className="overflow-x-auto bg-gray-800 border border-gray-700 rounded-xl">
        <table className="w-full text-sm text-left text-gray-200">
          <thead className="bg-gray-900 text-gray-400">
            <tr>
              <th className="px-4 py-3">STT</th>
              <th className="px-4 py-3">Tên giáo án</th>
              <th className="px-4 py-3">Tuần / Tháng</th>
              <th className="px-4 py-3">Thời gian nộp</th>
              <th className="px-4 py-3">Đơn vị giao</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-center">Thao tác</th>
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td colSpan={7} className="text-center py-10 text-gray-400">
                  Đang tải dữ liệu…
                </td>
              </tr>
            )}

            {!loading && filteredData.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-10 text-gray-400">
                  Không có dữ liệu phù hợp bộ lọc.
                </td>
              </tr>
            )}

            {!loading &&
              filteredData.map((item, idx) => (
                <tr
                  key={item.groupId}
                  className="border-t border-gray-700 hover:bg-gray-700/40"
                >
                  <td className="px-4 py-3">
                    {(page - 1) * PAGE_SIZE + idx + 1}
                  </td>

                  <td className="px-4 py-3 font-medium text-white">
                    📁 {item.title}
                  </td>

                  <td className="px-4 py-3">
                    Tuần {item.week} • Tháng {item.month}
                  </td>

                  <td className="px-4 py-3 text-gray-400">
                    {new Date(item.submittedAt).toLocaleString("vi-VN")}
                  </td>

                  <td className="px-4 py-3 text-sky-300 font-medium">
                    {getAssignedLabel(
                      item.assignedByUnitName,
                      item.assignedByUnitType
                    )}
                  </td>


                  <td className="px-4 py-3">
                    {renderStatus(item.status)}
                  </td>

                  <td className="px-4 py-3 text-center space-x-2">
                    <button
                      // onClick={() => handleDownloadZip(item)}
                      
                      className="px-2 py-1 rounded bg-sky-600/20 text-sky-300 hover:bg-sky-600 hover:text-white"
                      title="Tải tệp giáo án này"
                      >
                        📥
                    </button>

                    <button
                      disabled={
                        !canDelete(item.submittedAt) ||
                        deleting === item.groupId
                      }
                      onClick={() => handleDelete(item.groupId)}
                      className={`px-2 py-1 rounded ${canDelete(item.submittedAt)
                          ? "bg-red-600/20 text-red-300 hover:bg-red-600 hover:text-white"
                          : "bg-gray-700 text-gray-500 cursor-not-allowed"
                        }`}
                        title="Gỡ giáo án"
                    >
                      ↩️
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* ===== PAGINATION ===== */}
      <div className="flex justify-between items-center pt-4">
        <button
          onClick={() => page > 1 && (setPage(page - 1), loadData(page - 1))}
          disabled={page === 1}
          className="px-6 py-2 rounded bg-gray-700 text-white disabled:opacity-40"
        >
          ◀ Trước
        </button>

        <span className="text-gray-200 font-semibold">
          Trang {page} / {totalPages}
        </span>

        <button
          onClick={() =>
            page < totalPages && (setPage(page + 1), loadData(page + 1))
          }
          disabled={page === totalPages}
          className="px-6 py-2 rounded bg-gray-700 text-white disabled:opacity-40"
        >
          Sau ▶
        </button>
      </div>
    </div>
  );
};

export default HistoryTab;
