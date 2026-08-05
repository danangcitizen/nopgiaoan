import React, { useEffect, useState } from "react";
import lessonApi from "../api/lessonApi";
import { useAuth } from "../context/AuthContext";
import { Lesson } from "../types/interfaces";

export default function TemplateTab() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  // ===== DATA =====
  const [templates, setTemplates] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);

  // ===== FILTER =====
  const [keyword, setKeyword] = useState("");
  const [month, setMonth] = useState<number | undefined>();
  const [year, setYear] = useState<number | undefined>();

  // ===== PAGINATION =====
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [totalPages, setTotalPages] = useState(1);

  // ===== UPLOAD (ADMIN) =====
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");

  // ===== LOAD DATA =====
  const loadTemplates = async () => {
    setLoading(true);
    try {
      const res = await lessonApi.getTemplates({
        keyword,
        month,
        year,
        page,
        limit,
      });

      setTemplates(res.data);
      setTotalPages(res.totalPages);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, [keyword, month, year, page, limit]);

  // ===== UPLOAD =====
  const handleUpload = async () => {
    if (!file || !title) {
      alert("Nhập tiêu đề và chọn file .zip");
      return;
    }

    if (!file.name.toLowerCase().endsWith(".zip")) {
      alert("Chỉ cho phép upload file .zip");
      return;
    }

    const fd = new FormData();
    fd.append("title", title);
    fd.append("month", String(new Date().getMonth() + 1));
    fd.append("year", String(new Date().getFullYear()));
    fd.append("file", file);

    await lessonApi.uploadTemplate(fd);
    alert("Upload thành công");

    setFile(null);
    setTitle("");
    setPage(1);
    loadTemplates();
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-gray-700 space-y-4 transition-colors">
      {/* <h2 className="text-xl text-slate-900 dark:text-white">📘 File mẫu giáo án</h2>

  <p className="text-sm text-slate-500 dark:text-gray-400">
    Giáo án mẫu dùng để <b>tham khảo</b>. File định dạng <b>.zip</b>
  </p> */}

      {/* ================= FILTER ================= */}
      <div className="flex flex-wrap gap-2">
        <input
          type="text"
          placeholder="Tìm theo tiêu đề..."
          value={keyword}
          onChange={(e) => {
            setKeyword(e.target.value);
            setPage(1);
          }}
          className="
        flex-1 min-w-[140px] sm:flex-initial sm:w-56
        px-3 py-2 rounded text-sm
        bg-slate-100 dark:bg-gray-700
        text-slate-800 dark:text-white
        placeholder-slate-400 dark:placeholder-gray-400
        border border-slate-200 dark:border-transparent
        focus:outline-none focus:ring-2 focus:ring-emerald-500
        transition-colors
      "
        />

        <select
          value={month ?? ""}
          onChange={(e) => {
            setMonth(e.target.value ? Number(e.target.value) : undefined);
            setPage(1);
          }}
          className="
        px-3 py-2 rounded text-sm cursor-pointer
        bg-slate-100 dark:bg-gray-700
        text-slate-800 dark:text-white
        border border-slate-200 dark:border-transparent
        focus:outline-none focus:ring-2 focus:ring-emerald-500
        transition-colors
      "
        >
          <option value="">Tất cả tháng</option>
          {[...Array(12)].map((_, i) => (
            <option key={i + 1} value={i + 1}>
              Tháng {i + 1}
            </option>
          ))}
        </select>

        <select
          value={year ?? ""}
          onChange={(e) => {
            setYear(e.target.value ? Number(e.target.value) : undefined);
            setPage(1);
          }}
          className="
        px-3 py-2 rounded text-sm cursor-pointer
        bg-slate-100 dark:bg-gray-700
        text-slate-800 dark:text-white
        border border-slate-200 dark:border-transparent
        focus:outline-none focus:ring-2 focus:ring-emerald-500
        transition-colors
      "
        >
          <option value="">Tất cả năm</option>
          {[2024, 2025, 2026].map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>

        <select
          value={limit}
          onChange={(e) => {
            setLimit(Number(e.target.value));
            setPage(1);
          }}
          className="
        px-3 py-2 rounded text-sm cursor-pointer
        bg-slate-100 dark:bg-gray-700
        text-slate-800 dark:text-white
        border border-slate-200 dark:border-transparent
        focus:outline-none focus:ring-2 focus:ring-emerald-500
        transition-colors
      "
        >
          <option value={5}>5 / trang</option>
          <option value={10}>10 / trang</option>
          <option value={20}>20 / trang</option>
        </select>
      </div>

      {/* ================= ADMIN UPLOAD ================= */}
      {isAdmin && (
        <div className="flex flex-wrap items-center gap-2 bg-slate-50 dark:bg-gray-900 p-3 sm:p-4 rounded-xl border border-slate-200 dark:border-transparent transition-colors">
          <input
            type="text"
            placeholder="Tiêu đề giáo án mẫu"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="
          flex-1 min-w-[160px]
          px-3 py-2 rounded text-sm
          bg-white dark:bg-gray-700
          text-slate-800 dark:text-white
          placeholder-slate-400 dark:placeholder-gray-400
          border border-slate-200 dark:border-transparent
          focus:outline-none focus:ring-2 focus:ring-emerald-500
          transition-colors
        "
          />

          <input
            type="file"
            accept=".zip"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="text-xs sm:text-sm text-slate-600 dark:text-white file:mr-2 file:px-3 file:py-1.5 file:rounded file:border-0 file:bg-slate-200 dark:file:bg-gray-700 file:text-slate-700 dark:file:text-white"
          />

          <button
            onClick={handleUpload}
            className="px-4 py-2 bg-blue-600 dark:bg-blue-700 hover:bg-blue-700 dark:hover:bg-blue-800 text-white rounded-xl text-sm transition-colors"
          >
            ⬆ Upload mẫu
          </button>
        </div>
      )}

      {/* ================= LIST ================= */}
      {loading ? (
        <div className="text-slate-500 dark:text-gray-400 text-sm">
          Đang tải danh sách...
        </div>
      ) : templates.length === 0 ? (
        <div className="text-slate-500 dark:text-gray-400 text-sm">
          Chưa có giáo án mẫu
        </div>
      ) : (
        <div className="space-y-2">
          {templates.map((t) => (
            <div
              key={t.id}
              className="
            flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3
            bg-slate-50 dark:bg-gray-900 p-3 sm:p-4 rounded-xl
            border border-slate-200 dark:border-transparent
            transition-colors
          "
            >
              <div className="min-w-0">
                <div className="text-slate-800 dark:text-white font-semibold truncate">
                  {t.title || "Giáo án mẫu"}
                </div>
                <div className="text-sm text-slate-500 dark:text-gray-400">
                  {t.week ? `Tuần ${t.week} - ` : ""}
                  Tháng {t.month} / {t.year}
                </div>
              </div>

              <button
                onClick={() => lessonApi.downloadGroupZip(t.id, t.fileName)}
                className="px-4 py-2 bg-emerald-600 dark:bg-green-700 hover:bg-emerald-700 dark:hover:bg-green-800 text-white rounded-xl text-sm shrink-0 transition-colors"
              >
                ⬇ Tải .zip
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ================= PAGINATION ================= */}
      <div className="flex justify-center items-center gap-3 pt-4">
        <button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
          className="
        px-3 py-1 rounded text-sm
        bg-slate-200 dark:bg-gray-700
        text-slate-800 dark:text-white
        hover:bg-slate-300 dark:hover:bg-gray-600
        disabled:opacity-50 disabled:cursor-not-allowed
        transition-colors
      "
        >
          ◀
        </button>

        <span className="text-sm text-slate-600 dark:text-gray-300">
          Trang {page} / {totalPages}
        </span>

        <button
          disabled={page === totalPages}
          onClick={() => setPage(page + 1)}
          className="
        px-3 py-1 rounded text-sm
        bg-slate-200 dark:bg-gray-700
        text-slate-800 dark:text-white
        hover:bg-slate-300 dark:hover:bg-gray-600
        disabled:opacity-50 disabled:cursor-not-allowed
        transition-colors
      "
        >
          ▶
        </button>
      </div>
    </div>
  );
}
