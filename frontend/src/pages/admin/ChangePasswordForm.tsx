import { useState } from "react";
import { Lock, KeyRound, Eye, EyeOff, AlertCircle, ShieldCheck, Loader2, ArrowLeft } from "lucide-react";
import authApi from "../../api/authApi";
import { toast } from "react-toastify";
import { Navigate, useNavigate } from "react-router-dom";

export const ChangePasswordForm = () => {
  // 1. Quản lý trạng thái Loading và Mật khẩu
  const [loading, setLoading] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    // 2. Validation độ dài mật khẩu ở phía Client
    if (newPassword.length < 6) {
      setError("Mật khẩu mới phải có ít nhất 6 ký tự.");
      return;
    }

    // if (oldPassword === newPassword) {
    //   setError("Mật khẩu mới không được trùng với mật khẩu cũ.");
    //   return;
    // }

    setLoading(true); // Bắt đầu trạng thái loading
    await toast.promise(authApi.changePassword({ oldPassword, newPassword }), {
      pending: "Đang xác thực thông tin...",
      success: "Đổi mật khẩu thành công!",
      error: {
        render({ data }: any) {
          return data?.response?.data?.message || "Lỗi hệ thống, vui lòng thử lại.";
        },
      },
    });

    setOldPassword("");
    setNewPassword("");
    setTimeout(() => navigate("/login"), 2000);
  };
  return (
    <>
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate("/profile")}
          className="
        flex h-10 w-10 items-center justify-center
        rounded-xl

        bg-white dark:bg-slate-900
        border border-slate-200 dark:border-slate-700

        text-slate-700 dark:text-slate-200

        hover:bg-slate-100
        dark:hover:bg-slate-800

        transition-all
      "
        >
          <ArrowLeft size={20} />
        </button>

        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Đổi mật khẩu</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Cập nhật mật khẩu để tăng cường bảo mật tài khoản.</p>
        </div>
      </div>

      {/* Card */}
      <div
        className="
      mx-auto
      w-full
      max-w-lg

      overflow-hidden

      rounded-3xl

      border
      border-slate-200
      dark:border-slate-700

      bg-white
      dark:bg-slate-900

      shadow-xl

      transition-colors
    "
      >
        {/* Banner */}
        <div
          className="
        bg-gradient-to-r
        from-sky-600
        via-blue-600
        to-indigo-600

        px-6
        py-8

        text-center
        text-white
      "
        >
          <div
            className="
          mx-auto
          mb-4

          flex
          h-16
          w-16
          items-center
          justify-center

          rounded-2xl

          bg-white/20
          backdrop-blur
        "
          >
            <ShieldCheck size={32} />
          </div>

          <h2 className="text-2xl font-bold">Đổi mật khẩu</h2>

          <p className="mt-2 text-sm text-blue-100">Hãy sử dụng mật khẩu đủ mạnh để bảo vệ tài khoản.</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-8">
          {/* Error */}
          {error && (
            <div
              className="
            flex items-start gap-3

            rounded-xl

            border
            border-red-300
            dark:border-red-500/40

            bg-red-50
            dark:bg-red-500/10

            p-4

            text-red-700
            dark:text-red-300
          "
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />

              <p className="text-sm">{error}</p>
            </div>
          )}

          {/* Password cũ */}
          <div className="space-y-2">
            <label
              className="
            ml-1

            text-xs

            font-semibold

            uppercase

            tracking-wider

            text-slate-500
            dark:text-slate-400
          "
            >
              Mật khẩu hiện tại
            </label>

            <div className="relative">
              <KeyRound
                size={18}
                className="
              absolute
              left-3
              top-1/2
              -translate-y-1/2

              text-slate-400
            "
              />

              <input
                type={showOld ? "text" : "password"}
                disabled={loading}
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="••••••••"
                className="
              w-full

              rounded-xl

              border
              border-slate-300
              dark:border-slate-700

              bg-slate-50
              dark:bg-slate-950

              py-3
              pl-10
              pr-12

              text-slate-900
              dark:text-white

              placeholder:text-slate-400

              outline-none

              focus:border-sky-500
              focus:ring-4
              focus:ring-sky-500/20

              transition-all

              disabled:opacity-60
            "
              />

              <button
                type="button"
                onClick={() => setShowOld(!showOld)}
                className="
              absolute
              right-3
              top-1/2
              -translate-y-1/2

              text-slate-400
              hover:text-slate-700
              dark:hover:text-white
            "
              >
                {showOld ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Password mới */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                className="
              ml-1

              text-xs

              font-semibold

              uppercase

              tracking-wider

              text-slate-500
              dark:text-slate-400
            "
              >
                Mật khẩu mới
              </label>

              <span className={`text-xs ${newPassword.length > 0 && newPassword.length < 6 ? "text-red-500" : "text-slate-400"}`}>Tối thiểu 6 ký tự</span>
            </div>

            <div className="relative">
              <Lock
                size={18}
                className="
              absolute
              left-3
              top-1/2
              -translate-y-1/2

              text-slate-400
            "
              />

              <input
                type={showNew ? "text" : "password"}
                disabled={loading}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Nhập mật khẩu mới"
                className="
              w-full

              rounded-xl

              border
              border-slate-300
              dark:border-slate-700

              bg-slate-50
              dark:bg-slate-950

              py-3
              pl-10
              pr-12

              text-slate-900
              dark:text-white

              placeholder:text-slate-400

              outline-none

              focus:border-emerald-500
              focus:ring-4
              focus:ring-emerald-500/20

              transition-all

              disabled:opacity-60
            "
              />

              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="
              absolute
              right-3
              top-1/2
              -translate-y-1/2

              text-slate-400
              hover:text-slate-700
              dark:hover:text-white
            "
              >
                {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className={`
          flex
          w-full
          items-center
          justify-center
          gap-2

          rounded-xl

          py-3.5

          font-semibold

          transition-all

          ${
            loading
              ? `
                  cursor-not-allowed

                  bg-slate-200
                  dark:bg-slate-800

                  text-slate-500
                `
              : `
                  bg-sky-600
                  hover:bg-sky-700

                  text-white

                  shadow-lg
                  hover:shadow-sky-500/20
                `
          }
        `}
          >
            {loading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Đang xử lý...
              </>
            ) : (
              <>
                <ShieldCheck size={20} />
                Cập nhật mật khẩu
              </>
            )}
          </button>
        </form>
      </div>
    </>
  );
};
