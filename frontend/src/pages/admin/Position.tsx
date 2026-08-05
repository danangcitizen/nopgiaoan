import React, { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, ShieldAlert, Award, FileText, X, ArrowLeft } from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";
import positionApi from "../../api/positionApi";

interface Position {
  id: number;
  name: string;
  code: string;
  created_at: string;
  updated_at: string;
}

interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
const Position = () => {
  const [positions, setPositions] = useState<Position[]>([]);
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [isOpenDetailModal, setIsOpenDetailModal] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState<any>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ name: "", code: "" });

  const navigate = useNavigate();

  useEffect(() => {
    fetchPositions();
  }, []);

  const fetchPositions = async () => {
    try {
      const res = await positionApi.getPositions();
      setPositions(res.data ?? []);
    } catch (err) {
      console.error("Lỗi lấy danh sách chức vụ", err);
    }
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({ name: "", code: "" });
    setIsOpenModal(true);
  };

  const handleOpenEdit = (pos: any) => {
    setEditingId(pos.id);
    setFormData({ name: pos.name, code: pos.code || "" });
    setIsOpenModal(true);
  };

  const handleViewDetail = async (id: number) => {
    try {
      const detail = await positionApi.getPositionById(id);
      setSelectedPosition(detail);
      setIsOpenDetailModal(true);
    } catch (err) {
      alert("Không thể tải chi tiết chức vụ.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await positionApi.createPosition(formData);
        alert("Cập nhật chức vụ thành công!");
      } else {
        await positionApi.createPosition(formData);
        alert("Thêm chức vụ thành công!");
      }
      setIsOpenModal(false);
      fetchPositions();
    } catch (err) {
      alert("Đã xảy ra lỗi khi lưu thông tin.");
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Bạn có chắc chắn muốn xóa chức vụ này?")) {
      try {
        await positionApi.deletePosition(id);
        alert("Xóa chức vụ thành công!");
        fetchPositions();
      } catch (error: any) {
        // Bắt lỗi Conflict (409) chặn xóa từ Backend khi có nhân sự đang tham chiếu
        if (error.response && error.response.status === 409) {
          alert(error.response.data.message);
        } else {
          alert("Không thể xóa chức vụ này do lỗi hệ thống.");
        }
      }
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 text-slate-800 dark:text-gray-100">
      {/* Tiêu đề */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center">
            <button onClick={() => navigate("/profile")} className="text-slate-700 dark:text-white pr-2 hover:opacity-80 transition-opacity inline-flex items-center">
              <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
            Danh mục Chức vụ
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-gray-400 mt-1">Thiết lập chức danh, quyền hạn cấp bậc phục vụ liên kết dữ liệu quân nhân.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-medium px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-purple-600/10 w-full sm:w-auto text-sm"
        >
          <Plus size={18} /> Thêm chức vụ mới
        </button>
      </div>

      {/* Grid Danh sách các Chức vụ dưới dạng thẻ (Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {positions.map((pos: Position) => (
          <div
            key={pos.id}
            className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 hover:border-purple-500/40 dark:hover:border-purple-500/40 rounded-2xl p-5 flex flex-col justify-between group transition-all duration-300 shadow-sm hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center text-purple-600 dark:text-purple-400">
                  <Award size={20} />
                </div>
                <div className="flex gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleOpenEdit(pos)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-blue-600 dark:text-blue-400 transition-colors">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => handleDelete(pos.id)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-red-600 dark:text-red-400 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <h3 className="font-bold text-base sm:text-lg text-slate-800 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">{pos.name}</h3>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between gap-2">
              <span className="text-xs text-slate-400 dark:text-gray-500 truncate">Mã định danh: {pos.code}</span>
              <button
                onClick={() => handleViewDetail(pos.id)}
                className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 flex items-center gap-1 bg-purple-50 dark:bg-purple-500/5 px-2.5 py-1.5 rounded-lg border border-purple-100 dark:border-purple-500/10 transition-colors whitespace-nowrap"
              >
                <FileText size={12} /> Xem nhân sự
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* FORM MODAL (THÊM / SỬA) */}
      {isOpenModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-transparent">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{editingId ? "Sửa chức vụ" : "Tạo chức vụ mới"}</h2>
              <button onClick={() => setIsOpenModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-2xl">
                &times;
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 mb-1">Tên chức vụ *</label>
                  <input
                    required
                    type="text"
                    placeholder="VD: Đại đội trưởng"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-gray-400 mb-1">Viết tắt *</label>
                  <input
                    required
                    type="text"
                    placeholder="VD: ct"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
                    value={formData.code || ""}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  />
                </div>
              </div>
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsOpenModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-gray-300 font-medium transition-colors"
                >
                  Hủy
                </button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 font-medium text-white shadow-md shadow-purple-600/10 transition-colors">
                  Lưu lại
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CHI TIẾT CHỨC VỤ KÈM DANH SÁCH NHÂN SỰ */}
      {isOpenDetailModal && selectedPosition && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Award className="text-purple-600 dark:text-purple-400" size={18} />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Chi tiết: {selectedPosition.name}</h2>
              </div>
              <button onClick={() => setIsOpenDetailModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <span className="text-xs font-semibold text-slate-400 dark:text-gray-500 uppercase tracking-wider">Mô tả chức danh</span>
                <p className="text-sm text-slate-700 dark:text-gray-300 mt-1 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80">
                  {selectedPosition.description || "Chưa có mô tả chi tiết."}
                </p>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-400 dark:text-gray-500 uppercase tracking-wider block mb-2">
                  Danh sách nhân sự đang nắm giữ ({selectedPosition.accounts?.length || 0})
                </span>
                <div className="max-h-48 overflow-y-auto space-y-2 bg-slate-50 dark:bg-slate-950 p-2 rounded-xl border border-slate-100 dark:border-slate-800/80">
                  {selectedPosition.accounts && selectedPosition.accounts.length > 0 ? (
                    selectedPosition.accounts.map((user: any) => (
                      <div key={user.id} className="flex items-center justify-between p-2.5 rounded-lg bg-white dark:bg-slate-900/60 border border-slate-100 dark:border-none text-xs">
                        <div>
                          <div className="font-semibold text-slate-800 dark:text-gray-200">{user.fullName}</div>
                          <div className="text-slate-400 dark:text-gray-500 mt-0.5">
                            Cấp bậc: {user.rank || "---"} | Đơn vị: {user.unit || "---"}
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full font-medium ${
                            user.is_active === 1 ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400"
                          }`}
                        >
                          {user.is_active === 1 ? "Tại nhiệm" : "Chuyển đi"}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 text-sm text-slate-400 dark:text-gray-600 flex flex-col items-center gap-2">
                      <ShieldAlert size={20} /> Chức vụ trống. Hiện tại không có nhân sự nào giữ chức danh này.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default Position;
