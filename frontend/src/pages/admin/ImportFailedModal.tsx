import { X, AlertTriangle } from "lucide-react";

interface DuplicateDetail {
  rank?: string;
  dept?: string;
  unit?: string;
  date?: string;
}

interface FailedRow {
  row: number;
  reason: string;
  name?: string;
  system?: DuplicateDetail;
  file?: DuplicateDetail;
}

interface ImportFailedModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  failedRows: FailedRow[];
}

const ImportFailedModal = ({ open, onClose, onConfirm, failedRows }: ImportFailedModalProps) => {
  if (!open) return null;

  const isDuplicateUI = failedRows.some((item) => item.name || item.system || item.file);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 dark:bg-black/60 px-3 sm:px-4 backdrop-blur-sm">
      <div className={`w-full ${isDuplicateUI ? "max-w-4xl" : "max-w-lg"} rounded-xl bg-white dark:bg-gray-900 shadow-xl flex flex-col max-h-[90vh] transition-all`}>
        {/* Header */}
        <div className="relative pt-6 sm:pt-8 pb-4 sm:pb-5 px-4 sm:px-6 text-center border-b border-gray-100 dark:border-gray-800">
          <button onClick={onClose} className="absolute right-3 top-3 sm:right-4 sm:top-4 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300">
            <X className="h-5 w-5" />
          </button>

          <div className="mx-auto flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-amber-50 dark:bg-amber-900/30 mb-3 sm:mb-4">
            <AlertTriangle className="h-6 w-6 sm:h-7 sm:w-7 text-amber-500 dark:text-amber-400" />
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">{isDuplicateUI ? "Phát hiện nhân sự trùng họ tên" : `Có ${failedRows.length} dòng bị lỗi`}</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 max-w-xl mx-auto leading-relaxed">
            {isDuplicateUI ? (
              <>
                Hệ thống phát hiện một số nhân sự <span className="font-semibold text-gray-800 dark:text-gray-200">trùng họ tên</span> nhưng có thông tin khác nhau. <br className="hidden sm:block" />
                Vui lòng kiểm tra trước khi tiếp tục import.
              </>
            ) : (
              "Chi tiết các dòng import không thành công. Vui lòng kiểm tra và sửa lại file dữ liệu."
            )}
          </p>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-gray-50/50 dark:bg-gray-900/50">
          {isDuplicateUI ? (
            /* ---- GIAO DIỆN MỚI: BẢNG SO SÁNH (FIX CHỮ MỜ + DARK) ---- */
            <div className="space-y-4 sm:space-y-6">
              {failedRows.map((item, idx) => (
                <div key={idx} className="overflow-hidden rounded-xl border border-amber-200 dark:border-amber-800/60 bg-white dark:bg-gray-800 shadow-sm">
                  <div className="bg-amber-50/50 dark:bg-amber-900/20 px-4 py-3 border-b border-amber-100 dark:border-amber-800/50">
                    <h3 className="font-semibold text-amber-900 dark:text-amber-300 text-sm sm:text-base">
                      {idx + 1}. {item.name || "Chưa rõ tên"} (Dòng #{item.row})
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[650px]">
                      <thead>
                        {/* Tiêu đề cột: tăng contrast, hỗ trợ dark */}
                        <tr className="bg-gray-50 dark:bg-gray-800/80 text-gray-800 dark:text-gray-300 font-semibold border-b border-gray-200 dark:border-gray-700">
                          <th className="py-2.5 px-4 w-1/5"></th>
                          <th className="py-2.5 px-4 w-1/5">Cấp bậc</th>
                          <th className="py-2.5 px-4 w-1/5">Chức vụ</th>
                          <th className="py-2.5 px-4 w-1/5">Đơn vị</th>
                          <th className="py-2.5 px-4 w-2/5">Thời gian</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {/* Hàng: Trong hệ thống */}
                        <tr className="hover:bg-gray-50/40 dark:hover:bg-gray-700/30">
                          <td className="py-3 px-4 font-semibold text-gray-600 dark:text-gray-400">Trong hệ thống</td>
                          <td className="py-3 px-4 text-gray-800 dark:text-gray-100 font-medium">{item.system?.rank || "—"}</td>
                          <td className="py-3 px-4 text-gray-800 dark:text-gray-100 font-medium">{item.system?.dept || "—"}</td>
                          <td className="py-3 px-4 text-gray-800 dark:text-gray-100 font-medium">{item.system?.unit || "—"}</td>
                          <td className="py-3 px-4 text-gray-800 dark:text-gray-100 font-medium truncate max-w-[200px]">{item.system?.date || "—"}</td>
                        </tr>
                        {/* Hàng: Trong file */}
                        <tr className="hover:bg-gray-50/40 dark:hover:bg-gray-700/30">
                          <td className="py-3 px-4 font-semibold text-gray-600 dark:text-gray-400">Trong file</td>
                          <td className="py-3 px-4 text-gray-800 dark:text-gray-100 font-medium">{item.file?.rank || "—"}</td>
                          <td className="py-3 px-4 text-gray-800 dark:text-gray-100 font-medium">{item.file?.dept || "—"}</td>
                          <td className="py-3 px-4 text-gray-800 dark:text-gray-100 font-medium">{item.file?.unit || "—"}</td>
                          <td className="py-3 px-4 text-gray-800 dark:text-gray-100 font-medium truncate max-w-[200px]">{item.file?.date || "—"}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* ---- GIAO DIỆN CŨ: DANH SÁCH LỖI THÔNG THƯỜNG ---- */
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden overflow-x-auto">
              <table className="w-full text-sm text-left min-w-[400px]">
                <thead className="bg-gray-50 dark:bg-gray-800/80 text-gray-600 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="w-20 sm:w-24 px-4 py-3 font-medium">Dòng</th>
                    <th className="px-4 py-3 font-medium">Lý do lỗi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {failedRows.map((item, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30">
                      <td className="px-4 py-3 text-gray-900 dark:text-gray-100 font-medium">#{item.row}</td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{item.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 border-t border-gray-100 dark:border-gray-800 px-4 sm:px-6 py-4 bg-white dark:bg-gray-900">
          <button
            onClick={onClose}
            className="rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            {isDuplicateUI ? "Hủy import" : "Đóng"}
          </button>
          {isDuplicateUI && onConfirm && (
            <button
              onClick={onConfirm}
              className="rounded-lg bg-amber-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 transition-colors shadow-sm"
            >
              Xác nhận vẫn tiếp tục import
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImportFailedModal;
