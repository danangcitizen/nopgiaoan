import { useEffect, useState, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import {
  User,
  Shield,
  LogOut,
  ChevronRight,
  Key,
  Clock,
  Globe,
  MapPin,
  Upload,
  UserCog,
  ChevronDown,
  Edit3,
  Trash2,
  CheckCircle,
  X,
  Users,
  Briefcase,
  Keyboard,
  RotateCcw,
  RotateCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import QRCode from "react-qr-code";
import { toast } from "react-toastify";
import { getAuditLogs } from "../api/auditLogApi";
import { AuditLog } from "../types/auditLog";
import authApi from "../api/authApi";
import usersApi from "../api/userApi";
import SignatureCanvas from "react-signature-canvas";
import digitalSignatureApi from "../api/digitalSignatureApi";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { OTPInput, REGEXP_ONLY_DIGITS } from "input-otp";

export default function Profile() {
  const { user, logout, loading } = useAuth();

  const [users, setUsers] = useState<any[]>([]);
  const navigate = useNavigate();

  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  // Thêm vào phần State của Profile
  const [showAdminSignatureModal, setShowAdminSignatureModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [adminUploadFile, setAdminUploadFile] = useState<File | null>(null);
  const [handSignFile, setHandSignFile] = useState(null); // State lưu trữ file chữ ký
  const [hasSignature, setHasSignature] = useState(Boolean);
  const [uploading, setUploading] = useState(false);
  // ... state Modal đổi PIN
  const [showChangePinModal, setShowChangePinModal] = useState(false);
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [pinSubmitting, setPinSubmitting] = useState(false);
  const currentPinRef = useRef<HTMLDivElement>(null);
  const newPinRef = useRef<HTMLDivElement>(null);
  const confirmPinRef = useRef<HTMLDivElement>(null);
  const [focusField, setFocusField] = useState<"current" | "new" | "confirm">("current");

  // xoay ảnh chữ ký
  const [signatureRotation, setSignatureRotation] = useState(0); // 0 | 90 | 180 | 270

  // Giả lập hàm lấy danh sách user khi Admin mở Modal
  const handleOpenAdminModal = async () => {
    setShowAdminSignatureModal(true);
  };
  const security = user?.security;
  const loadUsers = async () => {
    const res = await authApi.findAll();
    setUsers(res.data);
  };
  const [uploadMethod, setUploadMethod] = useState<"upload" | "draw">("upload");
  const sigCanvas = useRef<SignatureCanvas>(null);

  useEffect(() => {
    if (!showLogs || !user || user.role !== "ADMIN" || logs.length > 0) return;
    setLoadingLogs(true);

    getAuditLogs()
      .then((res) => {
        console.log("Dữ liệu thô từ API:", res);

        // Nếu API trả về dạng mảng nằm trong thuộc tính dữ liệu (ví dụ: res.data hoặc res.result)
        if (res && Array.isArray(res.data)) {
          setLogs(res.data);
        } else if (Array.isArray(res)) {
          // Nếu API trả về trực tiếp một mảng
          setLogs(res);
        } else {
          // Phòng hờ nếu không tìm thấy mảng thì set mảng rỗng để không bị crash giao diện
          setLogs([]);
        }
      })
      .catch((err) => {
        console.error(err);
        setLogs([]); // Set mảng rỗng nếu gọi API lỗi
      })
      .finally(() => setLoadingLogs(false));
  }, [showLogs, user?.id]);

  useEffect(() => {
    if (user?.forceChangePassword && !sessionStorage.getItem("force_pw_toast_shown")) {
      toast.error("⚠️ Bạn đang sử dụng mật khẩu tạm thời. Vui lòng đổi mật khẩu ngay!");
      sessionStorage.setItem("force_pw_toast_shown", "1");
    }
    if (!user?.id) return;
    const loadPinInfo = async () => {
      try {
        const res = await digitalSignatureApi.getPinInfo(user.id);
        console.log("res.data", res.data);
        setHasSignature(res.data.hasSignature ? true : false);
      } catch (err) {
        console.error("Lỗi khi tải thông tin PIN:", err);
      }
    };

    loadPinInfo();
  }, [user?.forceChangePassword, user?.id]);
  useEffect(() => {
    loadUsers();
  }, []);
  if (loading) return <div className="p-6 text-center text-white">Đang xác thực...</div>;
  if (!user) return <div className="p-6 text-center text-gray-400">Không tải được dữ liệu</div>;

  const pagedLogs = logs.slice((page - 1) * pageSize, page * pageSize);
  const qrData = JSON.stringify({ id: user.id, username: user.username, role: user.role, unitName: user.unitName });

  const signatureFileRef = useRef<File | null>(null);

  const handleAdminUpload = async (e: React.FormEvent) => {
    if (e) e.preventDefault(); // Chặn hành động submit mặc định của form

    // 1. Validation cơ bản ban đầu
    if (!selectedUserId) {
      toast.error("Vui lòng chọn nhân viên trước!");
      return;
    }

    const canvasInstance = sigCanvas.current;

    // Kiểm tra nếu chọn phương thức vẽ tay nhưng khung canvas lại trống
    if (uploadMethod !== "upload" && (!canvasInstance || canvasInstance.isEmpty())) {
      toast.error("Vui lòng ký tên vào khung trước khi xác nhận!");
      return;
    }

    try {
      setUploading(true);
      let fileToUpload: File | null = null;

      // 2. XỬ LÝ LẤY FILE THEO PHƯƠNG THỨC UPLOAD
      if (uploadMethod === "upload") {
        // Trường hợp A: Chọn file ảnh có sẵn từ máy tính
        if (!adminUploadFile) {
          toast.error("Vui lòng chọn file ảnh chữ ký!");
          setUploading(false);
          return;
        }

        // Nếu người dùng đã xoay ảnh trên giao diện -> xuất ảnh đã xoay thật sự để nộp
        fileToUpload = signatureRotation !== 0 ? await getRotatedImageFile(adminUploadFile, signatureRotation) : adminUploadFile;
      } else {
        // Trường hợp B: Vẽ tay trên Canvas -> Tiến hành trích xuất ảnh chuẩn hóa kích thước (500x250)
        const offscreenCanvas = document.createElement("canvas");
        offscreenCanvas.width = 500; // Chiều rộng cố định ảnh xuất ra
        offscreenCanvas.height = 250; // Chiều cao cố định ảnh xuất ra

        const ctx = offscreenCanvas.getContext("2d");
        if (ctx && canvasInstance) {
          // Vẽ lại chữ ký từ canvas gốc sang canvas mới để tự động co dãn theo tỉ lệ chuẩn
          ctx.drawImage(canvasInstance.getCanvas(), 0, 0, offscreenCanvas.width, offscreenCanvas.height);
        }

        // Ép chuyển đổi Canvas thành Blob và đóng gói thành File PNG vật lý
        const dataUrl = offscreenCanvas.toDataURL("image/png");
        const res = await fetch(dataUrl);
        const blob = await res.blob();

        fileToUpload = new File([blob], `sig_user_${selectedUserId}_${Date.now()}.png`, {
          type: "image/png",
        });
      }

      // Bảo vệ an toàn: Nếu không tạo hoặc tìm thấy file cuối cùng thì dừng lại
      if (!fileToUpload) {
        toast.error("Không thể xử lý tệp tin chữ ký!");
        setUploading(false);
        return;
      }

      // 🌟 GỌI THEO CHUẨN MỚI ĐÃ ÉP SANG CỔNG :3000 VÀ SỬA KEY 'userId'
      const apiResponse = await digitalSignatureApi.createOrUpdateSignature(selectedUserId, fileToUpload);

      // Axios trả về dữ liệu nằm trong biến .data
      const result = apiResponse.data;

      toast.success(result?.message || "Cấp phát chữ ký số thành công!");

      // Đóng Modal và Reset toàn bộ các state để sạch bộ nhớ
      setShowAdminSignatureModal(false);
      setAdminUploadFile(null);
      setHandSignFile(null);
      setSelectedUserId(null);
      setSignatureRotation(0);

      if (canvasInstance) {
        canvasInstance.clear(); // Xóa trắng khung vẽ tay
      }
      signatureFileRef.current = null;
    } catch (error: any) {
      // 5. XỬ LÝ LỖI CHI TIẾT TỪ BACKEND NESTJS
      console.error("Upload Error:", error);
      const serverError = error.response?.data?.message;

      // Hiển thị lỗi cụ thể (Ví dụ: "Dung lượng file quá lớn", "Định dạng không hỗ trợ")
      toast.error(Array.isArray(serverError) ? serverError[0] : serverError || "Hệ thống trục trặc, vui lòng thử lại sau!");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveDrawing = () => {
    const canvasInstance = sigCanvas.current;
    if (!canvasInstance || canvasInstance.isEmpty()) {
      signatureFileRef.current = null;
      setHandSignFile(null);
      return;
    }

    // ✅ Thay vì dùng getTrimmedCanvas() (đang bị lỗi), hãy dùng getCanvas()
    // Hoặc dùng trực tiếp signaturePad bên trong để lấy data
    const canvas = canvasInstance.getCanvas();

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `handwritten_${Date.now()}.png`, { type: "image/png" });
        signatureFileRef.current = file;
        setHandSignFile(file);
      }
    }, "image/png");
  };

  const clearDrawing = () => {
    sigCanvas.current?.clear();
    setHandSignFile(null); // Quan trọng: Phải reset file khi xóa hình vẽ
  };
  // Đổi PIN
  const resetPinForm = () => {
    setCurrentPin("");
    setNewPin("");
    setConfirmPin("");
  };
  const isValidPin = (pin: string) => /^\d{6}$/.test(pin);

  const handleChangePin = async () => {
    if (!isValidPin(currentPin) || !isValidPin(newPin) || !isValidPin(confirmPin)) {
      toast.error("Mã PIN phải gồm đúng 6 chữ số.");
      return;
    }

    if (currentPin === newPin) {
      toast.error("Mã PIN mới phải khác mã PIN hiện tại.");
      return;
    }

    if (newPin !== confirmPin) {
      toast.error("Mã PIN mới nhập lại không khớp.");
      return;
    }

    if (!user?.id) {
      toast.error("Không tìm thấy thông tin người dùng.");
      return;
    }

    try {
      setPinSubmitting(true);

      await digitalSignatureApi.changePin(user.id, {
        currentPin,
        newPin,
        confirmPin,
      });

      toast.success("Đổi mã PIN thành công!");
      setHasSignature(false);
      setShowChangePinModal(false);
      resetPinForm();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Đổi mã PIN thất bại. Vui lòng thử lại.");
    } finally {
      setPinSubmitting(false);
    }
  };

  async function getRotatedImageFile(file: File, degrees: number): Promise<File> {
    if (!degrees) return file;
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = URL.createObjectURL(file);
    });
    const rad = (degrees * Math.PI) / 180;
    const swap = degrees % 180 !== 0;
    const canvas = document.createElement("canvas");
    canvas.width = swap ? img.height : img.width;
    canvas.height = swap ? img.width : img.height;
    const ctx = canvas.getContext("2d")!;
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(rad);
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, file.type || "image/png"));
    return new File([blob as BlobPart], file.name, { type: file.type || "image/png" });
  }

  return (
    <div
      className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 px-4 
    py-0 sm:px-6 sm:py-6 lg:px-8 lg:py-8 xl:px-10 xl:py-10 transition-colors duration-300"
    >
      <div className="max-w-5xl mx-auto space-y-8">
        {/* ================= HEADER ================= */}
        <div
          className="
    rounded-2xl
    border border-slate-200 dark:border-slate-700
    bg-white dark:bg-slate-900
    shadow-sm

    p-5 sm:p-6 lg:p-8

    flex flex-col
    lg:flex-row
    lg:items-center
    gap-6

    transition-colors duration-300
  "
        >
          {/* Avatar */}
          <div className="relative mx-auto lg:mx-0">
            <div
              className="
        w-24 h-24
        rounded-2xl

        bg-gradient-to-br
        from-sky-500
        to-blue-700

        flex items-center justify-center
        shadow-xl
        rotate-3
      "
            >
              <User size={46} className="-rotate-3 text-white" />
            </div>

            <span
              className="
        absolute
        -bottom-2
        -right-2

        w-6 h-6
        rounded-full

        bg-emerald-500
        border-4
        border-white
        dark:border-slate-900
      "
            />
          </div>

          {/* User Info */}
          <div className="flex-1 text-center lg:text-left space-y-3">
            <div>
              <h1
                className="
          text-2xl
          sm:text-3xl
          font-bold
          tracking-tight

          text-slate-900
          dark:text-white
        "
              >
                {user.username}
              </h1>

              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Thông tin tài khoản và đơn vị công tác</p>
            </div>

            <div className="flex flex-wrap justify-center lg:justify-start gap-3">
              <span
                className="
          inline-flex items-center
          rounded-full
          px-3 py-1

          text-xs font-semibold uppercase

          bg-sky-100
          text-sky-700

          dark:bg-sky-500/15
          dark:text-sky-300
        "
              >
                {user.role === "ADMIN" ? "Quản trị viên" : user.role === "MOD" ? "Kiểm duyệt viên" : "Người dùng"}
              </span>

              <span
                className="
          inline-flex items-center gap-2

          rounded-full

          px-3 py-1

          bg-slate-100
          dark:bg-slate-800

          text-sm

          text-slate-600
          dark:text-slate-300
        "
              >
                <MapPin size={15} />
                {user.unitName}
              </span>
            </div>
          </div>

          {/* Logout */}
          <div className="w-full lg:w-auto">
            <button
              type="button"
              onClick={logout}
              className="
        w-full lg:w-auto

        inline-flex items-center justify-center gap-2

        rounded-xl

        px-6 py-3

        font-semibold
        text-sm

        bg-red-600
        hover:bg-red-700

        text-white

        transition-all
        duration-200

        shadow-lg
        hover:shadow-red-500/20
      "
            >
              <LogOut size={18} />
              Đăng xuất
            </button>
          </div>
        </div>

        {/* MAIN GRID CONTENT */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT COLUMN: BASIC INFO & SECURITY */}
          <div className="lg:col-span-2 space-y-6">
            {/* PROFILE DETAILS CARD */}
            <div className="bg-white dark:bg-gray-900/60 border border-slate-200 dark:border-white/10 rounded-2xl p-4 sm:p-6 shadow-sm transition-colors">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                <User size={18} className="text-sky-600 dark:text-sky-400" /> Thông tin tài khoản
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <p className="text-slate-400 dark:text-gray-500 text-xs uppercase font-bold tracking-wider">Mã định danh (ID)</p>
                  <p className="text-slate-800 dark:text-white font-mono bg-slate-100 dark:bg-white/5 p-2 rounded border border-slate-200 dark:border-white/5 break-all">{user.id}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-slate-400 dark:text-gray-500 text-xs uppercase font-bold tracking-wider">Đơn vị công tác</p>
                  <p className="text-slate-800 dark:text-white p-2">{user.unitName}</p>
                </div>
              </div>
            </div>

            {/* SECURITY CARD */}
            <div
              className={`rounded-2xl p-4 sm:p-6 border transition-colors ${
                user.forceChangePassword ? "bg-red-50 dark:bg-red-900/20 border-red-300 dark:border-red-500/30" : "bg-white dark:bg-gray-900/60 border-slate-200 dark:border-white/10"
              }`}
            >
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                <Shield size={18} className="text-sky-600 dark:text-sky-400" /> Trạng thái bảo mật
              </h3>

              {!security ? (
                <p className="text-sm text-slate-400 dark:text-gray-500 italic">Dữ liệu bảo mật đang được cập nhật...</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-slate-50 dark:bg-black/20 rounded-xl border border-slate-200 dark:border-white/5">
                    <div className="flex items-center gap-2 text-slate-400 dark:text-gray-400 text-xs mb-2">
                      <Clock size={14} /> Đăng nhập cuối
                    </div>
                    <p className="text-sm text-slate-800 dark:text-white">{security.lastLoginAt ? new Date(security.lastLoginAt).toLocaleDateString("vi-VN") : "—"}</p>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-black/20 rounded-xl border border-slate-200 dark:border-white/5">
                    <div className="flex items-center gap-2 text-slate-400 dark:text-gray-400 text-xs mb-2">
                      <Globe size={14} /> Địa chỉ IP
                    </div>
                    <p className="text-sm text-slate-800 dark:text-white font-mono">{security.lastLoginIp || "Chưa ghi nhận"}</p>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-black/20 rounded-xl border border-slate-200 dark:border-white/5">
                    <div className="flex items-center gap-2 text-slate-400 dark:text-gray-400 text-xs mb-2">
                      <Key size={14} /> Đổi mật khẩu
                    </div>
                    <p className="text-sm text-slate-800 dark:text-white">{security.lastPasswordChangeAt ? new Date(security.lastPasswordChangeAt).toLocaleDateString("vi-VN") : "ĐÃ LÂU"}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: QR & QUICK ACTIONS */}
          <div className="space-y-6">
            {/* QUICK ACTIONS CARD */}
            <div className="bg-white dark:bg-gray-900/60 border border-slate-200 dark:border-white/10 rounded-2xl p-4 space-y-2 transition-colors">
              <p className="text-slate-400 dark:text-gray-500 text-[10px] uppercase font-black mb-3 px-2 tracking-widest">Thao tác nhanh</p>

              <button
                type="button"
                onClick={() => navigate("/change-password")}
                className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-sky-50 dark:hover:bg-sky-500/10 group transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 shrink-0 rounded-lg bg-sky-100 dark:bg-sky-500/20 flex items-center justify-center text-sky-600 dark:text-sky-400 group-hover:scale-110 transition-transform">
                    <Key size={16} />
                  </div>
                  <span className="text-sm font-medium text-slate-700 dark:text-gray-200 truncate">Quản lí mật khẩu</span>
                </div>
                <ChevronRight size={16} className="text-slate-300 dark:text-gray-600 group-hover:text-sky-600 dark:group-hover:text-sky-400 shrink-0" />
              </button>

              {hasSignature === true ? (
                <button
                  type="button"
                  onClick={() => setShowChangePinModal(true)}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-sky-50 dark:hover:bg-sky-500/10 group transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0 animate-pulse ">
                    <div className="w-8 h-8 shrink-0 rounded-lg bg-yellow-100 dark:bg-yellow-500/20 flex items-center justify-center text-yellow-600 dark:text-yeloww-200 group-hover:scale-110 transition-transform  ">
                      <Keyboard className="" size={16} />
                    </div>
                    <span className=" text-sm font-medium text-slate-700 dark:text-gray-200 truncate">Đổi PIN</span>
                  </div>
                  <ChevronRight size={16} className="text-slate-300 dark:text-gray-600 group-hover:text-sky-600 dark:group-hover:text-sky-400 shrink-0" />
                </button>
              ) : (
                <></>
              )}

              {user.role === "ADMIN" && (
                <>
                  <button
                    type="button"
                    onClick={() => navigate("/admin/users")}
                    className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-500/10 group transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 shrink-0 rounded-lg bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
                        <UserCog size={16} />
                      </div>
                      <span className="text-sm font-medium text-slate-700 dark:text-gray-200 truncate">Quản lý người dùng</span>
                    </div>
                    <ChevronRight size={16} className="text-slate-300 dark:text-gray-600 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenAdminModal}
                    className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-500/10 group transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 shrink-0 rounded-lg bg-amber-100 dark:bg-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform">
                        <Key size={16} />
                      </div>
                      <span className="text-sm font-medium text-slate-700 dark:text-gray-200 truncate">Cấp phát chữ ký số</span>
                    </div>
                    <ChevronRight size={16} className="text-slate-300 dark:text-gray-600 group-hover:text-amber-600 dark:group-hover:text-amber-400 shrink-0" />
                  </button>

                  {/* NÚT MỚI 1: Quản lý tài khoản (Nhân sự) */}
                  <button
                    type="button"
                    onClick={() => navigate("/admin/accounts")}
                    className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-500/10 group transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 shrink-0 rounded-lg bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                        <Users size={16} />
                      </div>
                      <span className="text-sm font-medium text-slate-700 dark:text-gray-200 truncate">Quản lý tài khoản</span>
                    </div>
                    <ChevronRight size={16} className="text-slate-300 dark:text-gray-600 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 shrink-0" />
                  </button>

                  {/* NÚT MỚI 2: Quản lý chức vụ */}
                  <button
                    type="button"
                    onClick={() => navigate("/admin/positions")}
                    className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-purple-50 dark:hover:bg-purple-500/10 group transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 shrink-0 rounded-lg bg-purple-100 dark:bg-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform">
                        <Briefcase size={16} />
                      </div>
                      <span className="text-sm font-medium text-slate-700 dark:text-gray-200 truncate">Danh mục chức vụ</span>
                    </div>
                    <ChevronRight size={16} className="text-slate-300 dark:text-gray-600 group-hover:text-purple-600 dark:group-hover:text-purple-400 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowLogs(true)}
                    className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-500/10 group transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 shrink-0 rounded-lg bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                        <Clock size={16} />
                      </div>
                      <span className="text-sm font-medium text-slate-700 dark:text-gray-200 truncate">Xem nhật ký hệ thống</span>
                    </div>
                    <ChevronRight size={16} className="text-slate-300 dark:text-gray-600 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 shrink-0" />
                  </button>

                  {showAdminSignatureModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 dark:bg-black/90 backdrop-blur-sm">
                      <div className="bg-white dark:bg-[#111827] w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl sm:rounded-[2.5rem] border border-slate-200 dark:border-white/10 shadow-2xl animate-in fade-in zoom-in duration-300">
                        {/* Header */}
                        <div className="px-4 sm:px-8 py-5 sm:py-6 border-b border-slate-200 dark:border-white/5 flex justify-between items-center bg-gradient-to-r from-amber-500/10 to-transparent">
                          <h3 className="text-base sm:text-lg font-bold text-amber-600 dark:text-amber-500 flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-500/20">
                              <Shield size={20} />
                            </div>
                            Cấp phát chữ ký số
                          </h3>
                          <button
                            type="button"
                            onClick={() => setShowAdminSignatureModal(false)}
                            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 dark:text-gray-500 hover:text-slate-700 dark:hover:text-white transition-colors"
                          >
                            <X size={20} />
                          </button>
                        </div>

                        <div className="p-4 sm:p-8 space-y-6">
                          {/* Bước 1: Chọn đối tượng */}
                          <div className="space-y-3">
                            <label className="text-[10px] font-black text-amber-600/70 dark:text-amber-500/60 uppercase tracking-[0.2em] ml-1">Nhân sự tiếp nhận</label>
                            <div className="relative group">
                              <select
                                value={selectedUserId || ""}
                                onChange={(e) => setSelectedUserId(Number(e.target.value))}
                                className="
                          w-full rounded-2xl p-4 text-sm appearance-none outline-none transition-all
                          bg-slate-50 dark:bg-white/[0.03]
                          border border-slate-200 dark:border-white/10
                          text-slate-800 dark:text-white
                          focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500/40
                          hover:bg-slate-100 dark:hover:bg-white/[0.05]
                        "
                              >
                                <option value="" disabled className="bg-white dark:bg-[#111827]">
                                  -- Chọn người dùng --
                                </option>
                                {users
                                  ?.filter((u) => u.unit.type !== "TRUNG_DOI")
                                  .map((u) => (
                                    <option key={u.id} value={u.id} className="bg-white dark:bg-[#111827]">
                                      {u.username} — {u.unit?.name || "Cơ quan"}
                                    </option>
                                  ))}
                              </select>
                              <ChevronDown
                                size={18}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500 group-hover:text-amber-500 transition-colors pointer-events-none"
                              />
                            </div>
                          </div>

                          {/* Bước 2: Phương thức xác thực */}
                          <div className="space-y-4">
                            <div className="flex flex-wrap justify-between items-end gap-2">
                              <label className="text-[10px] font-black text-amber-600/70 dark:text-amber-500/60 uppercase tracking-[0.2em] ml-1">Hình thức chữ ký</label>
                              <div className="flex bg-slate-100 dark:bg-white/[0.03] p-1 rounded-xl border border-slate-200 dark:border-white/10">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setUploadMethod("upload");
                                    setAdminUploadFile(null);
                                    setSignatureRotation(0);
                                  }}
                                  className={`flex items-center gap-2 px-3 sm:px-4 py-1.5 text-[11px] font-bold rounded-lg transition-all ${
                                    uploadMethod === "upload"
                                      ? "bg-amber-600 text-white shadow-lg shadow-amber-900/20 dark:shadow-amber-900/40"
                                      : "text-slate-500 dark:text-gray-500 hover:text-slate-700 dark:hover:text-gray-300"
                                  }`}
                                >
                                  <Upload size={14} /> TẢI LÊN FILE
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setUploadMethod("draw");
                                    setAdminUploadFile(null);
                                    setSignatureRotation(0);
                                  }}
                                  className={`flex items-center gap-2 px-3 sm:px-4 py-1.5 text-[11px] font-bold rounded-lg transition-all ${
                                    uploadMethod === "draw"
                                      ? "bg-amber-600 text-white shadow-lg shadow-amber-900/20 dark:shadow-amber-900/40"
                                      : "text-slate-500 dark:text-gray-500 hover:text-slate-700 dark:hover:text-gray-300"
                                  }`}
                                >
                                  <Edit3 size={14} /> KÝ TƯƠI
                                </button>
                              </div>
                            </div>

                            {/* Khung nội dung thay đổi linh hoạt */}
                            <div className="relative min-h-[16rem] sm:min-h-[20rem] w-full rounded-2xl overflow-hidden border-2 border-dashed border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02]">
                              {uploadMethod === "upload" ? (
                                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 sm:p-6 group cursor-pointer">
                                  {adminUploadFile ? (
                                    <>
                                      <img
                                        src={URL.createObjectURL(adminUploadFile)}
                                        className="h-full object-contain transition-transform duration-200"
                                        style={{ transform: `rotate(${signatureRotation}deg)` }}
                                        alt="Preview"
                                      />
                                      {/* Nút xoay ảnh */}
                                      <div className="absolute bottom-3 right-3 flex gap-2 z-20">
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setSignatureRotation((r) => (r - 90 + 360) % 360);
                                          }}
                                          className="p-2 rounded-full bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 shadow hover:bg-amber-50 dark:hover:bg-amber-500/10 text-slate-600 dark:text-gray-300 hover:text-amber-600 dark:hover:text-amber-500 transition-colors"
                                          title="Xoay trái 90°"
                                        >
                                          <RotateCcw size={16} />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setSignatureRotation((r) => (r + 90) % 360);
                                          }}
                                          className="p-2 rounded-full bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 shadow hover:bg-amber-50 dark:hover:bg-amber-500/10 text-slate-600 dark:text-gray-300 hover:text-amber-600 dark:hover:text-amber-500 transition-colors"
                                          title="Xoay phải 90°"
                                        >
                                          <RotateCw size={16} />
                                        </button>
                                      </div>
                                    </>
                                  ) : (
                                    <>
                                      <input
                                        type="file"
                                        accept="image/*"
                                        className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                        onChange={(e) => {
                                          setAdminUploadFile(e.target.files?.[0] || null);
                                          setSignatureRotation(0);
                                        }}
                                      />
                                      <p className="text-slate-500 dark:text-gray-400 text-sm text-center">Kéo thả hoặc nhấp để chọn ảnh</p>
                                    </>
                                  )}

                                  {!adminUploadFile && (
                                    <div className="p-4 rounded-full bg-amber-100 dark:bg-amber-500/5 group-hover:bg-amber-200 dark:group-hover:bg-amber-500/10 transition-colors mb-3">
                                      <Upload className="text-slate-400 dark:text-gray-500 group-hover:text-amber-600 dark:group-hover:text-amber-500 transition-colors" size={28} />
                                    </div>
                                  )}

                                  {!adminUploadFile && <p className="text-[10px] text-slate-400 dark:text-gray-600 mt-1 uppercase text-center">PNG, JPG (Nền trong suốt càng tốt)</p>}
                                </div>
                              ) : (
                                <div className="flex flex-col h-auto">
                                  <div className="flex justify-between items-center px-4 py-2 bg-slate-100 dark:bg-white/5 border-b border-slate-200 dark:border-white/5">
                                    <span className="text-[10px] text-slate-400 dark:text-gray-500 font-bold italic">Sử dụng chuột hoặc bút cảm ứng</span>
                                    <button type="button" onClick={clearDrawing} className="p-1 hover:bg-red-50 dark:hover:bg-red-500/10 rounded text-red-500 dark:text-red-400 transition-colors">
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                  <div className="bg-white flex-1 w-full h-auto">
                                    <SignatureCanvas
                                      ref={sigCanvas}
                                      penColor="black"
                                      canvasProps={{ className: "w-full h-auto min-h-[12rem] sm:min-h-[15rem] cursor-crosshair" }}
                                      onEnd={handleSaveDrawing}
                                    />
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Preview trạng thái đã chọn */}
                            {adminUploadFile && (
                              <div className="flex items-center gap-3 p-4 bg-emerald-50 dark:bg-emerald-500/5 border border-emerald-200 dark:border-emerald-500/20 rounded-2xl animate-in slide-in-from-top-2">
                                <div className="p-2 bg-emerald-100 dark:bg-emerald-500/20 rounded-lg text-emerald-600 dark:text-emerald-500 shrink-0">
                                  <CheckCircle size={18} />
                                </div>
                                <div className="flex-1 overflow-hidden min-w-0">
                                  <p className="text-[10px] text-emerald-600 dark:text-emerald-500 font-black uppercase tracking-widest">Sẵn sàng</p>
                                  <p className="text-xs text-emerald-700 dark:text-emerald-100 truncate">
                                    {adminUploadFile.name || "Chữ ký từ bảng vẽ"}
                                    {signatureRotation !== 0 && ` · Đã xoay ${signatureRotation}°`}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAdminUploadFile(null);
                                    setSignatureRotation(0);
                                    if (uploadMethod === "draw") clearDrawing();
                                  }}
                                  className="text-slate-400 dark:text-gray-500 hover:text-slate-700 dark:hover:text-white p-2 shrink-0"
                                >
                                  ✕
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Footer Action */}
                          <div className="pt-2">
                            <button
                              type="button"
                              onClick={handleAdminUpload}
                              disabled={loading}
                              className={`w-full py-3 rounded-lg font-bold transition-all ${
                                loading
                                  ? "bg-slate-200 dark:bg-gray-600 text-slate-400 dark:text-gray-300 cursor-not-allowed"
                                  : "bg-gradient-to-r from-orange-600 to-indigo-600 hover:from-green-500 hover:to-indigo-500 active:scale-95 text-white"
                              }`}
                            >
                              {loading ? "ĐANG XỬ LÝ..." : "XÁC NHẬN CẤP PHÁT"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Đặt MODAL Hỗ trợ Dark/Light mode, Responsive & Gộp dòng gọn gàng) */}
        {showLogs && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm">
            <div className="bg-white dark:bg-[#0f172a] w-full max-w-4xl max-h-[90vh] sm:max-h-[85vh] rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl flex flex-col overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-4 sm:px-8 sm:py-5 border-b border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/5">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">Nhật ký quản lý</h3>
                  <p className="text-[11px] sm:text-xs text-sky-600 dark:text-sky-400 font-medium">Lịch sử tác động hệ thống</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLogs(false)}
                  className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 dark:text-gray-400 hover:text-slate-600 dark:hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Body Content */}
              <div className="p-4 sm:p-6 overflow-auto">
                {loadingLogs ? (
                  <div className="py-20 text-center animate-pulse text-slate-400 dark:text-gray-500 text-sm">Đang truy xuất dữ liệu...</div>
                ) : (
                  <div className="overflow-x-auto border border-slate-100 dark:border-none rounded-xl">
                    <table className="w-full text-sm text-left min-w-[600px] sm:min-w-full">
                      <thead className="bg-slate-50 dark:bg-transparent text-slate-500 dark:text-gray-400 uppercase text-[10px] font-black tracking-widest border-b border-slate-200 dark:border-white/5">
                        <tr>
                          <th className="px-4 py-3 w-12">#</th>
                          <th className="px-4 py-3 w-32">Hành động</th>
                          <th className="px-4 py-3">Chi tiết nội dung</th>
                          <th className="px-4 py-3 text-right w-44">Thời điểm</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/5 text-slate-700 dark:text-gray-300">
                        {pagedLogs.map((log, index) => (
                          <tr key={log.id} className="hover:bg-slate-50/80 dark:hover:bg-white/5 transition-colors group">
                            <td className="px-4 py-3.5 text-slate-400 dark:text-gray-500 font-medium">{(page - 1) * pageSize + index + 1}</td>
                            <td className="px-4 py-3.5">
                              <span className="inline-block px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 font-bold text-[11px] border border-sky-200 dark:border-sky-500/20 whitespace-nowrap">
                                {log.action}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 max-w-xs md:max-w-md truncate font-normal">{log.description}</td>
                            <td className="px-4 py-3.5 text-right text-slate-400 dark:text-gray-500 font-mono text-xs whitespace-nowrap">
                              {new Date(log.createdAt).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" })}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <Dialog
          open={showChangePinModal}
          onOpenChange={(open) => {
            setShowChangePinModal(open);
            if (!open) resetPinForm();
          }}
        >
          <DialogContent className="p-0 bg-white dark:bg-[#0f172a] max-w-96 max-h-[95vh] sm:max-h-[90vh] rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl flex flex-col overflow-hidden overflow-x-hidden gap-0">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 sm:px-6 sm:py-5 border-b border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/5">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/20 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
                  <Key size={18} />
                </span>
                <div>
                  <DialogTitle className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Đổi mã PIN bảo mật</DialogTitle>
                  <DialogDescription className="text-[11px] sm:text-xs text-slate-400 dark:text-gray-400 font-medium mt-0.5">Bảo vệ chữ ký số của bạn</DialogDescription>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowChangePinModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 dark:text-gray-400 hover:text-slate-600 dark:hover:text-white transition-colors"
              ></button>
            </div>

            {/* Body Content */}
            <div className="p-0 sm:p-6 space-y-4 overflow-x-hidden">
              <p className="text-xs sm:text-sm text-slate-500 dark:text-gray-400 bg-slate-50 dark:bg-white/5 p-3 rounded-xl border border-slate-100 dark:border-white/5 leading-relaxed">
                💡 Vui lòng đổi sang mã PIN mới gồm <b>6 chữ số</b> để đảm bảo tính an toàn cho các thao tác ký số trên hệ thống.
              </p>

              <div className="space-y-2">
                {/* Mã PIN hiện tại */}
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-gray-400">Mã PIN hiện tại</Label>
                  <InputOTP
                    autoFocus={focusField === "current"}
                    value={currentPin}
                    maxLength={6}
                    onChange={(value) => {
                      setCurrentPin(value);

                      if (value.length === 6) {
                        setFocusField("new");
                      }
                    }}
                    pattern={REGEXP_ONLY_DIGITS}
                  >
                    <InputOTPGroup className="gap-1.5 flex w-full">
                      {" "}
                      {Array.from({ length: 6 }).map((_, i) => (
                        <InputOTPSlot
                          key={i}
                          index={i}
                          className="flex-1 h-11 min-w-0 text-base font-mono font-bold rounded-xl border border-slate-200 dark:border-white/10 bg-transparent text-slate-900 dark:text-white focus-visible:ring-2 focus-visible:ring-sky-500 dark:focus-visible:ring-sky-400 focus-visible:border-transparent transition-all"
                        />
                      ))}{" "}
                    </InputOTPGroup>{" "}
                  </InputOTP>
                </div>

                {/* Mã PIN mới */}
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-gray-400">Mã PIN mới</Label>
                  <InputOTP
                    autoFocus={focusField === "new"}
                    value={newPin}
                    maxLength={6}
                    onChange={(value) => {
                      setNewPin(value);

                      if (value.length === 6) {
                        setFocusField("confirm");
                      }
                    }}
                    pattern={REGEXP_ONLY_DIGITS}
                  >
                    <InputOTPGroup className="gap-1.5 flex w-full">
                      {" "}
                      {Array.from({ length: 6 }).map((_, i) => (
                        <InputOTPSlot
                          key={i}
                          index={i}
                          className="flex-1 h-11 min-w-0 text-base font-mono font-bold rounded-xl border border-slate-200 dark:border-white/10 bg-transparent text-slate-900 dark:text-white focus-visible:ring-2 focus-visible:ring-sky-500 dark:focus-visible:ring-sky-400 focus-visible:border-transparent transition-all"
                        />
                      ))}{" "}
                    </InputOTPGroup>{" "}
                  </InputOTP>
                </div>

                {/* Xác nhận mã PIN mới */}
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-gray-400">Xác nhận mã PIN mới</Label>
                  <InputOTP autoFocus={focusField === "confirm"} value={confirmPin} maxLength={6} onChange={(value) => setConfirmPin(value)} pattern={REGEXP_ONLY_DIGITS}>
                    <InputOTPGroup className="gap-1.5 flex w-full">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <InputOTPSlot
                          key={i}
                          index={i}
                          className="flex-1 h-11 min-w-0 text-base font-mono font-bold rounded-xl border border-slate-200 dark:border-white/10 bg-transparent text-slate-900 dark:text-white focus-visible:ring-2 focus-visible:ring-sky-500 dark:focus-visible:ring-sky-400 focus-visible:border-transparent transition-all"
                        />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 px-5 py-3.5 sm:px-6 bg-slate-50 dark:bg-white/5 border-t border-slate-100 dark:border-white/5">
              <Button
                variant="outline"
                onClick={() => setShowChangePinModal(false)}
                disabled={pinSubmitting}
                className="rounded-xl px-4 py-2 text-sm font-semibold border-slate-200 dark:border-white/10 text-slate-600 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
              >
                Hủy
              </Button>
              <Button
                onClick={handleChangePin}
                disabled={pinSubmitting}
                className="rounded-xl px-5 py-2 text-sm font-bold bg-sky-600 dark:bg-sky-500 text-white hover:bg-sky-700 dark:hover:bg-sky-600 shadow-sm shadow-sky-500/10 transition-colors disabled:opacity-50"
              >
                {pinSubmitting ? "Đang xử lý..." : "Xác nhận"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
