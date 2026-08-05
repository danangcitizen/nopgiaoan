export default function ConfirmModal({
    title,
    message,
    onCancel,
    onConfirm,
    confirmText = "Xác nhận",
    danger,
  }: {
    title: string;
    message: React.ReactNode;
    onCancel: () => void;
    onConfirm: () => void;
    confirmText?: string;
    danger?: boolean;
  }) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl p-6 w-full max-w-sm sm:max-w-md md:max-w-lg">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white  mb-3">{title}</h3>
          <div className="text-sm text-slate-600 dark:text-slate-300 mb-6">{message}</div>
          <div className="flex flex-col sm:flex-row justify-end gap-3">
            <button
              onClick={onCancel}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Huỷ
            </button>
            <button onClick={onConfirm} className={`px-4 py-2 rounded-lg font-semibold text-white transition ${danger ? "bg-red-600 hover:bg-red-500" : "bg-green-600 hover:bg-green-500"}`}>
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    );
  }