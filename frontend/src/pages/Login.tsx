import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import logo575 from "../images/logo575.webp";

export default function Login() {
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");

    try {
      await login({
        username,
        password,
      });
    } catch (err) {
      console.error(err);
      setError("Sai tài khoản hoặc mật khẩu.");
    }
  };

  return (
    <div className="relative  h-auto overflow-hidden bg-[#031a1b]">
      {/* ================= BACKGROUND ================= */}

      <div className="absolute inset-0">
        {/* Base */}
        <div className="absolute inset-0 bg-[#031a1b]" />

        {/* Aurora */}
        <div className="absolute left-[-10%] top-[-10%] w-[600px] h-[600px] rounded-full bg-cyan-500/20 blur-[180px]" />

        <div className="absolute right-[-5%] bottom-[-5%] w-[650px] h-[650px] rounded-full bg-emerald-500/20 blur-[180px]" />

        <div className="absolute left-1/2 top-1/2 w-[500px] h-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-400/10 blur-[140px]" />

        {/* Grid */}

        <div
          className="
          absolute
          inset-0
          opacity-[0.08]
          bg-[linear-gradient(rgba(255,255,255,.15)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.15)_1px,transparent_1px)]
          bg-[size:42px_42px]
          "
        />

        <div className="absolute inset-0 backdrop-blur-[1px]" />
      </div>

      <div className="relative z-10 min-h-screen flex flex-col">


        <header className="">
          <div className="flex flex-col items-center">
            <div className="relative">
              <div className="absolute -inset-5 rounded-full bg-cyan-400/20 blur-3xl" />

              <img src={logo575} alt="logo" className="relative w-24 h-24 object-contain" />
            </div>

            <h1 className="mt-5 text-center text-4xl font-bold uppercase text-white">HỆ THỐNG QUẢN LÝ GIÁO ÁN</h1>
          </div>
        </header>

        {/* ================= BODY ================= */}

        <main className="flex-1 flex items-center justify-center px-8 py-12">
          <div className="w-full max-w-7xl grid lg:grid-cols-[1fr_480px_1fr] items-center gap-10">
            {/* ================================================= */}

            {/* LEFT */}

            {/* ================================================= */}

            <div className="hidden lg:flex justify-end">
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-cyan-500/20 blur-[120px]" />

                {/* <img
                  src="/images/3d-book.webp"
                  alt="book"
                  className="
                    relative
                    w-[420px]
                    animate-float
                    drop-shadow-[0_30px_80px_rgba(34,211,238,.45)]
                    select-none
                  "
                /> */}

                <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-64 h-10 rounded-full bg-cyan-400/20 blur-2xl" />
              </div>
            </div>

            {/* ================================================= */}

            {/* LOGIN */}

            {/* ================================================= */}

            <div
              className="
              rounded-[32px]
              border-none
              bg-white/5
              backdrop-blur-3xl
              shadow-[0_20px_80px_rgba(0,0,0,.45)]
              p-10
              "
            >
              <div className="text-center">
                <h2 className="text-3xl font-bold text-white">Đăng nhập</h2>
              </div>

              {error && <div className="mt-8 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-red-200">{error}</div>}

              <form onSubmit={handleLogin} className="mt-8 space-y-6 border-none" >
                {" "}
                <div className="relative">
                  <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-cyan-300/70" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>

                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Tên đăng nhập"
                    autoComplete="username"
                    required
                    className="
                  w-full
                  rounded-2xl
                  border
                  border-white/10
                  bg-white/5
                  py-3.5
                  pl-12
                  pr-4
                  text-white
                  placeholder:text-slate-400
                  outline-none
                  transition
                  focus:border-cyan-400
                  focus:ring-4
                  focus:ring-cyan-400/20
                "
                  />
                </div>
                <div className="relative">
                  <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-cyan-300/70" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mật khẩu"
                    autoComplete="current-password"
                    required
                    className="
                  w-full
                  rounded-2xl
                  border
                  border-white/10
                  bg-white/5
                  py-3.5
                  pl-12
                  pr-12
                  text-white
                  placeholder:text-slate-400
                  outline-none
                  transition
                  focus:border-cyan-400
                  focus:ring-4
                  focus:ring-cyan-400/20
                "
                  />

                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-cyan-300 hover:text-white transition">
                    {showPassword ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a10.024 10.024 0 014.162-4.529m1.54-1.28A9.82 9.82 0 0112 5c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 4.514M9.88 9.88l4.24 4.24M3 3l18 18"
                        />
                      </svg>
                    )}
                  </button>
                </div>
                <button
                  type="submit"
                  className="
                w-full
                rounded-2xl
                bg-gradient-to-r
                from-cyan-500
                via-teal-500
                to-emerald-500
                py-3.5
                font-semibold
                text-white
                shadow-[0_0_35px_rgba(6,182,212,.35)]
                transition-all
                duration-300
                hover:scale-[1.02]
                hover:shadow-[0_0_50px_rgba(6,182,212,.6)]
                active:scale-[0.98]
              "
                >
                  Đăng nhập
                </button>
              </form>

              <div className="mt-8 border-t border-white/10 pt-6 text-center">
                <a href="/help" className="text-cyan-300 hover:text-cyan-200 transition">
                  Xem video hướng dẫn
                </a>

                <p className="mt-5 text-xs text-slate-500">© 2026 Lữ đoàn 575 • Quân khu 5</p>
              </div>
            </div>

            <div className="hidden lg:flex justify-start">
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-emerald-500/20 blur-[120px]" />

                {/* <img
                  src="/images/3d-laptop.webp"
                  alt="digital"
                  className="
                relative
                w-[430px]
                animate-float
                drop-shadow-[0_35px_80px_rgba(16,185,129,.45)]
                select-none
              "
                /> */}

                <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-72 h-10 rounded-full bg-emerald-400/20 blur-2xl" />
              </div>
            </div>
          </div>
          
        </main>
      </div>
    </div>
  );
}
