import { useEffect, useState } from "react";
import authApi from "../../api/authApi";
import { ArrowLeft, CheckCircle, X, Shield, Upload } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [showAdminSignatureModal, setShowAdminSignatureModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [adminUploadFile, setAdminUploadFile] = useState<File | null>(null);
  const [usersList, setUsersList] = useState<any[]>([]); // Danh sách user để Admin chọn
  // Thêm dòng này vào khu vực khai báo State của bạn
  const [uploading, setUploading] = useState(false);

  const handleOpenAdminModal = async () => {
    // Tại đây bạn sẽ gọi API lấy danh sách user: authApi.getAllUsers()
    // setUsersList(response.data);
    setShowAdminSignatureModal(true);
  };

  const loadUsers = async () => {
    try {
      const res = await authApi.findAll();
      // 🕵️ CHÈN LOG Ở ĐÂY
      console.log("--- DEBUG DATA USERS ---");
      console.table(res.data.slice(0, 5)); // In 5 user đầu tiên dạng bảng để dễ soi field
      console.log("Full sample user[0]:", res.data[4]); 
      
      setUsers(res.data);
      setLoading(false);
    } catch (error) {
      console.error("Lỗi khi tải danh sách user:", error);
    }
  };

  const resetPassword = async (userId: number) => {
    if (!confirm("Reset mật khẩu user này về mặc định?")) return;
    await authApi.resetPassword(userId);
    alert("Đã reset mật khẩu (123456)");
    loadUsers(); // reload trạng thái
  };

  // Giả lập hàm lấy danh sách user khi Admin mở Modal
  const handleAdminUpload = async () => {
    if (!selectedUserId || !adminUploadFile) {
      toast.error("Vui lòng chọn người dùng và ảnh chữ ký!");
      return;
    }
  }
  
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
    <div className="min-h-screen bg-[#0b1422] p-6">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* ===== HEADER ===== */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate("/profile")}
            className="text-2xl font-bold text-white"
          >
            <ArrowLeft />
          </button>
          <h1 className="text-2xl font-bold text-white">
            Quản lý người dùng
          </h1>
          <p className="text-sm text-gray-400">
            Quản lý tài khoản, quyền truy cập và bảo mật
          </p>
        </div>

        {/* ===== TABLE ===== */}
        <div
          className="
            bg-gray-900/80 backdrop-blur
            border border-white/10
            rounded-xl overflow-hidden
          "
        >
          <table className="w-full text-sm">
            <thead className="bg-gray-800/80 text-gray-300">
              <tr>
                <th className="px-4 py-3 text-left">ID</th>
                <th className="px-4 py-3 text-left">Tài khoản</th>
                <th className="px-4 py-3 text-left">Đơn vị</th>
                <th className="px-4 py-3 text-left">Quyền</th>
                <th className="px-4 py-3 text-left">Trạng thái</th>
                <th className="px-4 py-3 text-left">Chữ ký</th> {/* Cột mới */}
                <th className="px-4 py-3 text-center">Hành động</th>
              </tr>
            </thead>

            <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-white/5 hover:bg-slate-800/60 transition">
                <td className="px-4 py-3 text-gray-400">{u.id}</td>
                <td className="px-4 py-3 text-white font-medium">{u.username}</td>
                <td className="px-4 py-3 text-gray-300">{u.unit?.name || "—"}</td>
                
                {/* ROLE */}
                <td className="px-4 py-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold
                    ${u.role === "ADMIN" ? "bg-red-600/20 text-red-400" : 
                      u.role === "MOD" ? "bg-yellow-600/20 text-yellow-300" : "bg-sky-600/20 text-sky-300"}
                  `}>
                    {u.role}
                  </span>
                </td>

                {/* STATUS (Mật khẩu) */}
                <td className="px-4 py-3">
                  {u.forceChangePassword ? (
                    <span className="px-3 py-1 rounded-full text-xs bg-orange-600/20 text-orange-400 font-semibold">
                      Cần đổi mật khẩu
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full text-xs bg-green-600/20 text-green-400 font-semibold">
                      Bình thường
                    </span>
                  )}
                </td>

                {/* SIGNATURE STATUS (Phần mới thêm) */}
                <td className="px-4 py-3">
                  {/* Kiểm tra an toàn qua dấu ?. vì digitalSignature có thể null */}
                  {u.digitalSignature?.signatureUrl ? (
                    <div className="flex items-center gap-2 text-emerald-400">
                      <CheckCircle size={14} />
                      <span className="text-xs font-medium">Đã cấp</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-slate-500 font-medium">
                      <X size={14} />
                      <span className="text-xs">Chưa có</span>
                    </div>
                  )}
                </td>

                {/* ACTION */}
                <td className="px-4 py-3 text-center">
                  <div className="flex items-center justify-center gap-2">
                   

                    {/* Nút Reset mật khẩu cũ */}
                    <button
                      onClick={() => resetPassword(u.id)}
                      className="px-3 py-1.5 rounded-lg bg-red-600/20 text-red-300 hover:bg-red-600 hover:text-white transition text-[11px] font-bold"
                    >
                      Reset Pass
                    </button>

                  
                  </div>
                </td>
              </tr>
            ))}

            {users.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-gray-400">
                  Không có người dùng nào
                </td>
              </tr>
            )}
          </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
