import { useState } from "react";
import authApi from "../api/authApi";
import { useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import toast from "react-hot-toast";


export default function ChangePassword() {
  const navigate = useNavigate();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await authApi.changePassword({
  oldPassword,
  newPassword,
});

toast.success("Đổi mật khẩu thành công. Vui lòng đăng nhập lại.");
authApi.logout();
navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Lỗi đổi mật khẩu");
      setMsg("");
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-white rounded-xl shadow p-6">
      <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
        <Lock className="w-6 h-6" /> Đổi mật khẩu
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="text-red-600">{error}</p>}
        {msg && <p className="text-green-600">{msg}</p>}

        <div>
          <label className="block mb-1">Mật khẩu cũ</label>
          <input
            type="password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            className="w-full border px-3 py-2 rounded"
            required
          />
        </div>

        <div>
          <label className="block mb-1">Mật khẩu mới</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full border px-3 py-2 rounded"
            required
          />
        </div>

        <button className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
          Đổi mật khẩu
        </button>
      </form>
    </div>
  );
}
