import React, { useEffect, useMemo, useState } from "react";
import lessonApi from "../api/lessonApi";
import { HistoryGroup, ILessonPlan, LessonPlanValidStatus, LogItem } from "../types/interfaces";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";
import { Eye, Loader2, Search, History } from "lucide-react";
import ApprovalLogModal, { type ApprovalLog, type ApprovalAction } from "./approvals/ApprovalLogModal";
import ApproveModal from "./approvals/ApprovalModal";
import HistoryLog from "./modals/HistoryLog";
import { getApprovalLogByLessonId } from "../api/approvalLogApi";
import digitalSignatureApi from "@/api/digitalSignatureApi";

const PAGE_SIZE = 20;

interface HistoryTabProps {
  onRefreshDeadline: () => void;
}
interface LessonPlanItem {
  id: number;
  name: string; // Tên giáo án
  approvalLogs: ApprovalLog[]; // Danh sách log đi kèm (nếu fetch cùng lúc)
}

const SubordinateLessonsTab: React.FC<HistoryTabProps> = ({ onRefreshDeadline }) => {
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [previewingId, setPreviewingId] = useState<number | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<{ id: number; title: string } | null>(null);
  const [isApproveModalOpen, setIsApproveModalOpen] = useState<boolean>(false);

  // Bộ lọc dữ liệu
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filterWeek, setFilterWeek] = useState<string>("all");
  const [filterMonth, setFilterMonth] = useState<string>("all");
  const [filterYear, setFilterYear] = useState<string>("all");
  const [plans, setPlans] = useState<ILessonPlan[]>([]);

  // ApprovalLogModal
  const [modal, setModal] = useState<{
    mode: "history" | "action";
    action?: ApprovalAction;
    lessonPlanId: number;
  } | null>(null);
  const [logs, setLogs] = useState<ApprovalLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // LogItem
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyLogs, setHistoryLogs] = useState<LogItem[]>([]);
  const [selectedFileName, setSelectedFileName] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(false);
  // Kiểm tra PIN
  const [hasSignature, setHasSignature] = useState(Boolean);
  // Kiểm tra PIN
  const [mustChangePin, setChangePin] = useState(false);
  const [signedCountNeedApprove, setSignedCountNeedApprove] = useState(0);
  const [signedCount, setSignedCount] = useState(0);

  const { user } = useAuth();

  /* ===== LOAD DATA ===== */
  const loadData = async () => {
    if (!user?.unitId) return;
    setLoading(true);
    try {
      const res: any = await lessonApi.getVisible(); // API trả về danh sách phẳng các file lẻ
      const dataArray = Array.isArray(res) ? res : res?.data || [];      
      // 🎯 LỌC CẤP DƯỚI: lấy ga của cấp dưới nộp đúng cho cấp giao
      const filtered = dataArray.filter((l: ILessonPlan) => ( l.approvedById === user.unitId) ); 
     
      setSignedCount(filtered.filter((l:ILessonPlan) => l.isValid === "VALID").length);
      setPlans(filtered);
      setPage(1); // Quay về trang 1 sau khi nạp hoặc làm mới dữ liệu thành công
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi tải danh sách giáo án cấp dưới!");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadData();
  }, [user?.unitId]);

  // Khi thay đổi bộ lọc, tự động reset về trang 1
  useEffect(() => {
    setPage(1);
  }, [searchTerm, filterWeek, filterMonth, filterYear, plans]);

  useEffect(() => {
    if (!user?.id) return;
    const loadPinInfo = async () => {
      try {
        const res = await digitalSignatureApi.getPinInfo(user.id);
        setHasSignature(res.data.hasSignature ? true : false);
        setChangePin(res.data.mustChangePin ? true : false);
      } catch (err) {
        console.error("Lỗi khi tải thông tin PIN:", err);
      }
    };

    loadPinInfo();
  }, [user?.id]);

  /* ====================== LOGIC PHÂN TRANG & BỘ LỌC CHUẨN REACT ====================== */
  const filteredPlans = useMemo(() => {
    return plans.filter((plan) => {
      const matchesSearch = plan.title.toLowerCase().includes(searchTerm.toLowerCase()) || plan.fileName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesWeek = filterWeek === "all" || plan.week === Number(filterWeek);
      const matchesMonth = filterMonth === "all" || plan.month === Number(filterMonth);
      const matchesYear = filterYear === "all" || plan.year === Number(filterYear);
      const isValidPlan = plan.isValid === "VALID";
      return matchesSearch && matchesWeek && matchesMonth && matchesYear && isValidPlan;
    });
  }, [plans, searchTerm, filterWeek, filterMonth, filterYear]);
 
  // Bước 2: Tính toán tổng số trang dựa trên mảng đã lọc sạch
  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(filteredPlans.length / PAGE_SIZE));
  }, [filteredPlans]);

  // Bước 3: Cắt mảng lấy đúng số bản ghi hiển thị trên trang hiện tại
  const paginatedPlans = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;    
    setSignedCountNeedApprove(filteredPlans.filter((l:ILessonPlan) => l.status === "CHUA_KY").length);
    return filteredPlans.slice(start, start + PAGE_SIZE);
  }, [filteredPlans, page]);
  /* =================================================================================== */


  const renderStatus = (status: string) => {
    if (status === "DA_KY") {
      return <span className="px-2 py-1 text-xs rounded bg-green-600/20 text-green-400 font-semibold">✔ ĐÃ KÝ</span>;
    }
    return <span className="px-2 py-1 text-xs rounded bg-yellow-600/20 text-yellow-300 font-semibold">⏳ CHƯA KÝ</span>;
  };

  const renderValidStatus = (isValid: string) => {
    const status = isValid?.trim();
    switch (status) {
      case "VALID":
        return <span className="px-2 py-1 text-xs rounded bg-green-600/20 text-green-400 font-semibold border border-green-500/20">✔ HỢP LỆ</span>;
      case "INVALID_SIGNATURE":
        return (
          <span className="px-2 py-1 text-xs rounded bg-red-600/20 text-red-400 font-semibold border border-red-500/20" title="Tệp tin bị chỉnh sửa hoặc sai chữ ký gốc">
            ! Đã kí trước
          </span>
        );
      case "CORRUPTED":
        return (
          <span className="px-2 py-1 text-xs rounded bg-gray-600/20 text-gray-400 font-semibold border border-gray-500/20" title="File lỗi cấu trúc, không thể giải nén hoặc bị hỏng">
            ⚠️ FILE LỖI
          </span>
        );
      case "OUTDATED":
        return (
          <span className="px-2 py-1 text-xs rounded bg-rose-600/20 text-rose-400 font-semibold border border-rose-500/20" title="Nộp bài muộn sau thời gian quy định của kế hoạch">
            ⏰ QUÁ HẠN NỘP
          </span>
        );
      case "FAILED":
        return (
          <span className="px-2 py-1 text-xs rounded bg-rose-600/20 text-rose-400 font-semibold border border-rose-500/20" title="Bài bị từ chối duyệt có ghi chú">
            ⚠️SAI YÊU CẦU
          </span>
        );
      default:
        return (
          <span className="px-2 py-1 text-xs rounded bg-gray-700/50 text-gray-400 font-semibold" title={`Giá trị thực tế: ${isValid}`}>
            ❓ LỖI LẠ ({isValid || "null"})
          </span>
        );
    }
  };

  // Gỡ giáo án cấp dưới -> yêu cầu nhập lý do qua ApprovalLogModal (action = REJECT)
  const handleDelete = (groupId: number, lesson: ILessonPlan) => {
    openAction({ id: groupId }, "REJECT", lesson);
  };

  function openPreviewWindow(blobUrl: string, fileName: string) {
    const win = window.open("", "_blank");
    if (!win) {
      alert("Trình duyệt đang chặn popup. Vui lòng cho phép popup để xem trước.");
      return;
    }

    win.document.title = fileName;
    win.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>${fileName}</title>
        <style>
          html, body { margin:0; padding:0; height:100%; background:#1e1e1e; overflow: hidden; }
          .topbar {
            display:flex; align-items:center; gap:8px;
            height:48px; padding:0 16px;
            background:#262626; color:#e5e5e5;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; 
            font-size:14px; font-weight:500;
            border-bottom:1px solid #3a3a3a;
            box-sizing: border-box;
          }
          iframe { width:100%; height:calc(100% - 48px); border:none; display:block; background: #ffffff; }
        </style>
      </head>
      <body>
        <div class="topbar">📄&nbsp;&nbsp;${fileName}</div>
        <iframe src="${blobUrl}"></iframe>
      </body>
      </html>
    `);
    win.document.close();

    win.addEventListener("beforeunload", () => {
      setTimeout(() => {
        URL.revokeObjectURL(blobUrl);
      }, 1000);
    });
  }

  const handlePreview = async (id: number, fileName: string) => {
    if (previewingId === id) return;
    setPreviewingId(id);
    try {
      const blobUrl = await lessonApi.previewLesson(id);
      openPreviewWindow(blobUrl, fileName);
    } catch (err: any) {
      console.error("Preview error:", err);
      const errorMsg = err?.response?.data?.message || "Không thể giải nén hoặc xem trước file này.";
      alert(errorMsg);
    } finally {
      setPreviewingId(null);
    }
  };

  const openApproveModal = (id: number, title: string) => {
    setSelectedPlan({ id, title });

    if (hasSignature === false) {
      toast.error("Bạn cần yêu cầu tạo chữ ký để duyệt giáo án");
      return;
    } else if (mustChangePin === true) {
      toast.error("Bạn cần đổi PIN để duyệt giáo án");
      return;
    } else {
      setIsApproveModalOpen(true);
    }
  };

  // Mở modal hành động (REJECT = gỡ giáo án kèm lý do)
  const openAction = (l: { id: number }, action: ApprovalAction, lesson: ILessonPlan) => {
    setSelectedPlan(lesson);
    setModal({ mode: "action", action, lessonPlanId: l.id });
  };

  const handleSubmitAction = async (note: string) => {
    if (!modal || !selectedPlan) return;

    setSubmitting(true);
    setDeleting(modal.lessonPlanId);

    try {
      if (modal.action === "REJECT") {
        const updatedDone = await lessonApi.updateValid(selectedPlan.id, { status: LessonPlanValidStatus.FAILED, note });

        console.log("updatedDone", updatedDone);
        let subordinateName;
        paginatedPlans.map((i) => {
          if (selectedPlan.id === i.id) {
            subordinateName = i.unit?.name;
          }
        }); // unit?.name
        toast.success(`🔄 Đã gỡ giáo án của ${subordinateName}, lí do: ${note} .`);
      } else if (modal.action === "APPROVE") {
        console.log(`selectedPlan.id selectedPlan.title {user.id}, ${selectedPlan.id} - ${selectedPlan.title} - ${user.id}`)
        await lessonApi.updateValid(selectedPlan.id, { status: LessonPlanValidStatus.VALID, note });

        toast.success("✅ Đã phê duyệt giáo án.");
      }

      console.log("Lý do:", note);

      setModal(null);
      await loadData();
      onRefreshDeadline();
    } catch (err: any) {
      const errMsg = err?.response?.data?.message || "Không thể cập nhật trạng thái giáo án";

      toast.error(`❌ ${errMsg}`);
    } finally {
      setSubmitting(false);
      setDeleting(null);
    }
  };

  const handleOpenHistory = async (lessonPlan: ILessonPlan) => {
    setSelectedFileName(lessonPlan.fileName);
    setIsHistoryOpen(true);
    setLoadingHistory(true);

    try {
      const data: LogItem[] = await getApprovalLogByLessonId(lessonPlan.id);
      setHistoryLogs(data);
      console.log("handleOpenHistory", data);
    } catch (err) {
      console.error(err);
      setHistoryLogs([]);
      // có thể thêm toast báo lỗi ở đây
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleCloseHistory = () => {
    setIsHistoryOpen(false);
    setHistoryLogs([]);
    setSelectedFileName("");
  };

  return (
    <div className="space-y-6">
      {/* ===== HEADER ===== */}
      <div className="flex flex-wrap justify-between items-end gap-4">
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={14} />
            <input
              type="text"
              placeholder="Tìm kiếm tên giáo án..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="
                w-full sm:w-56 rounded px-3 py-1.5 pl-8 text-xs
                bg-white dark:bg-slate-800/80
                border border-slate-300 dark:border-slate-700/60
                text-slate-700 dark:text-slate-200
                placeholder-slate-400 dark:placeholder-slate-500
                focus:outline-none focus:border-emerald-500
                transition-colors
              "
            />
          </div>

          <select
            value={filterWeek}
            onChange={(e) => setFilterWeek(e.target.value)}
            className="
              rounded px-3 py-1.5 text-xs cursor-pointer
              bg-white dark:bg-slate-800/80
              border border-slate-300 dark:border-slate-700/60
              text-slate-700 dark:text-slate-200
              focus:outline-none focus:border-emerald-500
              transition-colors
            "
          >
            <option value="all">Tất cả tuần</option>
            {Array.from({ length: 4 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                Tuần {i + 1}
              </option>
            ))}
          </select>

          <select
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
            className="
              rounded px-3 py-1.5 text-xs cursor-pointer
              bg-white dark:bg-slate-800/80
              border border-slate-300 dark:border-slate-700/60
              text-slate-700 dark:text-slate-200
              focus:outline-none focus:border-emerald-500
              transition-colors
            "
          >
            <option value="all">Tất cả tháng</option>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                Tháng {i + 1}
              </option>
            ))}
          </select>

          <select
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
            className="
              rounded px-3 py-1.5 text-xs cursor-pointer
              bg-white dark:bg-slate-800/80
              border border-slate-300 dark:border-slate-700/60
              text-slate-700 dark:text-slate-200
              focus:outline-none focus:border-emerald-500
              transition-colors
            "
          >
            <option value="all">Tất cả các năm</option>
            {(() => {
              const currentYear = new Date().getFullYear();
              return Array.from({ length: 80 }, (_, i) => {
                const yearValue = currentYear - 5 + i;
                return (
                  <option key={yearValue} value={yearValue}>
                    Năm {yearValue}
                  </option>
                );
              });
            })()}
          </select>
        </div>
      </div>

      {/* ===== TABLE ===== */}
      <div className="overflow-x-auto bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl transition-colors">
        <table className="w-full text-sm text-left text-slate-700 dark:text-gray-200">
          <thead className="bg-slate-100 dark:bg-gray-900 text-slate-500 dark:text-gray-400">
            <tr>
              <th className="px-4 py-3 w-16">STT</th>
              <th className="px-4 py-3">Tên giáo án</th>
              <th className="px-4 py-3">Kế hoạch</th>
              <th className="px-4 py-3">Hợp lệ ({signedCount}/{plans.length})</th>
              <th className="px-4 py-3"> Cần duyệt ({signedCountNeedApprove}/{filteredPlans.length}) </th>
              <th className="px-4 py-3 text-center w-40">Thao tác</th>
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="text-center py-10 text-slate-400 dark:text-gray-400">
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-sky-500 dark:text-sky-400" />
                    Đang tải dữ liệu…
                  </div>
                </td>
              </tr>
            )}

            {!loading && paginatedPlans.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-10 text-slate-400 dark:text-gray-400">
                  Không có dữ liệu phù hợp bộ lọc.
                </td>
              </tr>
            )}

            {!loading &&
              paginatedPlans.map((l: any, idx) => {
                return (
                  <tr key={l.id} className="border-t border-slate-200 dark:border-gray-700 hover:bg-slate-50 dark:hover:bg-gray-700/40 transition-colors">
                    <td className="px-4 py-3 text-slate-400 dark:text-gray-400">{(page - 1) * PAGE_SIZE + idx + 1}</td>

                    <td className="px-4 py-3 font-medium text-slate-800 dark:text-white max-w-xs truncate">
                      <button
                        disabled={previewingId === l.id}
                        onClick={() => handlePreview(l.id, l.fileName)}
                        className="hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-1 transition-colors cursor-pointer text-left font-medium w-full"
                        title={l.fileName}
                      >
                        {previewingId === l.id ? <Loader2 className="w-4 h-4 animate-spin text-sky-500 dark:text-sky-400" /> : "📄"} <span className="truncate">{l.fileName}</span>
                      </button>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <div className="text-[11px] text-slate-500 dark:text-slate-500 truncate max-w-[180px] sm:max-w-xs" title={l.title}>
                          Tệp: {l.title}
                        </div>
                        <span className="text-[10px] px-1.5 py-0.5 rounded text-slate-500 dark:text-slate-400 whitespace-nowrap">SL yêu cầu: {l.requiredCount}</span>
                      </div>
                    </td>

                    <td className="px-4 py-3 text-slate-600 dark:text-gray-300">
                      <p className="font-medium">
                        Tuần {l.week} • Tháng {l.month}
                      </p>
                      <p className="text-xs text-slate-400 dark:text-gray-400 mt-0.5">{l.unit?.name || "N/A"}</p>
                    </td>

                    <td className="px-4 py-3">{l.isValid === "VALID" ? renderValidStatus(l.isValid) : <span className="text-slate-400 dark:text-gray-500 text-xs">—</span>}</td>
                    <td className="px-4 py-3">{renderStatus(l.status)}</td>

                    <td className="px-4 py-3 text-center space-x-2 whitespace-nowrap">
                      {l.status === "CHUA_KY" && (
                        <button
                          onClick={() => openApproveModal(l.id, l.fileName || l.title)}
                          className="inline-flex items-center justify-center w-7 h-7 rounded bg-emerald-500/10 dark:bg-emerald-600/20 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white transition-colors"
                          title="Phê duyệt & Ký số giáo án này"
                        >
                          🖋️
                        </button>
                      )}

                      <button
                        disabled={previewingId === l.id}
                        onClick={() => handlePreview(l.id, l.fileName)}
                        className="inline-flex items-center justify-center w-7 h-7 rounded bg-amber-500/10 dark:bg-amber-600/20 text-amber-600 dark:text-amber-300 hover:bg-amber-600 hover:text-white transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                        title="Xem trước giáo án này"
                      >
                        {previewingId === l.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Eye className="w-4 h-4" />}
                      </button>

                      <a
                        href={l.filePath}
                        download={l.fileName}
                        className="inline-flex items-center justify-center w-7 h-7 rounded bg-sky-500/10 dark:bg-sky-600/20 text-sky-600 dark:text-sky-300 hover:bg-sky-600 hover:text-white transition-colors"
                        title="Tải tệp giáo án này"
                      >
                        📥
                      </a>

                      {/* 🔄 ĐÃ ĐỔI ICON GỠ THÀNH ICON XOAY THU HỒI/HỦY DUYỆT THEO YÊU CẦU */}
                      <button
                        onClick={() => handleDelete(l.groupId, l)}
                        title="Thu hồi/Gỡ giáo án (yêu cầu nhập lý do)"
                        className="inline-flex items-center justify-center w-7 h-7 rounded bg-red-500/10 dark:bg-red-600/20 text-red-600 dark:text-red-300 hover:bg-red-600 hover:text-white transition-colors"
                      >
                        {deleting === l.groupId ? <Loader2 className="w-3 h-3 animate-spin" /> : "🔄"}
                      </button>

                      <button
                        onClick={() => handleOpenHistory(l)}
                        title="Xem lịch sử phê duyệt"
                        className="inline-flex items-center justify-center w-7 h-7 rounded bg-slate-200/70 dark:bg-slate-700/50 text-slate-500 dark:text-slate-300 hover:bg-slate-500 hover:text-white transition-colors"
                      >
                        <History size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {/* ===== PAGINATION DIỀU HƯỚNG BẢNG ===== */}
      <div className="flex justify-between items-center pt-4 border-t border-gray-700">
        <button
          onClick={() => page > 1 && setPage(page - 1)}
          disabled={page === 1 || loading}
          className="px-6 py-2 rounded bg-gray-700 hover:bg-gray-600 text-white font-medium disabled:opacity-40 disabled:hover:bg-gray-700 disabled:cursor-not-allowed transition-colors"
        >
          ◀ Trước
        </button>

        <span className="text-gray-200 font-medium text-sm">
          Trang <span className="text-sky-400 font-semibold">{page}</span> / {totalPages}
        </span>

        <button
          onClick={() => page < totalPages && setPage(page + 1)}
          disabled={page === totalPages || totalPages === 0 || loading}
          className="px-6 py-2 rounded bg-gray-700 hover:bg-gray-600 text-white font-medium disabled:opacity-40 disabled:hover:bg-gray-700 disabled:cursor-not-allowed transition-colors"
        >
          Sau ▶
        </button>
      </div>

      {/* ===== MODALS ===== */}
      <ApproveModal
        isOpen={isApproveModalOpen}
        onClose={() => setIsApproveModalOpen(false)}
        lessonPlanId={selectedPlan?.id || null}
        lessonPlanTitle={selectedPlan?.title || ""}
        onApprovalSuccess={() => loadData()}
      />

      {modal && (
        <ApprovalLogModal
          isOpen
          onClose={() => setModal(null)}
          mode={modal.mode}
          action={modal.action}
          lessonPlanId={modal.lessonPlanId}
          logs={logs}
          loadingLogs={loadingLogs}
          submitting={submitting}
          onSubmit={handleSubmitAction}
        />
      )}
      <HistoryLog isOpen={isHistoryOpen} onClose={handleCloseHistory} fileName={selectedFileName} logs={historyLogs} />
    </div>
  );
};

export default SubordinateLessonsTab;
