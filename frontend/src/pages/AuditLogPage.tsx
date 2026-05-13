import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Clock, ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { getMyAuditLogs } from "../api/auditLog";

type AuditLog = {
  id: number;
  action: string;
  description: string;
  createdAt: string;
};

const PAGE_SIZE = 5;

export default function AuditLogPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const navigate = useNavigate();

  useEffect(() => {
    getMyAuditLogs()
      .then(setLogs)
      .finally(() => setLoading(false));
  }, []);

  const totalPages = Math.ceil(logs.length / PAGE_SIZE);

  const pagedLogs = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return logs.slice(start, start + PAGE_SIZE);
  }, [logs, page]);

  return (
    <div className="min-h-screen bg-[#0b1422] p-6">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* ===== HEADER ===== */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/profile")}
            className="
              p-2 rounded-lg
              text-gray-300 hover:text-white
              hover:bg-gray-700/60
            "
          >
            <ArrowLeft />
          </button>

          <h1 className="text-xl font-semibold flex items-center gap-2 text-white">
            <Shield className="text-sky-400" />
            Nhật ký tài khoản
          </h1>
        </div>

        {/* ===== TABLE ===== */}
        <div
          className="
            bg-gray-900/80 border border-white/10
            rounded-xl overflow-hidden
          "
        >
          {loading ? (
            <div className="p-6 text-gray-400">
              Đang tải nhật ký...
            </div>
          ) : (
            <>
              <table className="w-full text-sm">
                <thead className="bg-gray-800/80 text-gray-300">
                  <tr>
                    <th className="px-4 py-3 text-left">Nội dung</th>
                    <th className="px-4 py-3 text-left">Thời gian</th>
                  </tr>
                </thead>

                <tbody>
                  {pagedLogs.length === 0 && (
                    <tr>
                      <td
                        colSpan={2}
                        className="px-4 py-6 text-center text-gray-400"
                      >
                        Chưa có nhật ký nào
                      </td>
                    </tr>
                  )}

                  {pagedLogs.map((log) => (
                    <tr
                      key={log.id}
                      onClick={() =>
                        navigate(`/profile/audit-logs/${log.id}`)
                      }
                      className="
                        cursor-pointer
                        border-t border-white/5
                        hover:bg-slate-800/60
                        transition
                      "
                    >
                      <td className="px-4 py-3 text-white">
                        {log.description}
                      </td>

                      <td className="px-4 py-3 text-gray-400 text-xs flex items-center gap-1">
                        <Clock size={12} />
                        {new Date(log.createdAt).toLocaleString("vi-VN")}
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
                        disabled:opacity-40 disabled:cursor-not-allowed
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
                        disabled:opacity-40 disabled:cursor-not-allowed
                      "
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
