import React, { useEffect, useState } from "react";
import lessonApi from "../../api/lessonApi";
import digitalSignatureApi from "../../api/digitalSignatureApi";
import { toast } from "react-toastify";
import { Check, Eye, Download, Search, AlertCircle } from "lucide-react";
import { ILessonPlan, LessonPlanApprovalProps } from "../../types/interfaces";
import { useAuth } from "../../context/AuthContext";
import axiosClient from "../../api/axiosClient";



export default function LessonPlanApproval({ user }: LessonPlanApprovalProps) {
  const [plans, setPlans] = useState<ILessonPlan[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [btnLoading, setBtnLoading] = useState<number | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null); 
  const [mySignatureId, setMySignatureId] = useState<number | null>(null);

  // Bộ lọc dữ liệu
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filterWeek, setFilterWeek] = useState<string>("all");
  const [filterMonth, setFilterMonth] = useState<string>("all");
  const [filterYear, setFilterYear] = useState<string>("all");
  useEffect(() => {
    if (user?.id) {
      fetchData();
    }
  }, [user?.id]);
  
  const fetchData = async () => {
    if (!user?.id) return;
    try {
      setLoading(true); 
      const resPlans = await lessonApi.getPendingApprovals(user.id);
      setPlans(resPlans.data);

      const resSig = await digitalSignatureApi.getMySigInfo(user.id);
      if (resSig && resSig.data) {
        setMySignatureId(resSig.data.id);
      }
      
    } catch (error) {
      console.error("Error fetching approval data:", error);
      toast.error("Lỗi khi tải danh sách giáo án chờ duyệt!");
    } finally {
      // Tắt trạng thái loading khi đã chạy xong
      setLoading(false); 
    }
  };

  const handleDownloadFile = async (plan: ILessonPlan) => {
    try {
      setDownloadingId(plan.id);
      
      // Gọi qua axiosClient với cấu hình responseType là 'blob' để nhận luồng nhị phân
      const response = await axiosClient.get(`/lesson-plans/download/${plan.id}`, {
        responseType: "blob",
      });

      // Tạo một URL ảo từ dữ liệu nhị phân nhận được
      const blob = new Blob([response.data]);
      const downloadUrl = window.URL.createObjectURL(blob);
      
      // Tạo thẻ 'a' ẩn để kích hoạt hành vi tải xuống của trình duyệt
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.setAttribute("download", plan.fileName || `${plan.title}.zip`);
      document.body.appendChild(link);
      link.click();
      
      // Thu dọn bộ nhớ sau khi tải xong
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      toast.error("Không thể tải tệp tin này từ máy chủ!");
    } finally {
      setDownloadingId(null);
    }
  };

  const handleApprove = async (planId: number) => {
    if (!mySignatureId) {
      toast.error("Tài khoản chưa cấu hình chữ ký số. Vui lòng thiết lập trong mục Hồ sơ!");
      return;
    }

    if (!window.confirm("Xác nhận đóng dấu chữ ký số và phê duyệt giáo án này?")) return;

    try {
      setBtnLoading(planId);
      await lessonApi.approveLessonPlan(planId, `${mySignatureId}`);
      toast.success("Phê duyệt và đóng dấu giáo án thành công!");
      setPlans((prev) => prev.filter((p) => p.id !== planId));
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Phê duyệt thất bại!");
    } finally {
      setBtnLoading(null);
    }
  };

  const filteredPlans = plans.filter((plan) => {
    const matchesSearch = plan.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          plan.fileName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesWeek = filterWeek === "all" || plan.week === Number(filterWeek);
    const matchesMonth = filterMonth === "all" || plan.month === Number(filterMonth);
    const matchesYear = filterYear === "all" || plan.year === Number(filterYear);

    return matchesSearch && matchesWeek && matchesMonth && matchesYear ;

  });




  if (loading) {
    return <div className="p-8 text-center text-slate-400 text-sm">Đang tải danh sách chờ phê duyệt...</div>;
  }

  return (
    <div className="w-full text-slate-100 animate-fadeIn">
      {/* ⚠️ Thanh thông báo trạng thái phôi chữ ký số cá nhân */}
      {!mySignatureId && (
        <div className="mb-4 flex items-center gap-2 p-3.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-lg text-xs">
          <AlertCircle size={16} />
          <span>
            Bạn chưa cấu hình phôi chữ ký số cá nhân. Vui lòng thiết lập ở mục hồ sơ tài khoản trước khi thực hiện phê duyệt.
          </span>
        </div>
      )}

      {/* 🛠️ Khối Tiêu đề & Công cụ lọc (Search, Bộ chọn tuần học) */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            📋 Danh sách giáo án chờ xét duyệt
          </h2>
          <span className="bg-amber-500/10 text-amber-400 text-[11px] px-2 py-0.5 rounded-full border border-amber-500/20 font-semibold">
            {filteredPlans.length} bản ghi
          </span>
        </div>

        {/* Bộ lọc thanh công cụ phía bên phải */}
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {/* Thanh tìm kiếm nhanh */}
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
            <input
              type="text"
              placeholder="Tìm kiếm tên giáo án..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-56 bg-slate-800/80 border border-slate-700/60 rounded px-3 py-1.5 pl-8 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          {/* Bộ chọn Tuần lọc */}
          <select
            value={filterWeek}
            onChange={(e) => setFilterWeek(e.target.value)}
            className="bg-slate-800/80 border border-slate-700/60 rounded px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer transition-colors"
          >
            <option value="all">Tất cả tuần</option>
            {Array.from({ length: 4 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                Tuần {i + 1}
              </option>
            ))}
          </select>
          {/* Bộ chọn Tháng lọc */}
          <select
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
            className="bg-slate-800/80 border border-slate-700/60 rounded px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer transition-colors"
          >
            <option value="all">Tất cả tháng</option>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                Tháng {i + 1}
              </option>
            ))}
          </select>
          {/* Bộ chọn Năm lọc */}
          <select
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
            className="bg-slate-800/80 border border-slate-700/60 rounded px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer transition-colors"
          >
            <option value="all">Tất cả các năm</option>
            {(() => {
              const currentYear = new Date().getFullYear(); // Lấy năm hiện tại (Ví dụ: 2026)
              // Tạo mảng gồm 5 năm xung quanh năm hiện tại
              return Array.from({ length: 15 }, (_, i) => {
                const yearValue = currentYear - 7 + i; // Tạo ra dải năm: 2023, 2024, 2025, 2026, 2027
                return (
                  <option key={yearValue} value={yearValue}>
                    Năm {yearValue}
                  </option>
                );
              });
            })()}
          </select>
        </div>
      </div>

      {/* 📊 Bảng danh sách tài liệu phẳng */}
      {filteredPlans.length === 0 ? (
        <div className="bg-slate-800/20 border border-dashed border-slate-700 rounded-xl p-12 text-center text-slate-500 text-xs">
          Không tìm thấy tài liệu giáo án nào đang chờ bạn phê duyệt.
        </div>
      ) : (
        <div className="bg-slate-800/30 border border-slate-700/60 rounded-xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-800/80 border-b border-slate-700 text-slate-300 font-semibold uppercase tracking-wider">
                  <th className="p-3.5 w-14 text-center">STT</th>
                  <th className="p-3.5">Tên giáo án / Tệp đính kèm</th>
                  <th className="p-3.5 w-32">Kế hoạch</th>
                  <th className="p-3.5 w-44">Thời gian gửi lên</th>
                  <th className="p-3.5 w-32">Trạng thái</th>
                  <th className="p-3.5 w-32 text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/40">
                {filteredPlans.map((plan, index) => (
                  <tr key={plan.id} className="hover:bg-slate-700/20 transition-colors group">
                    {/* Cột 1: Số thứ tự */}
                    <td className="p-3.5 text-center text-slate-500 font-medium">
                      {index + 1}
                    </td>

                    {/* Cột 2: Tên giáo án và File zip gốc */}
                    <td className="p-3.5">
                      <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                        📁 {plan.title}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate max-w-xs sm:max-w-md">
                      Đơn vị: {plan.unit?.name || `Mã đơn vị: ${plan.unitId}`}
                      </div>
                    </td>

                    {/* Cột 3: Phân bố Tuần / Tháng học */}
                    <td className="p-3.5 text-slate-300">
                      Tuần {plan.week} <span className="text-slate-600 mx-1">•</span> Tháng {plan.month}
                    </td>

                    {/* Cột 4: Ngày/Giờ nộp */}
                    <td className="p-3.5 text-slate-400">
                      {new Date(plan.submittedAt).toLocaleTimeString("vi-VN", {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}{" "}
                      {new Date(plan.submittedAt).toLocaleDateString("vi-VN")}
                    </td>

                    {/* Cột 5: Huy hiệu Trạng thái */}
                    <td className="p-3.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase">
                        ⏳ Chưa ký số
                      </span>
                    </td>

                    {/* Cột 6: Bộ nút bấm chức năng trực tiếp */}
                    <td className="p-3.5">
                      <div className="flex items-center justify-center gap-2">
                        {/* 📥 Nút tải tệp an toàn thông qua hàm trung gian axiosClient */}
                        <button
                          type="button"
                          onClick={() => handleDownloadFile(plan)}
                          disabled={downloadingId === plan.id}
                          title="Tải tệp tin đính kèm an toàn"
                          className="p-1.5 bg-slate-700/60 hover:bg-slate-600 text-slate-300 rounded transition-colors disabled:opacity-40"
                        >
                          <Download
                            size={13}
                            className={downloadingId === plan.id ? "animate-bounce text-emerald-400" : ""}
                          />
                        </button>

                        {/* ✍️ Nút Ký duyệt đóng dấu điện tử chính */}
                        <button
                          type="button"
                          onClick={() => handleApprove(plan.id)}
                          disabled={btnLoading !== null}
                          className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-semibold rounded text-[11px] transition-colors shadow-md border border-emerald-500/20"
                        >
                          <Check size={12} />
                          {btnLoading === plan.id ? "Đang ký số..." : "Phê duyệt"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );

}