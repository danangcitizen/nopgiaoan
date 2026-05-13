import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Shield, ArrowLeft, Clock, User } from "lucide-react";
import { getMyAuditLogs } from "../api/auditLog";

export default function AuditLogDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [log, setLog] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    getMyAuditLogs()
      .then(setLog)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="p-6 text-gray-400">
        Đang tải nhật ký...
      </div>
    );
  }

  if (!log) {
    return (
      <div className="p-6 text-red-400">
        Không tìm thấy nhật ký.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b1422] p-6">
      <div className="max-w-2xl mx-auto space-y-6">

        {/* BACK */}
        <button
          onClick={() => navigate(-1)}
          className="text-sky-400 hover:underline flex items-center gap-1"
        >
          <ArrowLeft size={16} /> Quay lại
        </button>

        {/* CARD */}
        <div className="bg-gray-900/80 border border-white/10 rounded-xl p-6 space-y-4">

          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Shield size={20} /> Chi tiết nhật ký
          </h1>

          <div className="text-sm text-gray-300 space-y-2">
            <div>
              <span className="text-gray-400">Hành động:</span>{" "}
              <span className="font-medium text-white">
                {log.action}
              </span>
            </div>

            <div>
              <span className="text-gray-400">Mô tả:</span>
              <div className="mt-1 bg-slate-800 rounded-lg p-3 text-white">
                {log.description}
              </div>
            </div>

            <div className="flex items-center gap-2 text-gray-400">
              <Clock size={14} />
              {new Date(log.createdAt).toLocaleString("vi-VN")}
            </div>

            {log.ipAddress && (
              <div className="text-gray-400">
                IP: <span className="text-white">{log.ipAddress}</span>
              </div>
            )}

            {log.userAgent && (
              <div className="text-gray-400 break-all">
                Trình duyệt:{" "}
                <span className="text-white">{log.userAgent}</span>
              </div>
            )}
          </div>
        </div>
  selectedUnit,
  </div>
    </div>
  );
}
