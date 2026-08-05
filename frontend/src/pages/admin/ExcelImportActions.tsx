import { useRef, useState } from "react";
import { Download, Plus } from "lucide-react";
import { toast } from "react-toastify";
import accountApi from "../../api/accountApi";
import ImportFailedModal from "@/pages/admin/ImportFailedModal";

interface ExcelImportActionsProps {
  onRefresh: () => void;
  onOpenAddModal: () => void;
  onExportExcel: () => void;
}
type Conflict = {
  current: {
    row: number;
    fullName: string;
    rank: string;
    position: string;
    unit: string;
    startDate: string;
  };
  db: {
    row: number | "DB";
    rank: string;
    position: string;
    unit: string;
    startDate: string;
  };
};

const ExcelImportActions = ({ onRefresh, onOpenAddModal, onExportExcel }: ExcelImportActionsProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  // modal conflict
  const [showConflictModal, setShowConflictModal] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [conflicts, setConflictList] = useState<Conflict[]>([]);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [showFailedModal, setShowFailedModal] = useState(false);
  const [failedRows, setFailedRows] = useState<{ row: number; reason: string }[]>([]);

  const handleDownloadTemplate = async () => {
    try {
      const response = await accountApi.downloadTemplate();

      const url = URL.createObjectURL(response.data);

      const link = document.createElement("a");
      link.href = url;
      link.download = "Mau_Nhap_Nhan_Su.xlsx";

      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success("Tải file mẫu thành công 📥");
    } catch (error) {
      console.error(error);
      toast.error("Không thể tải file mẫu.");
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const extension = file.name.split(".").pop()?.toLowerCase();

    if (extension !== "xlsx" && extension !== "xls") {
      toast.error("Chỉ hỗ trợ file Excel (.xlsx, .xls)");
      return;
    }

    setIsUploading(true);

    const loadingToast = toast.loading("Đang xử lý dữ liệu Excel, vui lòng đợi...");

    try {
      const res = await accountApi.importExcel(file);

      if (res.data.needConfirm) {
        setConflictList(res.data.conflicts);
        setPendingFile(file); // 👈 lưu lại để dùng cho force import
        setShowConflictModal(true);
        return;
      }

      const { success, failed } = res.data;

      if (failed.length) {
        setFailedRows(failed);
        setShowFailedModal(true);
        toast.warning(`Có ${failed.length} dòng bị lỗi.`);
      }

      if (success) {
        toast.success(`Đã thêm thành công ${success} nhân sự 🎉`);
      }

      onRefresh();
    } catch (err) {
      console.error(err);

      toast.error(err?.response?.data?.message ?? "Không thể import file Excel.");
    } finally {
      toast.dismiss(loadingToast);
      setIsUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleForceImport = async () => {
    if (!pendingFile) return;

    try {
      setIsImporting(true);

      const res = await accountApi.importExcel(pendingFile, true); // force = true
      const { success = 0, failed = [] } = res.data;

      if (failed.length > 0) {
        setFailedRows(failed);
        setShowFailedModal(true);
        toast.warning(`Có ${failed.length} dòng bị lỗi.`);
      }

      if (success > 0) {
        toast.success(`Đã thêm thành công ${success} nhân sự 🎉`);
      } else if (failed.length === 0) {
        toast.info("Không có nhân sự nào được thêm.");
      }

      setShowConflictModal(false);
      setPendingFile(null);
      onRefresh();
    } catch (err: any) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Import thất bại.");
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <>
      {/* Nhóm nút hành động (Hỗ trợ Light/Dark, Responsive & Gộp dòng gọn) */}
      <div className="flex items-center gap-2 w-full sm:w-auto">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <button
            onClick={onExportExcel}
            disabled={isUploading}
            className="flex items-center justify-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl border border-green-600 bg-green-600 hover:bg-green-500 text-white text-xs sm:text-sm font-medium transition-all duration-200 shadow-lg shadow-green-600/10 dark:shadow-green-600/20 flex-1 sm:flex-none whitespace-nowrap disabled:opacity-50"
          >
            <Download size={16} />
            Xuất Excel
          </button>

          {/* Tải file mẫu */}
          <button
            onClick={handleDownloadTemplate}
            disabled={isUploading}
            className="flex items-center justify-center gap-1.5 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl border border-blue-200 dark:border-blue-600 bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-600 text-blue-600 dark:text-gray-300 hover:text-blue-700 dark:hover:text-white text-xs sm:text-sm font-medium transition-all duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto shadow-sm"
          >
            <span className="text-sm sm:text-base">📥</span>
            <span className="whitespace-nowrap">Tải file mẫu</span>
            <span className="text-[10px] opacity-60">→</span>
            <span className="whitespace-nowrap opacity-80 text-[11px] sm:text-xs">Nhập dữ liệu</span>
            <span className="text-[10px] opacity-60">→</span>
            <span className="whitespace-nowrap opacity-80 text-[11px] sm:text-xs">Tải lên</span>
          </button>

          {/* Import Excel */}
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center justify-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl border border-blue-600 bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-medium transition-all duration-200 ease-in-out shadow-lg shadow-blue-600/10 dark:shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed flex-1 sm:flex-none whitespace-nowrap"
          >
            <span className="text-sm sm:text-base">📤</span>
            {isUploading ? "Đang tải lên..." : "Nhập từ Excel"}
          </button>

          {/* Thêm nhân sự */}
          <button
            onClick={onOpenAddModal}
            className="flex items-center justify-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl border border-emerald-500 bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-medium transition-all duration-200 shadow-lg shadow-emerald-500/10 dark:shadow-emerald-600/20 flex-1 sm:flex-none whitespace-nowrap"
          >
            <Plus size={16} className="sm:w-[18px] sm:h-[18px]" />
            <span>Thêm nhân sự</span>
          </button>
        </div>

        <input ref={fileInputRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={handleFileChange} />
      </div>

      {showConflictModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!isImporting) {
              setShowConflictModal(false);
            }
          }}
        >
          <div onClick={(e) => e.stopPropagation()} className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-900">
            {/* Icon */}
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-yellow-100 dark:bg-yellow-900/30">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-yellow-600 dark:text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86 1.82 18A2 2 0 003.53 21h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
            </div>

            {/* Title */}
            <h2 className="mt-5 text-center text-2xl font-semibold text-gray-900 dark:text-white">Phát hiện nhân sự trùng họ tên</h2>

            {/* Description */}
            <p className="mt-3 text-center text-sm leading-6 text-gray-600 dark:text-gray-300">
              Hệ thống phát hiện một số nhân sự <b>trùng họ tên</b> nhưng có thông tin khác nhau.
              <br />
              Vui lòng kiểm tra trước khi tiếp tục import.
            </p>

            {/* Conflict list */}
            <div className="mt-8 space-y-6">
              {conflicts.map((item, index) => (
                <div key={index} className="overflow-hidden rounded-xl border border-yellow-300 dark:border-yellow-700">
                  <div className="bg-yellow-50 px-4 py-3 font-semibold text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">
                    {index + 1}. {item.current.fullName}
                  </div>

                  <table className="w-full border-collapse text-sm text-gray-900 dark:text-gray-300">
                    <thead className="bg-gray-100 dark:bg-gray-800">
                      <tr>
                        <th className="border px-3 py-2"></th>
                        <th className="border px-3 py-2">Quân hàm</th>
                        <th className="border px-3 py-2">Chức vụ</th>
                        <th className="border px-3 py-2">Đơn vị</th>
                        <th className="border px-3 py-2">Ngày bổ nhiệm</th>
                      </tr>
                    </thead>

                    <tbody>
                      <tr className="bg-gray-50 dark:bg-gray-900">
                        <td className="border px-3 py-2 font-medium">Trong hệ thống</td>
                        <td className="border px-3 py-2">{item.db.rank}</td>
                        <td className="border px-3 py-2">{item.db.position}</td>
                        <td className="border px-3 py-2">{item.db.unit}</td>
                        <td className="border px-3 py-2">{item.db.startDate}</td>
                      </tr>

                      <tr>
                        <td className="border px-3 py-2 font-medium">Trong file</td>
                        <td className="border px-3 py-2">{item.current.rank}</td>
                        <td className="border px-3 py-2">{item.current.position}</td>
                        <td className="border px-3 py-2">{item.current.unit}</td>
                        <td className="border px-3 py-2">{item.current.startDate}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              ))}
            </div>

            {/* Action */}
            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isImporting}
                onClick={() => setShowConflictModal(false)}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800 sm:w-auto"
              >
                Hủy import
              </button>

              <button
                type="button"
                disabled={isImporting}
                onClick={handleForceImport}
                className="w-full rounded-lg bg-yellow-600 px-4 py-2.5 font-medium text-white transition hover:bg-yellow-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {isImporting ? "Đang import..." : "Xác nhận vẫn tiếp tục import"}
              </button>
            </div>
          </div>
        </div>
      )}

      <ImportFailedModal open={showFailedModal} onClose={() => setShowFailedModal(false)} failedRows={failedRows} />
    </>
  );
};

export default ExcelImportActions;
