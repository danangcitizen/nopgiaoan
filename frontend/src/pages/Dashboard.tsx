// src/pages/Dashboard.tsx
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import lessonApi from "../api/lessonApi";
import dashboardApi, { RecentLessonGroup } from "../api/dashboardApi";
import authApi from "../api/authApi";
import deadlineApi from "../api/deadlineApi";
import { useAuth } from "../context/AuthContext";
import { getUserActivityStatus, } from "../utils/online";
import ProgressCard from "../components/ProgressCard";
import toast from "react-hot-toast";

// ===== Badge trạng thái =====
const StatusBadge = ({ status }: { status: string }) => {

  const isSigned = status === "DA_KY";
  return (
    <span
      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full
      text-[11px] font-semibold
      ${isSigned
          ? "bg-green-700/80 text-green-100"
          : "bg-gray-700 text-gray-200"
        }`}
    >
      {isSigned ? "✔ ĐÃ KÝ" : "📄 ĐÃ NỘP"}
    </span>
  );
};

// ===== Helpers =====
const formatDateTime = (dt?: string) => {
  if (!dt) return "—";
  return new Date(dt).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const Dashboard: React.FC = () => {
  const navigate = useNavigate();

  // ===== STATE DUY NHẤT =====
  const [recentLessons, setRecentLessons] = useState<RecentLessonGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeUsers, setActiveUsers] = useState<any[]>([]);
  const [progress, setProgress] = useState<any>(null);
  const [showAll, setShowAll] = useState(false);
  const now = new Date();
  const [submittedCount, setSubmittedCount] = useState<number>(0);
  const [month, setMonth] = useState<number | null>(null);

    // thống kê deadline TIEUDOAN,... Thêm vào trong Dashboard component
  const [unitStats, setUnitStats] = useState<any[]>([]);
  const [statsType, setStatsType] = useState<'TIEU_DOAN' | 'DAI_DOI' | 'TRUNG_DOI'>('TIEU_DOAN');
  const [loadingStats, setLoadingStats] = useState(false);
  useEffect(() => {
    dashboardApi
      .getSubmittedCountThisMonth()
      .then((res) => {
        setSubmittedCount(res.count);
        setMonth(res.month);
      })
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    const loadProgress = async () => {
      try {
        const data = await dashboardApi.getProgress();
        setProgress(data);
      } catch (e) {
        console.error("Lỗi lấy tiến trình", e);
      } finally {
        setLoading(false);
      }
    };

    loadProgress();
  }, []);

  // ===== LOAD deadline của TIEU_DOAN, DAI_DOI TRUNG_DOI THẬT =====
  useEffect(() => {
    const fetchRecent = async () => {
      try {
        setLoading(true);
        const res = await lessonApi.getDashboardRecentLuDoan();
        setRecentLessons(res.data || []);
      } catch (err) {
        console.error("Lỗi tải giáo án gần đây:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecent();
  }, []);

  useEffect(() => {
    authApi
      .getActiveUsers()
      .then(setActiveUsers)
      .catch(() => { });
  }, []);

  // States cho Thống kê đơn vị


  // ===== EFFECT 1: Load Thống kê đơn vị (Chạy khi statsType thay đổi) =====
  useEffect(() => {
    const fetchUnitStats = async () => {
      try {
        setLoadingStats(true);
        const data = await deadlineApi.getUnitStats(statsType);
        // console.log(data,"setUnitStats");
        
        setUnitStats(data);
      } catch (err) {
        console.error("Lỗi tải thống kê đơn vị:", err);
      } finally {
        setLoadingStats(false);
      }
    };
    fetchUnitStats();
  }, [statsType]);

  const getSubmittedLabel = (unitType?: string) => {
    if (unitType === "LU_DOAN") {
      return "Số lần nộp giáo án theo chỉ thị Lữ đoàn";
    }
    return "Số lần đơn vị đã nộp trong tháng";
  };



  // ===== DỮ LIỆU SUY RA =====
  const latest = useMemo(() => recentLessons[0], [recentLessons]);
  const previous = useMemo(() => recentLessons[1], [recentLessons]);
  const { user, updateSecurity } = useAuth();
  const [security, setSecurity] = useState<{
    lastLoginAt: string | null;
    lastLoginIp: string | null;
    lastPasswordChangeAt: string | null;
  } | null>(null);
  const [nearestDeadline, setNearestDeadline] = useState<any | null>(null);
  useEffect(() => {
    authApi
      .getSecurity()
      .then(setSecurity)
      .catch(() => { });
  }, []);
  useEffect(() => {
    deadlineApi
      .getNearestDeadline()
      .then((res) => {
        setNearestDeadline(res);
      })
      .catch((err) => {
        console.error("DEADLINE API ERROR =", err);
      });
  }, []);
  useEffect(() => {
    if (security) {
      updateSecurity(security);
    }
  }, [security]);

  const getDeadlineStatus = (dueDate: string) => {
    const diffMs = new Date(dueDate).getTime() - Date.now();
    const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (diffMs <= 0) {
      return { text: "❌ Đã quá hạn", color: "text-red-400" };
    }

    if (days <= 2) {
      return { text: `⚠️ Còn ${days} ngày`, color: "text-red-300" };
    }

    if (days <= 5) {
      return { text: `⏳ Còn ${days} ngày`, color: "text-yellow-300" };
    }

    return { text: `✅ Còn ${days} ngày`, color: "text-green-300" };
  };
  const getAssignedLabel = (
    assignedByUnitName?: string | null,
    assignedByUnitType?: string | null
  ) => {
    if (assignedByUnitName) {
      return assignedByUnitName;
    }

    switch (assignedByUnitType) {
      case "LU_DOAN":
        return "Lữ đoàn";
      case "TIEU_DOAN":
        return "Tiểu đoàn";
      case "DAI_DOI":
        return "Đại đội";
      default:
        return "—";
    }
  };


  // ===== DOWNLOAD ZIP =====
// Dashboard.tsx

const downloadGroupZip = async (ls: RecentLessonGroup) => {
  // BẮT BUỘC: Kiểm tra groupId trước khi gọi API
  if (!ls || ls.groupId === undefined || ls.groupId === null || isNaN(Number(ls.groupId))) {
    toast.error("❌ Không tìm thấy mã nhóm (GroupId) hợp lệ");
    console.error("Dữ liệu ls không hợp lệ:", ls);
    return;
  }
  try {
    const res = await lessonApi.smartDownload(ls);
    toast.success("Đang bắt đầu tải xuống...");
    // 1. Kiểm tra nếu Backend trả về lỗi (thường là Object JSON báo 404/500)
    // Khi dùng responseType: "blob", lỗi cũng bị đóng gói thành Blob
    if (res.data instanceof Blob && res.data.type === "application/json") {
      const text = await res.data.text();
      const error = JSON.parse(text);
      toast.error(`❌ Lỗi: ${error.message || "File không tồn tại"}`);
      return;
    }

    // 2. Tạo và xử lý tải file
    const blob = new Blob([res.data], { type: "application/zip" });
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `${ls.title || "giao_an"}.zip`;
    
    // Đảm bảo thao tác trên DOM an toàn
    document.body.appendChild(link);
    link.click();

    // 3. Dọn dẹp tài nguyên (Giải phóng bộ nhớ RAM)
    window.URL.revokeObjectURL(url);
    document.body.removeChild(link);

  } catch (err) {
    console.error("Lỗi hệ thống:", err);
    toast.error("❌ Không thể kết nối đến máy chủ tải file");
  } finally {
    // setDownloading(false)
  }
};
  const ACTIVE_THRESHOLD_MINUTES = 10;

  const activeUsersFiltered = useMemo(() => {
    return [...activeUsers]
      .sort((a, b) => {
        const ta = new Date(
          a.lastActiveAt || a.lastLoginAt || 0
        ).getTime();
        const tb = new Date(
          b.lastActiveAt || b.lastLoginAt || 0
        ).getTime();
        return tb - ta; // mới nhất lên trước
      })
      .slice(0, 10); // luôn lấy 10 acc gần nhất
  }, [activeUsers]);


  return (
    <div className="relative min-h-screen text-gray-100 bg-[#0b1422] overflow-hidden">

      <div
        className="pointer-events-none absolute inset-0
    bg-[radial-gradient(circle_at_20%_20%,rgba(34,197,94,0.12),transparent_45%)]"
      />

      <div
        className="pointer-events-none absolute inset-0
    bg-[radial-gradient(circle_at_80%_30%,rgba(59,130,246,0.10),transparent_50%)]"
      />
      <div className="p-6 space-y-6 bg-gray-900 min-h-screen text-gray-100">
        {/* ===== HEADER ===== */}
        <div>
          <h1 className="text-2xl font-bold">Bảng điều khiển</h1>
        </div>

        {/* ===== MAIN GRID ===== */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* ===== LEFT ===== */}
          <div className="xl:col-span-2 space-y-6">
            {/* ===== BẢN NỘP GẦN ĐÂY ===== */}
            <div className="bg-gray-800 rounded-xl border border-sky-600/40 p-6">
              <h2 className="text-lg font-bold text-sky-300 mb-4">
                📌 Bản nộp gần đây
              </h2>

              {loading ? (
                <p className="text-gray-400">Đang tải…</p>
              ) : !latest ? (
                <p className="text-gray-400">Chưa có giáo án nào được nộp.</p>
              ) : (
                <div className="space-y-2 text-sm">
                  <div>
                    📁 <b>{latest.title}</b>
                  </div>
                  <div>🏷️ {latest.unitName}</div>
                  <div>
                    📅 Tuần {latest.week} / Tháng {latest.month}
                  </div>
                  <div>⏰ {formatDateTime(latest.submittedAt)}</div>

                  <div className="p-2">
                    <StatusBadge status={latest.status} />
                    <button
                    onClick={() => downloadGroupZip(latest)}
                    className="mt-3 mx-2 inline-flex items-center gap-2 px-4 py-2 rounded-lg
                    bg-sky-600/20 text-sky-300
                    hover:bg-sky-600 hover:text-white transition"
                  >
                    ⬇ Tải ZIP
                  </button>
                  </div>

                  
                </div>
              )}
              {/* ===== THỐNG KÊ ĐỊNH MỨC THEO ĐƠN VỊ ===== */}
            <div className="bg-gray-800 rounded-xl border border-emerald-600/40 p-6 h-full">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold text-emerald-300">
                  📊 Theo dõi định mức nộp bài
                </h2>
                {/* PHẦN GHI CHÚ (LEGEND) THÊM MỚI Ở GIỮA */}
                <div className="flex items-center gap-6 text-[11px] font-medium uppercase tracking-wider">
                  {/* Ghi chú Hạn nộp / Đã nộp */}
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-sky-500 rounded-sm shadow-[0_0_5px_rgba(14,165,233,0.5)]"></div>
                    <span className="text-gray-400">Hạn nộp</span>
                  </div>

                  {/* Ghi chú Đã ký */}
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-emerald-500 rounded-sm shadow-[0_0_5px_rgba(16,185,129,0.5)]"></div>
                    <span className="text-emerald-400">Đã ký duyệt</span>
                  </div>
                </div>
                {/* Tabs chuyển đổi nhanh */}
                <div className="flex bg-gray-900/50 p-1 rounded-lg border border-gray-700">
                  {(['TIEU_DOAN', 'DAI_DOI', 'TRUNG_DOI'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setStatsType(t)}
                      className={`px-3 py-1 text-[10px] font-bold rounded-md transition ${
                        statsType === t 
                        ? "bg-emerald-600 text-white shadow-lg" 
                        : "text-gray-400 hover:text-emerald-300"
                      }`}
                    >
                      {t === 'TIEU_DOAN' ? 'TIỂU ĐOÀN' : t === 'DAI_DOI' ? 'ĐẠI ĐỘI' : 'TRUNG ĐỘI'}
                    </button>
                  ))}
                </div>
              </div>

              {loadingStats ? (
                <div className="flex justify-center py-10">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
                </div>
              ) : (
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {unitStats.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">Không có dữ liệu thống kê.</p>
                  ) : (
                    unitStats.map((item) => (
                      <div key={item.unitId} className="bg-gray-900/40 p-3 rounded-lg border border-gray-700/50 group hover:border-emerald-500/30 transition">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <div className="font-bold text-gray-200 group-hover:text-emerald-300 transition">{item.unitName}</div>
                            <div className="text-[10px] text-gray-500 uppercase tracking-wider">
                              Chỉ tiêu: {item.totalDeadlines} bài
                            </div>
                          </div>
                          <div className="text-right">
                            <div className={`text-sm font-bold ${'text-emerald-400' }`}>
                              {item.percentSigned}%
                            </div>
                            <div className="text-[10px] text-gray-500 italic">Đã ký duyệt</div>
                          </div>
                        </div>

                        {/* Thanh tiến độ nộp bài */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[10px]">
                            <span className="text-gray-400">Tiến độ nộp ({item.submittedDeadlines}/{item.totalDeadlines})</span>
                            {item.missingDeadlines > 0 && (
                              <span className="text-red-400 font-bold">Thiếu: {item.missingDeadlines}</span>
                            )}
                          </div>
                          <div className="w-full bg-gray-700 rounded-full h-1.5 overflow-hidden">
                            <div 
                              className="bg-sky-500 h-full rounded-full transition-all duration-500" 
                              style={{ width: `${item.percentCompleted}%` }}
                            ></div>
                          </div>
                          
                          {/* Thanh tiến độ ký duyệt (nhỏ hơn bên dưới) */}
                          <div className="w-full bg-gray-700 rounded-full h-1 overflow-hidden">
                            <div 
                              className="bg-emerald-500 h-full rounded-full transition-all duration-700 " 
                              style={{ width: `${item.percentSigned}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
            {/* ===== THỐNG KÊ ĐỊNH MỨC THEO ĐƠN VỊ ===== */}
            </div>
            
            {/* ===== BẢN NỘP GẦN ĐÂY ===== */}
            {/* ===== LỊCH SỬ GẦN ===== */}
            {/* <div className="bg-gray-800 rounded-xl border border-gray-700 p-4"> */}
            <div
              className="
    bg-[#1a2535]
    rounded-xl
    border border-white/10
    p-4
    max-h-[420px]
    overflow-y-auto
    custom-scroll
  "
            >
              {/* Lịch sử nộp gần đây */}
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-gray-200">
                  Lịch sử nộp gần đây
                </h2>
                <button
                  className="text-xs text-sky-400 hover:underline"
                  onClick={() => navigate("/recent")}
                >
                  Xem tất cả
                </button>
              </div>

              {recentLessons.length === 0 ? (
                <p className="text-sm text-gray-400">Chưa có dữ liệu.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border border-gray-700 rounded-lg overflow-hidden">
                    <thead className="bg-gray-700/50 text-gray-200">
                      <tr>
                        <th className="px-3 py-2 text-left">Đơn vị nộp</th>
                        <th className="px-3 py-2 text-left">Đơn vị giao</th>
                        <th className="px-3 py-2 text-left">Tên giáo án</th>

                        <th className="px-3 py-2 text-left">Tuần / Tháng</th>
                        <th className="px-3 py-2 text-left">Thời gian nộp</th>
                        <th className="px-3 py-2 text-center">Trạng thái</th>
                        <th className="px-3 py-2 text-center">ZIP</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentLessons.slice(0,20).map((ls) => (
                        <tr
                          key={ls.groupId}
                          className="border-t border-gray-700 hover:bg-gray-700/40"
                        >
                          {/* ĐƠN VỊ */}
                          <td className="px-3 py-2 text-gray-200">
                            {ls.unitName || ls.unitName || "-"}
                          </td>
                          {/* ĐƠN VỊ GIAO */}
                          <td className="px-3 py-2 text-sky-300 font-medium">
                            {getAssignedLabel(
                              ls.assignedByUnitName,
                              ls.assignedByUnitType
                            )}
                          </td>

                          {/* HỒ SƠ */}
                          <td className="px-3 py-2 font-medium text-gray-100">
                            📦 {ls.title}
                          </td>

                          {/* TUẦN / THÁNG */}
                          <td className="px-3 py-2 text-gray-300">
                            Tuần {ls.week} / Tháng {ls.month}
                          </td>

                          {/* THỜI GIAN */}
                          <td className="px-3 py-2 text-gray-400">
                            {formatDateTime(ls.submittedAt)}
                          </td>

                          {/* TRẠNG THÁI */}
                          <td className="px-3 py-2 text-center">
                            <span
                              className={`
                  px-2 py-1 rounded text-[11px] font-semibold
                  ${ls.status === "DA_KY"
                                  ? "bg-green-600/20 text-green-400"
                                  : ls.status === "CHUA_KY"
                                    ? "bg-red-600/20 text-red-400"
                                    : "bg-gray-600/20 text-gray-300"
                                }
                `}
                            >
                              {ls.status}
                            </span>
                          </td>

                          {/* ZIP */}
                          <td className="px-3 py-2 text-center">
                            <button
                              onClick={() => downloadGroupZip(ls)}
                              className="
                  px-3 py-1 rounded-lg
                  bg-sky-600/20 text-sky-300
                  hover:bg-sky-600 hover:text-white
                  transition
                "
                            >
                              ZIP
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* ===== RIGHT ===== */}
          <div className="space-y-6 sticky top-20">


            <div className="bg-gray-800 rounded-xl border border-gray-700 p-4">
              <h2 className="text-sm font-semibold text-gray-200 mb-3">
                🔐 Bảo mật tài khoản
              </h2>

              {!security ? (
                <p className="text-sm text-gray-400">Đang tải…</p>
              ) : (
                <ul className="space-y-2 text-xs">
                  <li className="flex justify-between">
                    <span className="text-gray-400">Đăng nhập gần nhất</span>
                    <span className="text-gray-200 text-right">
                      {security.lastLoginAt
                        ? new Date(security.lastLoginAt).toLocaleString("vi-VN")
                        : "—"}
                    </span>
                  </li>

                  <li className="flex justify-between">
                    <span className="text-gray-400">IP đăng nhập</span>
                    <span className="text-gray-200">
                      {security.lastLoginIp || "—"}
                    </span>
                  </li>

                  <li className="flex justify-between">
                    <span className="text-gray-400">Đổi mật khẩu lần cuối</span>
                    <span className="text-gray-200 text-right">
                      {security.lastPasswordChangeAt
                        ? new Date(
                          security.lastPasswordChangeAt
                        ).toLocaleString("vi-VN")
                        : "Chưa đổi"}
                    </span>
                  </li>
                </ul>
              )}

              <button
                onClick={() => navigate("/profile")}
                className="mt-3 w-full text-xs py-2 rounded-lg
      bg-sky-600/20 text-sky-300
      hover:bg-sky-600 hover:text-white transition"
              >
                Quản lý bảo mật
              </button>
            </div>
            <div className="bg-gray-800 rounded-xl border border-gray-700 p-4">
              <h2 className="text-sm font-semibold text-gray-200 mb-3">
                🟢 Tài khoản đang hoạt động
              </h2>

              {activeUsersFiltered.length === 0 ? (
                <p className="text-sm text-gray-400">
                  Chưa có dữ liệu tài khoản.
                </p>
              ) : (
                <>
                  {/* ===== PREVIEW (tối đa 10) ===== */}
                  <ul className="space-y-2 text-xs">
                    {activeUsersFiltered.slice(0, 10).map((u) => {
                      const status = getUserActivityStatus(
                        u.lastActiveAt,
                        u.lastLoginAt
                      );

                      return (
                        <li
                          key={u.id}
                          className="flex justify-between items-center"
                        >
                          <div
                            className={`flex items-center gap-2 ${status.color}`}
                          >
                            <span>{status.icon}</span>
                            <span>{u.unit?.name || u.username}</span>
                          </div>
                          <span className="text-gray-400">
                            {status.text}
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  {/* ===== NÚT XEM TẤT CẢ ===== */}
                  {activeUsers.length > 10 && (
                    <button
                      onClick={() => setShowAll(true)}
                      className="mt-3 text-xs text-blue-400 hover:underline"
                    >
                      Xem tất cả ({activeUsers.length})
                    </button>
                  )}

                  {/* ===== MODAL XEM TẤT CẢ ===== */}
                  {showAll && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
                      <div className="bg-gray-900 w-[520px] max-h-[80vh] overflow-y-auto rounded-xl border border-gray-700 p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="text-sm font-semibold text-white">
                            🟢 Tất cả tài khoản đang hoạt động ({activeUsers.length})
                          </h3>
                          <button
                            onClick={() => setShowAll(false)}
                            className="text-gray-400 hover:text-white"
                          >
                            ✕
                          </button>
                        </div>

                        <ul className="space-y-2 text-xs">
                          {activeUsers.map((u) => {
                            const status = getUserActivityStatus(
                              u.lastActiveAt,
                              u.lastLoginAt
                            );

                            return (
                              <li
                                key={u.id}
                                className="flex justify-between items-center"
                              >
                                <div
                                  className={`flex items-center gap-2 ${status.color}`}
                                >
                                  <span>{status.icon}</span>
                                  <span>{u.unit?.name || u.username}</span>
                                </div>
                                <span className="text-gray-400">
                                  {status.text}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
