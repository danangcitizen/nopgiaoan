import { useEffect, useState, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { User, Shield, LogOut, ChevronRight, Key, Clock, Globe, MapPin, Upload, UserCog,ChevronDown, Edit3, Trash2, CheckCircle, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import QRCode from "react-qr-code";
import toast from "react-hot-toast";
import { getMyAuditLogs } from "../api/auditLog";
import { AuditLog } from "../types/auditLog";
import authApi from "../api/authApi";
import usersApi from "../api/userApi";
import SignatureCanvas from "react-signature-canvas";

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
  // Thêm dòng này vào khu vực khai báo State của bạn
  const [uploading, setUploading] = useState(false);
  // Giả lập hàm lấy danh sách user khi Admin mở Modal
  const handleOpenAdminModal = async () => {
    // Tại đây bạn sẽ gọi API lấy danh sách user: authApi.getAllUsers()
    // setUsersList(response.data);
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
    getMyAuditLogs()
      .then(setLogs)
      .finally(() => setLoadingLogs(false));
  }, [showLogs, user?.id]);

  useEffect(() => {
    if (user?.forceChangePassword && !sessionStorage.getItem("force_pw_toast_shown")) {
      toast.error("⚠️ Bạn đang sử dụng mật khẩu tạm thời. Vui lòng đổi mật khẩu ngay!");
      sessionStorage.setItem("force_pw_toast_shown", "1");
    }
  }, [user?.forceChangePassword]);
  useEffect(() => {
    loadUsers();
    
  }, []);
  if (loading) return <div className="p-6 text-center text-white">Đang xác thực...</div>;
  if (!user) return <div className="p-6 text-center text-gray-400">Không tải được dữ liệu</div>;

  const pagedLogs = logs.slice((page - 1) * pageSize, page * pageSize);
  const qrData = JSON.stringify({ id: user.id, username: user.username, role: user.role, unitName: user.unitName });

  const signatureFileRef = useRef<File | null>(null);

  // Hàm lấy danh sách user khi Admin mở Modal
  const handleAdminUpload = async (e) => {
    if (e) e.preventDefault(); // Chặn hành động submit mặc định của form

    // 1. Xác định file dựa trên phương thức upload
    const finalFile = uploadMethod === "upload" ? adminUploadFile : handSignFile;

    const canvasInstance = sigCanvas.current;
    // 1. Kiểm tra thực tế: Nếu canvas trống thì báo lỗi luôn
    if (uploadMethod != "upload" && ( !canvasInstance || canvasInstance.isEmpty() )) {
      toast.error("Vui lòng ký tên vào khung trước khi xác nhận!");
      return;
    }

    // 1. Tạo một canvas tạm thời với size mong muốn
    const offscreenCanvas = document.createElement('canvas');
    offscreenCanvas.width = 500;  // Chiều rộng cố định ảnh xuất ra
    offscreenCanvas.height = 250; // Chiều cao cố định ảnh xuất ra
    
    // 2. Validation chặt chẽ
    if (!selectedUserId) {
      toast.error("Vui lòng chọn nhân viên trước!");
      return;
    }
    if (!finalFile) {
      const msg = uploadMethod === "upload" 
        ? "Vui lòng chọn file ảnh chữ ký!" 
        : "Vui lòng vẽ chữ ký trước khi xác nhận!";
      toast.error(msg);
      return;
    }
    const ctx = offscreenCanvas.getContext('2d');
    const assignImage =  ctx.drawImage(canvasInstance.getCanvas(), 0, 0, 24, 8);
    try {
      setUploading(true);

    // 2. Vẽ lại chữ ký từ canvas gốc sang canvas mới


      let fileToUpload = signatureFileRef.current;
      // 3. Dự phòng: Nếu Ref chưa có, ép Canvas tạo file đồng bộ ngay lập tức
      if (!fileToUpload) {
        const dataUrl = offscreenCanvas.toDataURL("image/png");
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        fileToUpload = new File([blob], `sig_${Date.now()}.png`, { type: "image/png" });
      }

      const formData = new FormData();
      formData.append("userId", String(selectedUserId));
      formData.append("file", fileToUpload);
      formData.append("isActive", "1");

      // Gọi API
      await usersApi.uploadUserSignature(formData); 
      
      // 3. Phản hồi thành công và dọn dẹp UI
      toast.success("Cấp phát chữ ký số thành công!");
      
      // Đóng Modal và Reset toàn bộ state liên quan
      setShowAdminSignatureModal(false);
      setAdminUploadFile(null);
      setHandSignFile(null);
      setSelectedUserId(null); // Reset luôn user đã chọn để tránh nhầm lẫn lần sau
      
      // Reset canvas và ref
      canvasInstance.clear();
      signatureFileRef.current = null;

      if (sigCanvas.current) {
        sigCanvas.current.clear(); // Xóa trắng canvas vẽ tay
      }
  
    } catch (error: any) {
      // 4. Xử lý lỗi chi tiết từ Backend
      console.error("Upload Error:", error);
      const serverError = error.response?.data?.message;
      
      // Hiển thị lỗi cụ thể (ví dụ: "File quá lớn", "Định dạng không hỗ trợ")
      toast.error(
        Array.isArray(serverError) 
          ? serverError[0] 
          : (serverError || "Hệ thống trục trặc, vui lòng thử lại sau")
      );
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

  return (
    <div className="min-h-screen bg-[#0b1422] text-slate-200 p-4 md:p-10">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* HEADER SECTION - FULL WIDTH */}
        <div className="flex flex-col md:flex-row items-center gap-6 bg-gray-900/40 p-8 rounded-2xl border border-white/5 shadow-2xl">
          <div className="relative">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-700 flex items-center justify-center shadow-lg transform rotate-3">
              <User className="text-white w-12 h-12 -rotate-3" />
            </div>
            <div className="absolute -bottom-2 -right-2 bg-emerald-500 w-6 h-6 rounded-full border-4 border-[#0b1422]"></div>
          </div>
          <div className="text-center md:text-left flex-1">
            <h1 className="text-3xl font-bold text-white tracking-tight">{user.username}</h1>
            <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-2">
              <span className="px-3 py-1 rounded-full bg-sky-500/10 text-sky-400 text-xs font-bold uppercase border border-sky-500/20">
              {user.role === "ADMIN"   ? "Quản trị viên" : user.role === "MOD"? "Kiểm duyệt viên" : "người dùng"}
              </span>
              <span className="flex items-center gap-1 text-gray-400 text-sm">
                <MapPin size={14} /> {user.unitName}
              </span>
            </div>
          </div>
          <button type="button" 
            onClick={logout}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all text-sm font-semibold border border-red-500/20"
          >
            <LogOut size={16} /> Đăng xuất
          </button>
        </div>

        {/* MAIN GRID CONTENT */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* LEFT COLUMN: BASIC INFO & SECURITY */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* PROFILE DETAILS CARD */}
            <div className="bg-gray-900/60 border border-white/10 rounded-2xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <User size={18} className="text-sky-400" /> Thông tin tài khoản
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <p className="text-gray-500 text-xs uppercase font-bold tracking-wider">Mã định danh (ID)</p>
                  <p className="text-white font-mono bg-white/5 p-2 rounded border border-white/5">{user.id}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-gray-500 text-xs uppercase font-bold tracking-wider">Đơn vị công tác</p>
                  <p className="text-white p-2">{user.unitName}</p>
                </div>
              </div>
            </div>

            {/* SECURITY CARD */}
            <div className={`rounded-2xl p-6 border transition-colors ${
              user.forceChangePassword ? "bg-red-900/20 border-red-500/30" : "bg-gray-900/60 border-white/10"
            }`}>
              <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <Shield size={18} className="text-sky-400" /> Trạng thái bảo mật
              </h3>
              
              {!security ? (
                <p className="text-sm text-gray-500 italic">Dữ liệu bảo mật đang được cập nhật...</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-black/20 rounded-xl border border-white/5">
                    <div className="flex items-center gap-2 text-gray-400 text-xs mb-2">
                      <Clock size={14} /> Đăng nhập cuối
                    </div>
                    <p className="text-sm text-white">{security.lastLoginAt ? new Date(security.lastLoginAt).toLocaleDateString("vi-VN") : "—"}</p>
                  </div>
                  <div className="p-4 bg-black/20 rounded-xl border border-white/5">
                    <div className="flex items-center gap-2 text-gray-400 text-xs mb-2">
                      <Globe size={14} /> Địa chỉ IP
                    </div>
                    <p className="text-sm text-white font-mono">{security.lastLoginIp || "Chưa ghi nhận"}</p>
                  </div>
                  <div className="p-4 bg-black/20 rounded-xl border border-white/5">
                    <div className="flex items-center gap-2 text-gray-400 text-xs mb-2">
                      <Key size={14} /> Đổi mật khẩu
                    </div>
                    <p className="text-sm text-white">{security.lastPasswordChangeAt ? new Date(security.lastPasswordChangeAt).toLocaleDateString("vi-VN") : "Lâu rồi"}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: QR & QUICK ACTIONS */}
          <div className="space-y-6">
            {/* QUICK ACTIONS CARD */}
            <div className="bg-gray-900/60 border border-white/10 rounded-2xl p-4 space-y-2">
              <p className="text-gray-500 text-[10px] uppercase font-black mb-3 px-2 tracking-widest">Thao tác nhanh</p>
              
              <button type="button"
                onClick={() => navigate("/change-password")}
                className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-sky-500/10 group transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-sky-500/20 flex items-center justify-center text-sky-400 group-hover:scale-110 transition-transform">
                    <Key size={16} />
                  </div>
                  <span className="text-sm font-medium">Đổi mật khẩu</span>
                </div>
                <ChevronRight size={16} className="text-gray-600 group-hover:text-sky-400" />
              </button>

              {user.role === "ADMIN" && (
                <>
                  <button type="button"
                    onClick={() => navigate("/admin/users")}
                    className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-indigo-500/10 group transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                        <UserCog size={16} />
                      </div>
                      <span className="text-sm font-medium">Quản lý người dùng</span>
                    </div>
                    <ChevronRight size={16} className="text-gray-600 group-hover:text-indigo-400" />
                  </button>

                  <button type="button"
                    onClick={handleOpenAdminModal}
                    className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-amber-500/10 group transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                        <Key size={16} />
                      </div>
                      <span className="text-sm font-medium">Cấp phát chữ ký số</span>
                    </div>
                    <ChevronRight size={16} className="text-gray-600 group-hover:text-amber-400" />
                  </button>

                  <button type="button"
                    onClick={() => setShowLogs(true)}
                    className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-emerald-500/10 group transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                        <Clock size={16} />
                      </div>
                      <span className="text-sm font-medium">Xem nhật ký hệ thống</span>
                    </div>
                    <ChevronRight size={16} className="text-gray-600 group-hover:text-emerald-400" />
                  </button>

                {showAdminSignatureModal && (
                 <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
                 <div className="bg-[#111827] w-full max-w-lg rounded-[2.5rem] border border-white/10 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
                   
                   {/* Header: Thanh lịch hơn với gradient nhẹ */}
                   <div className="px-8 py-6 border-b border-white/5 flex justify-between items-center bg-gradient-to-r from-amber-500/10 to-transparent">
                     <h3 className="text-lg font-bold text-amber-500 flex items-center gap-3">
                       <div className="p-2 rounded-lg bg-amber-500/20">
                         <Shield size={20} />
                       </div>
                       Cấp phát chữ ký số
                     </h3>
                     <button type="button" 
                       onClick={() => setShowAdminSignatureModal(false)} 
                       className="p-2 rounded-full hover:bg-white/10 text-gray-500 hover:text-white transition-colors"
                     >
                       <X size={20} />
                     </button>
                   </div>
               
                   <div className="p-8 space-y-6">
                     {/* Bước 1: Chọn đối tượng */}
                     <div className="space-y-3">
                       <label className="text-[10px] font-black text-amber-500/60 uppercase tracking-[0.2em] ml-1">
                         Nhân sự tiếp nhận
                       </label>
                       <div className="relative group">
                         <select 
                           value={selectedUserId || ""}
                           onChange={(e) => setSelectedUserId(Number(e.target.value))}
                           className="w-full bg-white/[0.03] border border-white/10 rounded-2xl p-4 text-sm text-white appearance-none outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500/40 transition-all hover:bg-white/[0.05]"
                         >
                           <option value="" disabled className="bg-[#111827]">-- Chọn người dùng --</option>
                           {users?.filter(u => u.unit.type !== "TRUNG_DOI") // Lọc bỏ những người thuộc cấp Trung đội
                           .map(u => (
                             <option key={u.id} value={u.id} className="bg-[#111827]">
                               {u.username} — {u.unit?.name || "Cơ quan"}
                             </option>
                           ))}
                         </select>
                         <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 group-hover:text-amber-500 transition-colors pointer-events-none" />
                       </div>
                     </div>
               
                     {/* Bước 2: Phương thức xác thực */}
                     <div className="space-y-4">
                       <div className="flex justify-between items-end">
                         <label className="text-[10px] font-black text-amber-500/60 uppercase tracking-[0.2em] ml-1">
                           Hình thức chữ ký
                         </label>
                         <div className="flex bg-white/[0.03] p-1 rounded-xl border border-white/10">
                           <button type="button"
                             onClick={() => { setUploadMethod("upload"); setAdminUploadFile(null); }}
                             className={`flex items-center gap-2 px-4 py-1.5 text-[11px] font-bold rounded-lg transition-all ${uploadMethod === "upload" ? "bg-amber-600 text-white shadow-lg shadow-amber-900/40" : "text-gray-500 hover:text-gray-300"}`}
                           >
                             <Upload size={14} /> TẢI LÊN FILE
                           </button>
                           <button type="button"
                             onClick={() => { setUploadMethod("draw"); setAdminUploadFile(null); }}
                             className={`flex items-center gap-2 px-4 py-1.5 text-[11px] font-bold rounded-lg transition-all ${uploadMethod === "draw" ? "bg-amber-600 text-white shadow-lg shadow-amber-900/40" : "text-gray-500 hover:text-gray-300"}`}
                           >
                             <Edit3 size={14} /> KÝ TƯƠI
                           </button>
                         </div>
                       </div>
               
                       {/* Khung nội dung thay đổi linh hoạt */}
                       <div className="relative min-h-[20rem] w-full rounded-2xl overflow-hidden border-2 border-dashed border-white/10 bg-white/[0.02]">
                         {uploadMethod === "upload" ? (
                           <div className="absolute inset-0 flex flex-col items-center justify-center p-6 group cursor-pointer">
                            {adminUploadFile ? (
                            // Hiển thị ảnh đã chọn để người dùng xem trước
                              <img 
                                src={URL.createObjectURL(adminUploadFile)} 
                                className="h-full object-contain" 
                                alt="Preview" 
                              />
                            ) : (
                              // Hiện icon upload nếu chưa có file
                              <>
                                <input 
                               type="file" 
                               accept="image/*"
                               className="absolute inset-0 opacity-0 cursor-pointer z-10" 
                               onChange={(e) => setAdminUploadFile(e.target.files?.[0] || null)}
                             />
                                
                                <p>Kéo thả hoặc nhấp để chọn ảnh</p>
                              </>
                            )}
                             
                             <div className="p-4 rounded-full bg-amber-500/5 group-hover:bg-amber-500/10 transition-colors mb-3">
                               <Upload className="text-gray-500 group-hover:text-amber-500 transition-colors" size={28} />
                             </div>
                             
                             <p className="text-[10px] text-gray-600 mt-1 uppercase">PNG, JPG (Nền trong suốt càng tốt)</p>
                           </div>
                         ) : (
                           <div className="flex flex-col h-auto">
                             <div className="flex justify-between items-center px-4 py-2 bg-white/5 border-b border-white/5">
                               <span className="text-[10px] text-gray-500 font-bold italic">Sử dụng chuột hoặc bút cảm ứng</span>
                               <button type="button" onClick={clearDrawing} className="p-1 hover:bg-red-500/10 rounded text-red-400 transition-colors">
                                  <Trash2 size={14} />
                               </button>
                             </div>
                             <div className="bg-white flex-1 w-full h-auto">
                               <SignatureCanvas
                                 ref={sigCanvas}
                                 penColor="black"
                                 canvasProps={{ className: "w-full h-auto min-h-[15rem] cursor-crosshair" }}
                                 onEnd={handleSaveDrawing}
                               />
                             </div>
                           </div>
                         )}
                       </div>
               
                       {/* Preview trạng thái đã chọn */}
                       {adminUploadFile && (
                         <div className="flex items-center gap-3 p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl animate-in slide-in-from-top-2">
                             <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-500">
                               <CheckCircle size={18} />
                             </div>
                             <div className="flex-1 overflow-hidden">
                               <p className="text-[10px] text-emerald-500 font-black uppercase tracking-widest">Sẵn sàng</p>
                               <p className="text-xs text-emerald-100 truncate">{adminUploadFile.name || "Chữ ký từ bảng vẽ"}</p>
                             </div>
                             <button type="button" onClick={() => { setAdminUploadFile(null); if(uploadMethod === 'draw') clearDrawing(); }} className="text-gray-500 hover:text-white p-2">✕</button>
                         </div>
                       )}
                     </div>
               
                     {/* Footer Action */}
                     <div className="pt-2">
                     <button
                        type="button"
                        onClick={handleAdminUpload}
                        disabled={loading} // Chỉ khóa khi đang trong quá trình upload
                        className={`w-full py-3 rounded-lg font-bold transition-all ${
                          loading 
                            ? "bg-gray-600 cursor-not-allowed" 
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

            {/* QR CODE CARD */}
            <div className="bg-gradient-to-b from-gray-800 to-gray-900 border border-white/10 rounded-2xl p-6 flex flex-col items-center text-center shadow-xl">
              <div className="bg-white p-3 rounded-2xl shadow-inner mb-4">
                <QRCode value={qrData} size={140} />
              </div>
              <h4 className="text-white font-bold">QR Định danh</h4>
              <p className="text-xs text-gray-400 mt-1 px-4">Sử dụng để xác minh nhanh đơn vị và quyền hạn</p>
            </div>

          </div>
        </div>

        {/* MODAL AUDIT LOG (Giữ nguyên logic của bạn nhưng tối ưu CSS) */}
        {showLogs && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-[#0f172a] w-full max-w-4xl max-h-[85vh] rounded-3xl border border-white/10 shadow-2xl flex flex-col overflow-hidden">
              <div className="flex items-center justify-between px-8 py-5 border-b border-white/5 bg-white/5">
                <div>
                  <h3 className="text-xl font-bold text-white">Nhật ký quản lý</h3>
                  <p className="text-xs text-sky-400 font-medium">Lịch sử tác động hệ thống</p>
                </div>
                <button type="button" 
                  onClick={() => setShowLogs(false)}
                  className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="p-6 overflow-auto">
                {loadingLogs ? (
                  <div className="py-20 text-center animate-pulse text-gray-500">Đang truy xuất dữ liệu...</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-gray-400 uppercase text-[10px] font-black tracking-widest border-b border-white/5">
                        <tr>
                          <th className="px-4 py-3">#</th>
                          <th className="px-4 py-3">Hành động</th>
                          <th className="px-4 py-3">Chi tiết nội dung</th>
                          <th className="px-4 py-3 text-right">Thời điểm</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {pagedLogs.map((log, index) => (
                          <tr key={log.id} className="hover:bg-white/5 transition-colors group">
                            <td className="px-4 py-4 text-gray-500">{(page - 1) * pageSize + index + 1}</td>
                            <td className="px-4 py-4">
                              <span className="px-2 py-1 rounded bg-sky-500/10 text-sky-400 font-bold text-[11px] border border-sky-500/20">
                                {log.action}
                              </span>
                            </td>
                            <td className="px-4 py-4 text-gray-300 max-w-md truncate">{log.description}</td>
                            <td className="px-4 py-4 text-right text-gray-500 font-mono text-xs">
                              {new Date(log.createdAt).toLocaleString("vi-VN")}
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
      </div>
    </div>
  );
}

