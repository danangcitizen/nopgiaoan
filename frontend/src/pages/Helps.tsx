import React from "react";

export default function Help() {
  return (
    <div className="h-screen bg-gradient-to-br from-[#0f2027] via-[#203a43] to-[#2c5364] flex items-center justify-center px-4">
      <div className="bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl rounded-xl max-w-3xl w-full p-8">
        <h1 className="text-2xl font-bold text-white text-center mb-6">
          Video Hướng Dẫn 
        </h1>

        {/* Video nhúng từ YouTube */}
        {/* <div className="aspect-w-16 aspect-h-9">
          <iframe
            className="w-full h-full rounded-lg shadow-lg"
            src="https://www.youtube.com/embed/VIDEO_ID"
            title="Video hướng dẫn"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div> */}

        {/* Nếu dùng file nội bộ */}
        <video controls className="w-full rounded-lg shadow-lg mt-6">
          <source src="/videos/huongdan.mp4" type="video/mp4" />
          Trình duyệt của bạn không hỗ trợ video.
        </video>
        <p  className="underline text-center text-xs text-gray-300 mt-6 hover:text-yellow-300">
          <a href="/login">Về lại trang đăng nhập</a>
        </p>
        <p className="text-center text-xs text-gray-300 mt-6">
          © 2025 Lữ đoàn 575 – QK5
        </p>
      </div>
    </div>
  );
}
