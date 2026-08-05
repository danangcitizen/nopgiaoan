import { useEffect, useState } from "react";
import authApi from "../../api/authApi";
import { ArrowLeft, CheckCircle, X, Shield, Upload, Eye, ShieldCheck, ShieldX, KeyRound, Keyboard, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import digitalSignatureApi from "../../api/digitalSignatureApi";
import formatSignatureUrl from "../../api/digitalSignatureApi";

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  // Thêm state này vào bên trong component AdminUsers, cùng nơi với các useState khác
  const [selectedSignatureUrl, setSelectedSignatureUrl] = useState<string | null>(null);
  const [pinInfoModal, setPinInfoModal] = useState<{
    open: boolean;
    hasPinSet?: boolean;
    updatedAt?: string;
  }>({ open: false });
  const [resetPasswordUserId, setResetPasswordUserId] = useState<number | null>(null);
  const [resetPasswordLoading, setResetPasswordLoading] = useState(false);

  const loadUsers = async () => {
    try {
      const res = await authApi.findAll();
      console.log("Full sample user[0]:", res.data);

      setUsers(res.data);
      setLoading(false);
    } catch (error) {
      console.error("Lỗi khi tải danh sách user:", error);
    }
  };

  const resetPassword = async () => {
    if (!resetPasswordUserId) return;

    try {
      setResetPasswordLoading(true);

      await authApi.resetPassword(resetPasswordUserId);

      toast.success("Đã reset mật khẩu thành công (123456)");

      setResetPasswordUserId(null);
      loadUsers();
    } catch (err) {
      console.error("Lỗi khi reset mật khẩu:", err);
      toast.error("Reset mật khẩu thất bại");
    } finally {
      setResetPasswordLoading(false);
    }
  };

  const handleOpenSignatureModal = async (userId: number) => {
    try {
      // 1. Gọi API lấy thông tin chữ ký đang hoạt động của người dùng
      const res = await digitalSignatureApi.getPinInfo(userId);

      setSelectedSignatureUrl(res.data?.imagePath);
    } catch (error: any) {
      console.error("Lỗi chi tiết khi lấy chữ ký số:", error);
      toast.error("Lỗi hệ thống khi lấy thông tin chữ ký!");
    }
  };

  // Gọi API reset PIN — xóa pinHash để user đặt lại PIN mới
  const resetPin = (userId: number) => {
    const toastId = toast(
      ({ closeToast }) => (
        <div>
          <p className="mb-2 font-medium">Bạn có chắc muốn reset mã PIN của tài khoản này?</p>
          <div className="flex gap-2 justify-end">
            <button
              onClick={async () => {
                closeToast();
                try {
                  await digitalSignatureApi.resetPin(userId);
                  toast.success("Đã reset mã PIN");
                  loadUsers();
                } catch (err) {
                  console.error(err);
                  toast.error("Reset mã PIN thất bại");
                }
              }}
              className="px-3 py-1 rounded-md bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
            >
              Xác nhận
            </button>
            <button onClick={closeToast} className="px-3 py-1 rounded-md bg-slate-200 dark:bg-gray-700 text-xs font-semibold">
              Hủy
            </button>
          </div>
        </div>
      ),
      {
        autoClose: false,
        closeOnClick: false,
        closeButton: false,
      }
    );
  };

  const deleteSignature = (userId: number) => {
    toast(
      ({ closeToast }) => (
        <div>
          <p className="mb-2 font-medium">Bạn có chắc muốn gỡ chữ ký của tài khoản này?</p>
          <div className="flex gap-2 justify-end">
            <button
              onClick={async () => {
                closeToast(); // Đóng thông báo confirm ngay lập tức
                try {
                  await digitalSignatureApi.deleteSignature(userId);
                  toast.success("Đã gỡ chữ ký thành công.");
                  
                  // Load lại danh sách user
                  loadUsers();
                } catch (error: any) {
                  console.error(error);
                  const errorMsg = error?.response?.data?.message || "Gỡ chữ ký thất bại.";
                  toast.error(errorMsg);
                }
              }}
              className="px-3 py-1 rounded-md bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
            >
              Xác nhận
            </button>
            <button 
              onClick={closeToast} 
              className="px-3 py-1 rounded-md bg-slate-200 dark:bg-gray-700 text-xs font-semibold"
            >
              Hủy
            </button>
          </div>
        </div>
      ),
      {
        autoClose: false,
        closeOnClick: false,
        closeButton: false,
      }
    );
  };
  
  useEffect(() => {
    loadUsers();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b1422] flex items-center justify-center">
        <div className="text-gray-400">Đang tải danh sách người dùng…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-[#0b1422] p-4 sm:p-6 transition-colors">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* ===== HEADER ===== */}
        <div className="flex items-center gap-3 mb-6 flex-wrap">
          <button onClick={() => navigate("/profile")} className="text-2xl font-bold text-slate-800 dark:text-white">
            <ArrowLeft />
          </button>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-white">Quản lý người dùng</h1>
          <p className="text-sm text-slate-500 dark:text-gray-400 w-full sm:w-auto ml-11 sm:ml-0">Quản lý tài khoản, quyền truy cập và bảo mật</p>
        </div>

        {/* ===== TABLE ===== */}
        <div
          className="
        bg-white/80 dark:bg-gray-900/80 backdrop-blur
        border border-slate-200 dark:border-white/10
        rounded-xl overflow-hidden overflow-x-auto
        transition-colors
      "
        >
          <table className="w-full text-xs sm:text-sm">
            <thead className="bg-slate-100/80 dark:bg-gray-800/80 text-slate-600 dark:text-gray-300">
              <tr>
                <th className="px-2 sm:px-4 py-3 text-left">ID</th>
                <th className="px-2 sm:px-4 py-3 text-left">Tài khoản</th>
                <th className="px-2 sm:px-4 py-3 text-left hidden md:table-cell">Đơn vị</th>
                <th className="px-2 sm:px-4 py-3 text-left">Quyền</th>
                <th className="px-2 sm:px-4 py-3 text-left hidden sm:table-cell">Trạng thái</th>
                <th className="px-2 sm:px-4 py-3 text-left hidden lg:table-cell">Chữ ký</th>
                {/* 🆕 Cột PIN */}
                <th className="px-2 sm:px-4 py-3 text-left hidden lg:table-cell">PIN</th>
                <th className="px-2 sm:px-4 py-3 text-center">Hành động</th>
              </tr>
            </thead>

            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-slate-200 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition">
                  <td className="px-2 sm:px-4 py-3 text-slate-400 dark:text-gray-400">{u.id}</td>
                  <td className="px-2 sm:px-4 py-3 text-slate-800 dark:text-white font-medium">
                    {u.username}
                    <div className="text-[11px] text-slate-400 dark:text-gray-400 md:hidden">{u.unit?.name || "—"}</div>
                  </td>
                  <td className="px-2 sm:px-4 py-3 text-slate-600 dark:text-gray-300 hidden md:table-cell">{u.unit?.name || "—"}</td>

                  {/* ROLE */}
                  <td className="px-2 sm:px-4 py-3">
                    <span
                      className={`px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-semibold whitespace-nowrap
          ${
            u.role === "ADMIN"
              ? "bg-red-500/10 dark:bg-red-600/20 text-red-600 dark:text-red-400"
              : u.role === "MOD"
              ? "bg-yellow-500/10 dark:bg-yellow-600/20 text-yellow-700 dark:text-yellow-300"
              : "bg-sky-500/10 dark:bg-sky-600/20 text-sky-600 dark:text-sky-300"
          }
        `}
                    >
                      {u.role}
                    </span>
                  </td>

                  {/* STATUS (Mật khẩu) */}
                  <td className="px-2 sm:px-4 py-3 hidden sm:table-cell">
                    {u.forceChangePassword ? (
                      <span className="px-3 py-1 rounded-full text-xs bg-orange-500/10 dark:bg-orange-600/20 text-orange-600 dark:text-orange-400 font-semibold whitespace-nowrap">
                        Cần đổi mật khẩu
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full text-xs bg-emerald-500/10 dark:bg-green-600/20 text-emerald-600 dark:text-green-400 font-semibold whitespace-nowrap">Bình thường</span>
                    )}
                  </td>

                  {/* Cột hiển thị trạng thái phôi chữ ký số */}
                  <td className="px-2 sm:px-4 py-3 hidden lg:table-cell">
                    {u.digitalSignature?.imagePath ? (
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-semibold bg-emerald-500/10 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/20">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                          Có
                        </span>

                        <button
                          onClick={() => handleOpenSignatureModal(u.id)}
                          className="p-1.5 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 bg-blue-500/5 hover:bg-blue-500/10 rounded-lg transition duration-200 flex items-center justify-center"
                          title="Xem nhanh phôi chữ ký số"
                        >
                          <Eye size={16} />
                        </button>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-semibold bg-rose-500/10 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-300 dark:border-rose-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 dark:bg-rose-400" />
                        Chưa có
                      </span>
                    )}
                  </td>

                  {/* 🆕 Cột PIN — chỉ hiển thị trạng thái, KHÔNG hiển thị giá trị PIN gốc vì đã bị hash */}
                  <td className="px-2 sm:px-4 py-3 hidden lg:table-cell">
                    {u.hasPin ? (
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-semibold bg-emerald-500/10 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/20">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                          Đã đặt
                        </span>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-semibold bg-rose-500/10 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-300 dark:border-rose-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 dark:bg-rose-400" />
                        Chưa có
                      </span>
                    )}
                  </td>

                  {/* ACTION */}
                  <td className="px-2 sm:px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        title="Reset mật khẩu"
                        onClick={() => setResetPasswordUserId(u.id)}
                        className="
    px-2 sm:px-3 py-1.5
    rounded-lg
    bg-red-500/10
    dark:bg-red-500/20
    text-red-600
    dark:text-red-400
    hover:bg-red-600
    hover:text-white
    transition-all
    duration-200
    text-[10px]
    sm:text-[11px]
    font-semibold
    whitespace-nowrap
    active:scale-95
  "
                      >
                        <KeyRound size={14} />
                      </button>

                      {/* 🆕 Nút Reset mã PIN */}
                      {u.hasPin ? (
                        <button
                          title="Reset PIN"
                          onClick={() => resetPin(u.id)}
                          className="px-2 sm:px-3 py-1.5 rounded-lg bg-amber-500/10 dark:bg-amber-600/20 text-amber-600 dark:text-amber-300 hover:bg-amber-600 hover:text-white transition text-[10px] sm:text-[11px] font-bold whitespace-nowrap"
                        >
                          <Keyboard size={14} />
                        </button>
                      ) : (
                        <></>
                      )}

                      {/* 🆕 Nút gỡ chữ ký */}
                      {u.digitalSignature ? (
                        <button
                          title="Gỡ chữ ký"
                          onClick={() => deleteSignature(u.id)}
                          className="px-2 sm:px-3 py-1.5 rounded-lg bg-pink-500/10 dark:bg-pink-600/20 text-pink-600 dark:text-pink-300 hover:bg-pink-600 hover:text-white transition text-[10px] sm:text-[11px] font-bold whitespace-nowrap"
                        >
                          <Trash2 size={14} />
                        </button>
                      ) : (
                        <></>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {users.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-6 text-center text-slate-400 dark:text-gray-400">
                    Không có người dùng nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 🔍 MODAL XEM NHANH CHỮ KÝ SỐ */}
      {selectedSignatureUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 dark:bg-black/60 backdrop-blur-sm transition-all duration-300">
          <div className="relative w-full max-w-sm min-h-60 overflow-hidden rounded-xl bg-white dark:bg-[#131926] border border-slate-200 dark:border-white/5 shadow-2xl flex flex-col animate-in fade-in zoom-in-95 duration-150">
            {/* HEADER MODAL */}
            <div className="flex items-center justify-between p-4 pb-0">
              <div className="flex items-center gap-2">
                <div className="p-1 rounded-md bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-500 flex items-center justify-center">
                  <ShieldCheck size={16} />
                </div>
                <h3 className="text-xs font-bold text-amber-600 dark:text-amber-500 tracking-wide uppercase">Thông tin chữ ký số</h3>
              </div>

              <button
                onClick={() => setSelectedSignatureUrl(null)}
                className="rounded-lg p-1 text-slate-400 dark:text-gray-500 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-700 dark:hover:text-white transition-colors flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            {/* BODY MODAL */}
            <div className="p-4 space-y-3">
              <div className="space-y-0.5">
                <label className="text-[9px] font-black text-amber-600/70 dark:text-amber-500/60 uppercase tracking-[0.2em] ml-0.5">Hình thức chữ ký</label>
                <p className="text-[11px] text-slate-500 dark:text-gray-400 pl-0.5">Phôi mẫu chữ ký số đang hoạt động của tài khoản.</p>
              </div>

              <div className="relative w-full h-auto rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-white flex items-center justify-center p-4">
                <img
                  src={selectedSignatureUrl}
                  alt="Mẫu chữ ký số người dùng"
                  className="w-auto h-auto max-h-[10rem] max-w-full object-contain transition-transform duration-300 hover:scale-102"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='150' viewBox='0 0 400 150'><rect width='100%' height='100%' fill='%230b0f19'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='14' font-weight='bold' fill='%23f43f5e'>Khong tim thay phoi ky</text></svg>";
                  }}
                />
              </div>

              {/* BUTTON FOOTER */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedSignatureUrl(null)}
                  className="w-full py-2 rounded-lg font-bold transition-all bg-gradient-to-r from-orange-600 to-indigo-600 hover:from-orange-500 hover:to-indigo-500 active:scale-95 text-white text-[11px] tracking-wide uppercase"
                >
                  ĐÓNG HỘP THOẠI
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <AlertDialog
        open={resetPasswordUserId !== null}
        onOpenChange={(open) => {
          if (!open) setResetPasswordUserId(null);
        }}
      >
        <AlertDialogContent className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-slate-900 dark:text-white">Reset mật khẩu?</AlertDialogTitle>

            <AlertDialogDescription className="text-slate-600 dark:text-slate-400">
              Mật khẩu của tài khoản này sẽ được đặt lại về mặc định:
              <span className="font-bold text-red-500"> 123456</span>
              <br />
              <br />
              Người dùng sẽ phải đăng nhập bằng mật khẩu mới.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={resetPasswordLoading}>Hủy</AlertDialogCancel>

            <AlertDialogAction
              disabled={resetPasswordLoading}
              onClick={(e) => {
                e.preventDefault();
                resetPassword();
              }}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {resetPasswordLoading ? "Đang reset..." : "Reset mật khẩu"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
