import React, { useMemo, useState, useEffect, useRef } from "react";
import lessonApi from "../../api/lessonApi";
import deadlineApi from "../../api/deadlineApi";
import unitApi from "../../api/unitApi";
import { UploadCloud, Clock } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

export default function UploadTab({
  user,
  deadlines,
  lessons,
  setLessons,
  setDeadlines,
}) {
  const [deadlineId, setDeadlineId] = useState<number | "">("");
  const [file, setFile] = useState<File[]>([]);
  const [status, setStatus] = useState<"DA_KY" | "CHUA_KY">("CHUA_KY");
  const [fileInputKey, setFileInputKey] = useState(Date.now());
  const [zipFile, setZipFile] = useState<File | null>(null);
  const [searchParams] = useSearchParams();
  const deadlineIdFromUrl = searchParams.get("deadlineId");
  // Thêm state loading để quản lý lúc đang xử lý quét file
  const [isProcessing, setIsProcessing] = useState(false);



  function getAssignedLabel(assignedBy: string | undefined) {
    switch (assignedBy) {
      case "LU_DOAN":
        return "Lữ đoàn giao";
      case "TIEU_DOAN":
        return "Tiểu đoàn giao";
      case "DAI_DOI":
        return "Đại đội giao";
      default:
        return "Đơn vị trên giao";
    }
  }
  useEffect(() => {
    if (!deadlineIdFromUrl) return;
    if (deadlines.length === 0) return;

    const id = Number(deadlineIdFromUrl);
    if (Number.isNaN(id)) return;

    // chỉ set nếu deadline tồn tại & user được phép nộp
    const found = deadlines.find((d) => d.id === id);
    if (!found) return;

    setDeadlineId(id);
  }, [deadlineIdFromUrl, deadlines]);

  function formatDeadlineOption(d: any) {
    const by = getAssignedLabel(d.assignedBy); // field assignedBy ở Deadline
    const due = d.dueDate
      ? new Date(d.dueDate).toLocaleString("vi-VN")
      : "chưa đặt hạn";
    return `Tuần ${d.week} / Tháng ${d.month} — ${by} (hạn: ${due})`;
  }

  // =============================
  // LẤY TREE ĐƠN VỊ TỪ API
  // =============================
  const [units, setUnits] = useState<any[]>([]);

  useEffect(() => {
    const loadUnits = async () => {
      const tree = await unitApi.getUnitTree();

      // Chuyển tree → list phẳng
      const flat = flattenTree(tree);

      setUnits(flat);
    };

    loadUnits();
  }, []);
  const selectableDeadlines = useMemo(() => {
    if (!user) return [];

    return deadlines.filter((dl) => {
      // ❌ Lữ đoàn KHÔNG nộp
      if (user.unitType === "LU_DOAN") return false;

      // ✅ Tiểu đoàn: nộp hạn Lữ đoàn giao cho chính mình
      if (user.unitType === "TIEU_DOAN") {
        return dl.unitId === user.unitId && dl.assignedBy === "LU_DOAN";
      }

      // ✅ Đại đội: nộp hạn LĐ hoặc TĐ giao
      if (user.unitType === "DAI_DOI") {
        return (
          dl.unitId === user.unitId &&
          ["LU_DOAN", "TIEU_DOAN"].includes(dl.assignedBy)
        );
      }

      // ✅ Trung đội: nộp hạn ĐĐ giao
      if (user.unitType === "TRUNG_DOI") {
        return dl.unitId === user.unitId && dl.assignedBy === "DAI_DOI";
      }

      return false;
    });
  }, [deadlines, user]);
  const handleZipSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".zip")) {
      alert("Chỉ cho phép nộp file .zip");
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      alert("Chỉ cho phép nộp file <100MB");
      return;
    }

    setZipFile(file);
  };


  // Hàm chuyển tree thành list phẳng
  function flattenTree(tree: any[]) {
    const result: any[] = [];

    function walk(node: any) {
      result.push({
        id: node.id,
        name: node.name,
        type: node.type,
        parentId: node.parentId,
      });

      if (node.children) {
        node.children.forEach((c: any) => walk(c));
      }
    }

    tree.forEach((n) => walk(n));
    return result;
  }

  const currentUnit = units.find((u) => u.id === user.unitId) || null;
  const parentUnit = currentUnit
    ? units.find((u) => u.id === currentUnit.parentId) || null
    : null;
  // =============================
  // DEADLINE ĐANG CHỌN
  // =============================
  const selected = useMemo(
    () => deadlines.find((d: any) => d.id === deadlineId),
    [deadlineId, deadlines]
  );

  // =============================
  // QUYỀN ĐƯỢC CHỌN "ĐÃ KÝ"
  // =============================

  function canSelectDaKy(currentType: string, deadline: any) {
    if (!deadline) return false;
    //if (currentType === "TRUNG_DOI" ) return true;
    // Trung đội không được ký trong mọi trường hợp
    // if (currentType === "TRUNG_DOI") return false;

    // Nếu hạn được Lữ đoàn giao → Đại đội + Tiểu đoàn đều được ký
    if (deadline.assignedBy === "LU_DOAN" || deadline.assignedBy === "TIEU_DOAN" || deadline.assignedBy === "DAI_DOI") return true;

    // Các trường hợp còn lại không được ký
    return false;
  }

  const allowDaKy =
    currentUnit && selected ? canSelectDaKy(currentUnit.type, selected) : false;


  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // =============================
  // UPLOAD FUNCTION
  // =============================
  const zipInputRef = useRef<HTMLInputElement | null>(null);

  const resetForm = () => {
    setDeadlineId("");
    setStatus("CHUA_KY");
    setZipFile(null);
    setFileInputKey(Date.now());
    
    if (zipInputRef.current) {
      zipInputRef.current.value = "";
    }
  };

  // Hàm handleUpload mới xử lý logic xác nhận (confirm)
  const handleUpload = async (isForced = false) => {
    if (!zipFile || !deadlineId) return toast.error("Vui lòng chọn đủ file và hạn nộp!");
  
    setIsProcessing(true);
    const loadingToast = toast.loading(isForced ? "Đang xử lý nộp cưỡng ép..." : "Đang tải lên và quét chữ ký...");
  
    const form = new FormData();
    form.append("file", zipFile);
    form.append("deadlineId", String(deadlineId));
    form.append("title", zipFile.name); 
    form.append("status", "CHUA_KY");
    
    // Bạn có thể thêm checkbox "splitFiles" ở UI và append vào đây nếu muốn linh hoạt
    // form.append("splitFiles", String(isSplitMode)); 
  
    if (isForced) form.append("forceUpload", "true");
  
    try {
      const res = await lessonApi.uploadLesson(form);
      toast.dismiss(loadingToast);
  
      // 1. Xử lý kịch bản Cảnh báo (X/Y file chưa ký)
      if (res.requiresConfirm && !isForced) {
        setIsProcessing(false);
        const confirmUpload = window.confirm(res.message); 
        if (confirmUpload) return handleUpload(true); 
        return toast.error("Đã hủy nộp để kiểm tra lại.");
      }
  
      // 2. Thành công - Xử lý dữ liệu trả về linh hoạt (1 hoặc nhiều bản ghi)
      toast.success(res.message || "Nộp giáo án thành công!");
  
      if (res.data) {
        setLessons((prev) => {
          // Nếu res.data là mảng (do tách file), gộp cả mảng vào
          if (Array.isArray(res.data)) {
            return [...res.data, ...prev];
          }
          // Nếu là 1 object đơn lẻ như cũ
          return [res.data, ...prev];
        });
      }
  
      // 3. Làm mới danh sách Deadline
      const refreshed = user.role === "ADMIN" 
        ? await deadlineApi.getAll() 
        : await deadlineApi.getMine();
      setDeadlines(refreshed);
  
      resetForm();
  
    } catch (error: any) {
      toast.dismiss(loadingToast);
      const backendMessage = error.response?.data?.message;
      // Xử lý lỗi validation từ Class-Validator (thường là mảng string)
      const finalError = Array.isArray(backendMessage) 
        ? backendMessage.join(" | ") 
        : backendMessage || "Lỗi hệ thống khi tải file.";
        
      toast.error(`❌ ${finalError}`, { duration: 6000 });
    } finally {
      setIsProcessing(false);
    }
  };
  // =============================
  // UI RENDER
  // =============================
  return (
    <div className="bg-[#111827] p-8 rounded-2xl shadow border border-gray-700 max-w-5xl mx-auto">
      {/* HEADER */}
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-yellow-600 text-black p-2 rounded-xl">
          <UploadCloud size={20} />
        </div>
        <h2 className="text-xl font-semibold text-white">Nộp giáo án</h2>
      </div>

      {/* GRID 2 CỘT */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* ==================== CỘT TRÁI ==================== */}
        <div className="space-y-6 text-white">
          {/* CHỌN HẠN */}
          <div>
            <label className="font-medium">Chọn hạn nộp</label>
            <select
              value={deadlineId}
              onChange={(e) =>
                setDeadlineId(
                  e.target.value === "" ? "" : Number(e.target.value)
                )
              }
              className="w-full mt-1 px-3 py-2 bg-[#1f2937] border border-gray-600 rounded-lg"
            >
              <option value="">-- Chọn hạn nộp --</option>

              {deadlines
                .filter((d) => d.submitted < d.requiredCount)
                .filter((d) => {
                  if (!user) return false;

                  // Lữ đoàn không nộp giáo án → không có hạn để chọn
                  if (user.unitType === "LU_DOAN") return false;

                  // chỉ chọn hạn giao cho CHÍNH đơn vị đang đăng nhập
                  if (d.unitId !== user.unitId) return false;

                  // lọc theo cấp nhận hạn
                  if (user.unitType === "TIEU_DOAN")
                    return d.assignedBy === "LU_DOAN";
                  if (user.unitType === "DAI_DOI")
                    return (
                      d.assignedBy === "LU_DOAN" || d.assignedBy === "TIEU_DOAN"
                    );
                  if (user.unitType === "TRUNG_DOI")
                    return d.assignedBy === "DAI_DOI";

                  return false;
                })
                .map((d) => (
                  <option key={d.id} value={d.id}>
                    {formatDeadlineOption(d)}
                  </option>
                ))}
            </select>
          </div>

          {/* THÔNG TIN HẠN */}
          {selected && (
            <div className="bg-[#1f2937] p-4 rounded-lg border border-gray-600 shadow text-gray-200">
              <div className="flex items-center gap-2 text-yellow-400 font-medium mb-1">
                <Clock size={16} />
                <span>Thông tin hạn nộp</span>
              </div>

              <div className="text-sm space-y-2">
                {/* TIÊU ĐỀ – NHẬN DIỆN CHÍNH */}
                <div className="text-indigo-300 font-semibold text-base">
                  🗂 {selected.title || "— Chưa có tiêu đề —"}
                </div>

                {/* TUẦN / THÁNG */}
                <div className="text-gray-300">
                  Tuần <b>{selected.week}</b> — Tháng <b>{selected.month}</b>
                </div>

                {/* CẤP GIAO */}
                <div className="text-gray-300">
                  <b>Cấp giao:</b> {getAssignedLabel(selected.assignedBy)}
                </div>

                {/* HẠN CHÓT */}
                <div className="text-gray-200">
                  <b>Hạn chót:</b>{" "}
                  {new Date(selected.dueDate).toLocaleString("vi-VN")}
                </div>

                {/* CẢNH BÁO SẮP HẾT HẠN */}
                {new Date(selected.dueDate).getTime() - Date.now() <
                  24 * 60 * 60 * 1000 && (
                    <div className="text-xs text-orange-400">
                      ⚠️ Hạn nộp sắp đến, vui lòng nộp sớm
                    </div>
                  )}

                {/* SỐ LƯỢNG */}
                <div className="flex gap-4 text-gray-300">
                  <span>
                    <b>Cần nộp:</b> {selected.requiredCount}
                  </span>
                  <span>
                    <b>Đã nộp:</b> {selected.submitted}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ==================== CỘT PHẢI ==================== */}
        <div className="space-y-6 text-white">
          {/* CHỌN THƯ MỤC */}

          <div className="mt-6">
            <label className="font-medium text-green-400">
              Nộp theo file ZIP (khuyến nghị)
            </label>
            <div>
            {/* hiện trạng thai chờ */}
            <label className=" opacity-50 italic">Trạng thái sẽ được tự động cập nhật sau khi quét file</label>
            
          </div>

            {/* NÚT CHỌN ZIP */}
            <label
              htmlFor="zip-upload"
              className="block mt-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded cursor-pointer text-center"
            >
              📦 Chọn file ZIP
            </label>

            <input
              ref={zipInputRef}
              id="zip-upload"
              type="file"
              accept={".zip"}
              onChange={handleZipSelect}
              className="hidden"
            />

            {/* HIỂN THỊ FILE ZIP */}
            {zipFile && (
              <div className="mt-4">
                <p className="text-sm text-green-300">
                  📦 Đã chọn: <b className="text-md text-red-300">{zipFile.name}</b>
                </p>
                

                {/* button mới */}
                <button
            disabled={!zipFile || !deadlineId || isProcessing}
            onClick={() => handleUpload(false)}
            className={`w-full px-6 py-3 rounded-lg font-semibold transition text-lg flex justify-center items-center
              ${!zipFile || !deadlineId || isProcessing
                ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                : "bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-900/20"
              }`}
          >
            {isProcessing ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Đang giải nén & quét chữ ký...
              </>
            ) : (
              "🚀 Nộp giáo án"
            )}
                </button>

                {/* Ghi chú cho người dùng */}
                <p className="text-xs text-center text-gray-500 italic">
                  * Hệ thống sẽ tự động tìm kiếm chữ ký tại khu vực phía dưới trang thứ 3 của file giáo án.
                </p>
              </div>
            )}
          </div>

          

        </div>
      </div>
    </div>
  );
}
