import { useState, type JSX } from "react";
import { Loader2, X, Send, CheckCircle2, XCircle, History } from "lucide-react";

// ===== Types khớp với bảng approval_logs =====
export type ApprovalAction = "SEND" | "APPROVE" | "REJECT";

export interface ApprovalLog {
  id: number;
  lessonPlanId: number;
  approverId: number;
  action: ApprovalAction;
  note: string | null;
  createdAt: string; // ISO datetime
}

interface ApprovalLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  lessonPlanId: number;

  /** "history": chỉ xem log | "action": tạo log mới (SEND / APPROVE / REJECT) */
  mode: "history" | "action";

  /** Bắt buộc khi mode = "action" */
  action?: ApprovalAction;

  /** Danh sách log để hiển thị khi mode = "history" (tự fetch ở component cha rồi truyền vào) */
  logs?: ApprovalLog[];
  loadingLogs?: boolean;

  /** Gọi khi người dùng xác nhận hành động (mode = "action"). Tự gọi API ở component cha. */
  onSubmit?: (note: string) => Promise<void> | void;
  submitting?: boolean;
}

const ACTION_CONFIG: Record<
  ApprovalAction,
  { label: string; icon: JSX.Element; color: string; requireNote: boolean; confirmText: string }
> = {
  SEND: {
    label: "Gửi giáo án",
    icon: <Send className="w-4 h-4" />,
    color: "bg-blue-600 hover:bg-blue-500",
    requireNote: false,
    confirmText: "Xác nhận gửi",
  },
  APPROVE: {
    label: "Duyệt giáo án",
    icon: <CheckCircle2 className="w-4 h-4" />,
    color: "bg-emerald-600 hover:bg-emerald-500",
    requireNote: false,
    confirmText: "Xác nhận duyệt",
  },
  REJECT: {
    label: "Từ chối giáo án",
    icon: <XCircle className="w-4 h-4" />,
    color: "bg-red-600 hover:bg-red-500",
    requireNote: true,
    confirmText: "Xác nhận từ chối",
  },
};

const LOG_BADGE: Record<ApprovalAction, { text: string; className: string }> = {
  SEND: { text: "Đã gửi", className: "bg-blue-600/20 text-blue-300" },
  APPROVE: { text: "Đã duyệt", className: "bg-emerald-600/20 text-emerald-300" },
  REJECT: { text: "Từ chối", className: "bg-red-600/20 text-red-300" },
};

export default function ApprovalLogModal({
  isOpen,
  onClose,
  lessonPlanId,
  mode,
  action,
  logs = [],
  loadingLogs = false,
  onSubmit,
  submitting = false,
  
}: ApprovalLogModalProps) {
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const cfg = action ? ACTION_CONFIG[action] : null;

  const handleConfirm = async () => {
    if (cfg?.requireNote && !note.trim()) {
      setError("Vui lòng nhập lý do.");
      return;
    }
    setError(null);
    await onSubmit?.(note.trim());
    setNote("");
  };

  const handleClose = () => {
    setNote("");
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md rounded-xl bg-gray-800 border border-gray-700 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-700">
          <div className="flex items-center gap-2 text-gray-100 font-semibold">
            {mode === "history" ? (
              <>
                <History className="w-4 h-4" />
                Lịch sử duyệt giáo án #{lessonPlanId}
              </>
            ) : (
              <>
                {cfg?.icon}
                {cfg?.label}
              </>
            )}
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 max-h-[60vh] overflow-y-auto">
          {mode === "history" ? (
            loadingLogs ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
              </div>
            ) : logs.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-6">
                Chưa có lịch sử nào.
              </p>
            ) : (
              <ul className="space-y-3">
                {logs.map((log) => (
                  <li
                    key={log.id}
                    className="flex flex-col gap-1 rounded-lg border border-gray-700 bg-gray-900/40 p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded ${LOG_BADGE[log.action].className}`}
                      >
                        {LOG_BADGE[log.action].text}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(log.createdAt).toLocaleString("vi-VN")}
                      </span>
                    </div>
                    <p className="text-sm text-gray-300">
                      Người thực hiện: #{log.approverId}
                    </p>
                    {log.note && (
                      <p className="text-sm text-gray-400 italic">"{log.note}"</p>
                    )}
                  </li>
                ))}
              </ul>
            )
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-gray-300">
                Bạn có chắc chắn muốn{" "}
                <span className="font-medium">{cfg?.label.toLowerCase()}</span> này
                không?
              </p>
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Ghi chú / lý do{" "}
                  {cfg?.requireNote ? (
                    <span className="text-red-400">*</span>
                  ) : (
                    <span className="text-gray-500">(không bắt buộc)</span>
                  )}
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  placeholder={
                    cfg?.requireNote
                      ? "Nhập lý do từ chối..."
                      : "Nhập ghi chú (nếu có)..."
                  }
                  className="w-full rounded-lg bg-gray-900 border border-gray-700 px-3 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {mode === "action" && (
          <div className="flex justify-end gap-2 px-5 py-4 border-t border-gray-700">
            <button
              onClick={handleClose}
              className="px-4 py-2 rounded-lg text-sm text-gray-300 hover:bg-gray-700 transition-colors"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={() => {
                console.log("CLICK XÁC NHẬN");
                console.log("NOTE:", note);

                onSubmit?.(note);
              }}
              disabled={submitting}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-white transition-colors disabled:opacity-60 ${cfg?.color}`}
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {cfg?.confirmText}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}