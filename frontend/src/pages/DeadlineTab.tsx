import React, { useEffect, useMemo, useState } from "react";
import { Clock, Eye, EyeOff } from "lucide-react";
import lessonApi from "../api/lessonApi";
import { Deadline, ILessonPlan } from "../types/interfaces";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const PAGE_SIZE = 20;

// Cấp giao hạn dùng để sort — định nghĩa rõ kiểu để tránh lỗi TS index signature
const ASSIGN_RANK: Record<string, number> = {
  LU_DOAN: 1,
  TIEU_DOAN: 2,
  DAI_DOI: 3,
  LU_DOAN_C_UY: 4,
  TIEU_DOAN_CTV: 5,
  DAI_DOI_CTV: 6,
};

export default function DeadlineTab({ deadlines, units, user }: any) {
  // ⚠️ TẤT CẢ hook phải khai báo trước mọi return có điều kiện,
  // nếu không React sẽ lỗi "Rendered fewer hooks than expected" khi user đổi từ null -> có giá trị.
  const [filterWeek, setFilterWeek] = useState<string>("");
  const [filterMonth, setFilterMonth] = useState<string>("");
  const [filterKeyword, setFilterKeyword] = useState<string>("");
  // 👉 Mặc định FALSE: chỉ hiển thị các hạn CÒN HẠN. Bấm nút sẽ đổi thành TRUE để hiện cả hạn đã qua.
  const [showExpired, setShowExpired] = useState<boolean>(false);
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [deadline, setDeadline] = useState<Deadline[]>([]);
  const [page, setPage] = useState(1);

  const navigate = useNavigate();

  useEffect(() => {
    setDeadline(deadlines || []);
  }, [deadlines]);

  // Khi đổi bất kỳ bộ lọc nào -> quay về trang 1
  useEffect(() => {
    setPage(1);
  }, [filterWeek, filterMonth, filterKeyword, showExpired, fromDate, toDate]);

  // Một hạn được coi là "đã qua" nếu ngày giờ hạn nhỏ hơn hiện tại VÀ chưa ký xong
  const isExpired = (d: any, now: Date) => {
    if (!d?.dueDate) return false;
    if (d.status === "DA_KY") return false;
    return new Date(d.dueDate).getTime() < now.getTime();
  };

  // Đếm số hạn đã quá để hiện cạnh nút bấm, cho người dùng biết đang ẩn bao nhiêu mục
  // (tính độc lập với các filter tuần/tháng/từ khoá khác, chỉ dựa trên hạn ngày)
  const expiredCount = useMemo(() => {
    const now = new Date();
    return deadline.filter((d) => isExpired(d, now)).length;
  }, [deadline]);

  // ======================
  // 🔥 Áp dụng bộ lọc + sort
  // ======================
  const filtered = useMemo(() => {
    const now = new Date();
    const keyword = filterKeyword.trim().toLowerCase();

    let result = deadline.filter((d: any) => {
      if (filterWeek && String(d.week) !== filterWeek) return false;
      if (filterMonth && String(d.month) !== filterMonth) return false;

      if (fromDate && new Date(d.dueDate) < new Date(fromDate)) return false;
      if (toDate && new Date(d.dueDate) > new Date(toDate + "T23:59:59")) return false;

      // 👉 Mặc định (showExpired = false): loại các hạn đã qua khỏi danh sách.
      // Bấm nút "Xem hạn đã qua" (showExpired = true) thì bỏ điều kiện này, hiện luôn cả hạn cũ.
      if (!showExpired && isExpired(d, now)) return false;

      if (keyword) {
        const haystack = `${d.unit?.name ?? ""} ${d.title ?? ""} ${d.assignedUnitName ?? ""}`.toLowerCase();
        if (!haystack.includes(keyword)) return false;
      }

      return true;
    });

    // Sort theo cấp giao hạn, sau đó theo tên đơn vị giao hạn
    result = [...result].sort((a: any, b: any) => {
      const rankA = ASSIGN_RANK[a.assignedUnitType] ?? 99;
      const rankB = ASSIGN_RANK[b.assignedUnitType] ?? 99;
      if (rankA !== rankB) return rankA - rankB;
      return (a.assignedUnitName ?? "").localeCompare(b.assignedUnitName ?? "");
    });
    return result;
  }, [deadline, filterWeek, filterMonth, filterKeyword, showExpired, fromDate, toDate]);

  // ======================
  // 🔥 Tổng hợp số liệu cho badge header (tính trên TOÀN BỘ kết quả đã lọc, không chỉ trang hiện tại)
  // ======================
  const totalNeedSubmit = filtered.reduce((sum, item: any) => sum + (item.requiredCount || 0), 0);
  const totalSubmitted = filtered.reduce((sum, item: any) => sum + (item.submitted || 0), 0);
  const completedCount = filtered.filter((item: any) => item.status === "DA_KY").length;

  // ======================
  // 🔥 Phân trang
  // ======================
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pagedItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const renderStatus = (status: string) => {
    if (status === "DA_KY") {
      return <span className="px-2 py-1 text-xs rounded bg-green-600/20 text-green-400 font-semibold">✔ ĐÃ KÝ</span>;
    }
    return <span className="px-2 py-1 text-xs rounded bg-yellow-600/20 text-yellow-300 font-semibold">⏳ CHƯA KÝ</span>;
  };

  const formatDueDate = (date?: string | Date | null) => {
    if (!date) return "--";
    return new Date(date).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  // ✅ Sửa: nhận trực tiếp d.dueDate (trước đây gọi sai bằng d.deadline?.dueDate -> luôn undefined)
  const getDueDateClass = (dueDate?: string | Date | null) => {
    if (!dueDate) return "text-gray-300";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);

    const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return "text-red-500 font-semibold"; // Hết hạn
    if (diffDays <= 3) return "text-red-300 font-medium"; // Còn <= 3 ngày
    return "text-gray-300";
  };

  function getAssignedLabel(assignedBy: string | undefined) {
    switch (assignedBy) {
      case "LU_DOAN":
        return "Lữ đoàn";
      case "TIEU_DOAN":
        return "Tiểu đoàn";
      case "DAI_DOI":
        return "Đại đội";
      case "LU_DOAN_C_UY":
        return "Chính ủy Lữ đoàn";
      case "TIEU_DOAN_CTV":
        return "Tiểu đoàn";
      default:
        return "Cấp trên";
    }
  }

  if (!user) return null;

  return (
    <div
      className="
    rounded-2xl
    border
    border-slate-200
    dark:border-slate-700

    bg-white
    dark:bg-slate-800/80

    shadow-sm
    dark:shadow-none

    p-4 md:p-6
  "
    >
      {/* ===== HEADER ===== */}
      <div
        className="
      flex
      flex-col
      md:flex-row
      md:items-center
      md:justify-between
      gap-4
      mb-6
    "
      >
        <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Danh sách hạn nộp</h2>

        <button
          onClick={() => setShowExpired((v) => !v)}
          className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm transition
      ${
        showExpired
          ? "border-pink-500 bg-pink-500/10 text-pink-600 dark:text-pink-300"
          : "border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600"
      }`}
        >
          {showExpired ? <EyeOff size={16} /> : <Eye size={16} />}
          {showExpired ? "Đang hiện hạn đã qua" : `Xem hạn đã qua${expiredCount > 0 ? ` (${expiredCount})` : ""}`}
        </button>
      </div>

      {/* ===== FILTER BAR ===== */}
      <div
        className="
      grid
      grid-cols-1
      sm:grid-cols-2
      xl:grid-cols-5
      gap-3
      mb-6
    "
      >
        <select
          value={filterWeek}
          onChange={(e) => setFilterWeek(e.target.value)}
          className="
        w-full
        rounded-lg
        border
        border-slate-300
        dark:border-slate-600

        bg-white
        dark:bg-slate-700

        text-slate-700
        dark:text-slate-100

        px-3 py-2 text-sm
      "
        >
          <option value="">Tất cả tuần</option>
          {[1, 2, 3, 4].map((w) => (
            <option key={w} value={w}>
              Tuần {w}
            </option>
          ))}
        </select>

        <select
          value={filterMonth}
          onChange={(e) => setFilterMonth(e.target.value)}
          className="
        w-full
        rounded-lg
        border
        border-slate-300
        dark:border-slate-600

        bg-white
        dark:bg-slate-700

        text-slate-700
        dark:text-slate-100

        px-3 py-2 text-sm
      "
        >
          <option value="">Tất cả tháng</option>
          {[...Array(12)].map((_, i) => (
            <option key={i + 1} value={i + 1}>
              Tháng {i + 1}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Tìm đơn vị / tiêu đề..."
          value={filterKeyword}
          onChange={(e) => setFilterKeyword(e.target.value)}
          className="
        w-full
        rounded-lg
        border
        border-slate-300
        dark:border-slate-600

        bg-white
        dark:bg-slate-700

        text-slate-700
        dark:text-slate-100

        placeholder:text-slate-400

        px-3 py-2 text-sm
      "
        />

        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="
        w-full
        rounded-lg
        border
        border-slate-300
        dark:border-slate-600

        bg-white
        dark:bg-slate-700

        text-slate-700
        dark:text-slate-100

        px-3 py-2 text-sm
      "
        />

        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="
        w-full
        rounded-lg
        border
        border-slate-300
        dark:border-slate-600

        bg-white
        dark:bg-slate-700

        text-slate-700
        dark:text-slate-100

        px-3 py-2 text-sm
      "
        />
      </div>

      {loading && <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">Đang tải dữ liệu...</p>}

      {/* ===== TABLE ===== */}
      <div
        className="
      overflow-x-auto
      rounded-xl
      border
      border-slate-200
      dark:border-slate-700
    "
      >
        <div className="max-h-[600px] overflow-y-auto">
          <table className="min-w-[900px] w-full text-sm">
            <thead
              className="
            sticky top-0 z-10

            bg-slate-100
            dark:bg-slate-900

            text-slate-700
            dark:text-slate-200
          "
            >
              <tr>
                <th className="p-3 text-left">STT</th>
                <th className="p-3 text-left">Cấp giao</th>
                <th className="p-3 text-left">Kế hoạch</th>
                <th className="p-3 text-left">Hạn nộp</th>

                <th className="p-3 text-left">
                  Yêu cầu nộp
                  <span className="ml-2 inline-flex rounded-full bg-green-600 px-2 py-0.5 text-xs font-bold text-white">{totalNeedSubmit}</span>
                </th>

                <th className="p-3 text-left">
                  Trạng thái
                  <span className="ml-2 inline-flex rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-white">
                    {completedCount}/{filtered.length}
                  </span>
                </th>
              </tr>
            </thead>

            <tbody>
              {pagedItems.map((d: any, indexInPage: number) => {
                const globalIndex = (page - 1) * PAGE_SIZE + indexInPage;

                const prev = globalIndex > 0 ? filtered[globalIndex - 1] : null;

                const showGroup = !prev || prev.unit.name !== d.assignedUnitName;

                return (
                  <React.Fragment key={d.id}>
                    {showGroup && (
                      <tr className="bg-sky-50 dark:bg-slate-900">
                        <td
                          colSpan={6}
                          className="
                        p-3
                        font-semibold
                        text-sky-700
                        dark:text-sky-300
                      "
                        >
                          {d.assignedUnitName}
                        </td>
                      </tr>
                    )}

                    <tr
                      className="
                    border-b
                    border-slate-200
                    dark:border-slate-700

                    hover:bg-slate-50
                    dark:hover:bg-slate-700/30
                  "
                      onClick={() => navigate("/upload?tab=upload")}
                    >
                      <td className="p-3 text-slate-700 dark:text-slate-200">{globalIndex + 1}</td>

                      <td className="p-3 text-slate-700 dark:text-slate-200">{getAssignedLabel(d.assignedBy)}</td>

                      <td className="p-3 text-slate-700 dark:text-slate-300">
                        Tuần {d.week} / Tháng {d.month}
                        {d.title && <div className="mt-1 text-xs italic text-indigo-500 dark:text-indigo-300">{d.title}</div>}
                      </td>

                      <td className={`p-3 ${getDueDateClass(d.dueDate)}`}>{formatDueDate(d.dueDate)}</td>

                      <td className="p-3 text-center text-slate-700 dark:text-slate-300">{d.requiredCount}</td>

                      <td className="p-3">{renderStatus(d.status)}</td>
                    </tr>
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ===== EMPTY ===== */}
      {filtered.length === 0 && !loading && <div className="py-10 text-center text-slate-500 dark:text-slate-400">{showExpired ? "Không có hạn nộp nào." : "Không có hạn nộp nào còn hiệu lực."}</div>}

      {/* ===== PAGINATION ===== */}
      {filtered.length > PAGE_SIZE && (
        <div
          className="
        mt-6

        flex
        flex-col
        md:flex-row

        items-center
        justify-between

        gap-4

        text-sm
      "
        >
          <span className="text-slate-600 dark:text-slate-300">
            Trang {page}/{totalPages} — {filtered.length} kết quả
          </span>

          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="
            rounded-lg
            border

            border-slate-300
            dark:border-slate-600

            bg-white
            dark:bg-slate-700

            px-4 py-2

            text-slate-700
            dark:text-slate-200

            hover:bg-slate-100
            dark:hover:bg-slate-600

            disabled:opacity-40
          "
            >
              ← Trước
            </button>

            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="
            rounded-lg
            border

            border-slate-300
            dark:border-slate-600

            bg-white
            dark:bg-slate-700

            px-4 py-2

            text-slate-700
            dark:text-slate-200

            hover:bg-slate-100
            dark:hover:bg-slate-600

            disabled:opacity-40
          "
            >
              Sau →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
