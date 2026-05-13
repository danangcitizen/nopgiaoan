import React, { useEffect, useState } from "react";
import lessonApi, { Lesson } from "../../api/lessonApi";
import { useAuth } from "../../context/AuthContext";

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
    <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700 space-y-4">
      <h2 className="text-xl text-white">📘 File mẫu giáo án</h2>

      <p className="text-sm text-gray-400">
        Giáo án mẫu dùng để <b>tham khảo</b>. File định dạng <b>.zip</b>
      </p>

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
          className="px-3 py-2 rounded bg-gray-700 text-white"
        />

        <select
          value={month ?? ""}
          onChange={(e) => {
            setMonth(e.target.value ? Number(e.target.value) : undefined);
            setPage(1);
          }}
          className="px-3 py-2 rounded bg-gray-700 text-white"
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
          className="px-3 py-2 rounded bg-gray-700 text-white"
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
          className="px-3 py-2 rounded bg-gray-700 text-white"
        >
          <option value={5}>5 / trang</option>
          <option value={10}>10 / trang</option>
          <option value={20}>20 / trang</option>
        </select>
      </div>

      {/* ================= ADMIN UPLOAD ================= */}
      {isAdmin && (
        <div className="flex flex-wrap gap-2 bg-gray-900 p-4 rounded-xl">
          <input
            type="text"
            placeholder="Tiêu đề giáo án mẫu"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-3 py-2 rounded bg-gray-700 text-white"
          />

          <input
            type="file"
            accept=".zip"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="text-white"
          />

          <button
            onClick={handleUpload}
            className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl"
          >
            ⬆ Upload mẫu
          </button>
        </div>
      )}

      {/* ================= LIST ================= */}
      {loading ? (
        <div className="text-gray-400">Đang tải danh sách...</div>
      ) : templates.length === 0 ? (
        <div className="text-gray-400">Chưa có giáo án mẫu</div>
      ) : (
        <div className="space-y-2">
          {templates.map((t) => (
            <div
              key={t.id}
              className="flex justify-between items-center bg-gray-900 p-4 rounded-xl"
            >
              <div>
                <div className="text-white font-semibold">
                  {t.title || "Giáo án mẫu"}
                </div>
                <div className="text-sm text-gray-400">
                  {t.week ? `Tuần ${t.week} - ` : ""}
                  Tháng {t.month} / {t.year}
                </div>
              </div>

              <button
                onClick={() => lessonApi.downloadLesson(t.id, t.fileName)}
                className="px-4 py-2 bg-green-700 hover:bg-green-800 text-white rounded-xl"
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
          className="px-3 py-1 bg-gray-700 text-white rounded disabled:opacity-50"
        >
          ◀
        </button>

        <span className="text-gray-300">
          Trang {page} / {totalPages}
        </span>

        <button
          disabled={page === totalPages}
          onClick={() => setPage(page + 1)}
          className="px-3 py-1 bg-gray-700 text-white rounded disabled:opacity-50"
        >
          ▶
        </button>
      </div>
    </div>
  );
}
