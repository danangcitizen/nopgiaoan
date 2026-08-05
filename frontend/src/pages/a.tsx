<div className="w-full max-w-7xl grid lg:grid-cols-[1fr_520px_1fr] items-center">



  <div className="hidden lg:flex justify-end">



    <div className="relative">



      <div className="absolute inset-0 rounded-full bg-cyan-500/15 blur-[140px]" />



      <div className="absolute -left-10 top-20 w-3 h-3 rounded-full bg-cyan-300 animate-pulse" />



      <div className="absolute right-0 top-40 w-2 h-2 rounded-full bg-white/70 animate-ping" />



      <div className="absolute left-20 bottom-16 w-2 h-2 rounded-full bg-teal-300 animate-pulse" />



      {/* <img

          src="/images/3d-book.webp"

          className="relative w-[420px] animate-float"

      /> */}



    </div>



  </div>



  <div className="relative flex justify-center">



    <div className="absolute w-[520px] h-[520px] rounded-full bg-cyan-500/10 blur-[170px]" />



    <div className="absolute w-[350px] h-[350px] rounded-full bg-emerald-500/10 blur-[130px]" />



    <div className="relative w-full max-w-md px-10">



      <div className="text-center">



        <div className="inline-flex items-center justify-center">



          <div className="absolute w-24 h-24 rounded-full bg-cyan-400/20 blur-3xl" />



          <div className="relative w-16 h-[1px] bg-gradient-to-r from-transparent to-cyan-400 mr-5" />



          <div className="relative w-2 h-2 rounded-full bg-cyan-300" />



          <div className="relative w-16 h-[1px] bg-gradient-to-l from-transparent to-cyan-400 ml-5" />



        </div>



        <h2 className="mt-8 text-4xl font-semibold tracking-wide text-white">



          Đăng nhập



        </h2>



        <p className="mt-4 text-slate-400 text-sm tracking-[0.25em] uppercase">



          Digital Lesson Management



        </p>



      </div>



      {error && (



        <div

          className="

          mt-10

          rounded-2xl

          bg-red-500/10

          border border-red-400/20

          px-5

          py-4

          text-red-200

          backdrop-blur-xl

          "

        >

          {error}

        </div>



      )}



      <form

        onSubmit={handleLogin}

        className="mt-12 space-y-7"

      >

<div className="group relative">



  <svg

    className="

      absolute

      left-0

      top-1/2

      -translate-y-1/2

      w-5

      h-5

      text-slate-500

      transition-all

      duration-300

      group-focus-within:text-cyan-300

      group-focus-within:drop-shadow-[0_0_10px_rgba(34,211,238,.8)]

    "

    fill="none"

    stroke="currentColor"

    strokeWidth={2}

    viewBox="0 0 24 24"

  >

    <path

      strokeLinecap="round"

      strokeLinejoin="round"

      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"

    />

  </svg>



  <input

    type="text"

    value={username}

    onChange={(e) => setUsername(e.target.value)}

    autoComplete="username"

    placeholder="Tên đăng nhập"

    required

    className="

      peer

      w-full

      bg-transparent

      border-0

      border-b

      border-white/10

      pl-10

      pb-3

      text-white

      placeholder:text-slate-500

      outline-none

      transition-all

      duration-300



      focus:border-cyan-400

      focus:shadow-[0_8px_20px_-10px_rgba(34,211,238,.5)]

    "

  />



  <div

    className="

      absolute

      bottom-0

      left-0

      h-[2px]

      w-0

      bg-gradient-to-r

      from-cyan-400

      to-emerald-400

      transition-all

      duration-500

      peer-focus:w-full

    "

  />

</div>



<div className="group relative">



  <svg

    className="

      absolute

      left-0

      top-1/2

      -translate-y-1/2

      w-5

      h-5

      text-slate-500

      transition-all

      duration-300

      group-focus-within:text-cyan-300

      group-focus-within:drop-shadow-[0_0_10px_rgba(34,211,238,.8)]

    "

    fill="none"

    stroke="currentColor"

    strokeWidth={2}

    viewBox="0 0 24 24"

  >

    <path

      strokeLinecap="round"

      strokeLinejoin="round"

      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"

    />

  </svg>



  <input

    type={showPassword ? "text" : "password"}

    value={password}

    onChange={(e) => setPassword(e.target.value)}

    autoComplete="current-password"

    placeholder="Mật khẩu"

    required

    className="

      peer

      w-full

      bg-transparent

      border-0

      border-b

      border-white/10

      pl-10

      pr-10

      pb-3

      text-white

      placeholder:text-slate-500

      outline-none

      transition-all

      duration-300



      focus:border-cyan-400

      focus:shadow-[0_8px_20px_-10px_rgba(34,211,238,.5)]

    "

  />



  <button

    type="button"

    onClick={() => setShowPassword(!showPassword)}

    className="

      absolute

      right-0

      top-1/2

      -translate-y-1/2

      text-slate-500

      transition-all

      hover:text-cyan-300

    "

  >

    {/* icon của bạn giữ nguyên */}

  </button>



  <div

    className="

      absolute

      bottom-0

      left-0

      h-[2px]

      w-0

      bg-gradient-to-r

      from-cyan-400

      to-emerald-400

      transition-all

      duration-500

      peer-focus:w-full

    "

  />

</div>



<button

  type="submit"

  className="

    group

    relative

    mt-8

    h-14

    w-full

    overflow-hidden

    rounded-full



    bg-gradient-to-r

    from-cyan-500

    via-teal-500

    to-emerald-500



    font-semibold

    tracking-wider

    text-white



    transition-all

    duration-500



    hover:scale-[1.02]

    hover:shadow-[0_0_45px_rgba(34,211,238,.45)]

    active:scale-[0.98]

  "

>



  <span

    className="

      absolute

      -left-24

      top-0

      h-full

      w-20

      rotate-12

      bg-white/30

      blur-md

      transition-all

      duration-700

      group-hover:left-[120%]

    "

  />



  <span className="relative z-10">

    Đăng nhập

  </span>



</button>

<div className="mt-14 text-center">



  <a

    href="/help"

    className="

      text-sm

      text-cyan-300/80

      transition

      hover:text-cyan-200

    "

  >

    Video hướng dẫn sử dụng

  </a>



  <div className="mx-auto mt-8 h-px w-24 bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent" />



  <p className="mt-6 text-xs tracking-[0.25em] uppercase text-slate-500">

    © 2026 Lữ đoàn 575 · Quân khu 5

  </p>



</div>