import React, { useState, useEffect } from "react";
import accountApi from "../../api/accountApi";
import { Search, Plus, Edit2, Trash2, Shield, Eye, Filter, ChevronLeft, ChevronRight, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import positionApi from "../../api/positionApi";
import unitApi from "../../api/unitApi";
import { toast } from "react-toastify";
import ExcelImportActions from "./ExcelImportActions";

export default function Account() {
  const [accounts, setAccounts] = useState([]);
  const [positions, setPositions] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });

  // States dành cho bộ lọc (Filters)
  const [search, setSearch] = useState("");
  const [unitFilter, setUnitFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  // States đơn vị
  const [units, setUnits] = useState<any[]>([]);

  // States quản lý Modal Form (Thêm/Sửa)
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    fullName: "",
    rank: "",
    position: "",
    unit: "",
    start_date: "",
    end_date: "",
    is_active: 1,
  });

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // chọn tất cả
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const navigate = useNavigate();

  useEffect(() => {
    fetchAccounts();
    fetchPositions();
    fetchUnit();
  }, [page, unitFilter, statusFilter]);
  // console.log('units',units);

  const fetchAccounts = async () => {
    try {
      const params = {
        page,
        limit: 10,
        search: search || undefined,
        unit: unitFilter || undefined,
        is_active: statusFilter !== "" ? Number(statusFilter) : undefined,
      };
      const res = await accountApi.getAccounts(params);
      setAccounts(res.data);
      setMeta(res.meta);
    } catch (err) {
      console.error("Lỗi tải danh sách tài khoản", err);
      toast.error("Không thể tải danh sách tài khoản. Vui lòng thử lại!");
    }
  };

  const fetchPositions = async () => {
    try {
      const res = await positionApi.getPositions();
      setPositions(res.data ?? []);
    } catch (err) {
      console.error("Lỗi tải danh sách chức vụ", err);
      toast.error("Lỗi tải danh sách chức vụ hệ thống.");
    }
  };

  const fetchUnit = async () => {
    try {
      const res = await unitApi.getUnits();
      setUnits(res ?? []);
    } catch (err) {
      console.error("Lỗi tải danh sách đơn vị", err);
      toast.error("Lỗi tải danh sách đơn vị làm việc.");
    }
  };

  const handleOpenAddModal = () => {
    setEditingId(null);
    setFormData({ fullName: "", rank: "", position: "", unit: "", start_date: "", end_date: "", is_active: 1 });
    setIsOpenModal(true);
  };

  const handleOpenEditModal = (account: any) => {
    setEditingId(account.id);
    setFormData({
      fullName: account.fullName,
      rank: account.rank || "",
      position: account.position || "",
      unit: account.unit || "",
      start_date: account.start_date ? account.start_date.split("T")[0] : "",
      end_date: account.end_date ? account.end_date.split("T")[0] : "",
      is_active: account.is_active,
    });
    setIsOpenModal(true);
  };

  // Account.tsx — trong handleSubmit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        position: formData.position || undefined,
        end_date: formData.end_date || null,
      };

      if (editingId) {
        await accountApi.updateAccount(editingId, payload);
        toast.success("Cập nhật tài khoản thành công! 🎉");
      } else {
        await accountApi.createAccount(payload);
        toast.success("Tạo mới tài khoản thành công! ✨");
      }
      setIsOpenModal(false);
      fetchAccounts();
    } catch (err: any) {
      const status = err?.response?.status;
      const data = err?.response?.data;

      // 👇 Xử lý riêng cho trường hợp trùng (409 Conflict)
      if (status === 409 && data?.code === "ACCOUNT_ALREADY_EXISTS") {
        const confirmMsg = `${data.message}\n\n📋 Thông tin hiện có:\n- Cấp bậc: ${data.existingAccount.rank || "—"}\n- Chức vụ: ${data.existingAccount.position || "—"}\n- Đơn vị: ${
          data.existingAccount.unit || "—"
        }\n\n${data.suggestion || ""}\n\nBạn có muốn tiếp tục không?`;

        if (confirm(confirmMsg)) {
          // Người dùng xác nhận → gửi lại kèm force: true
          const payload = {
            ...formData,
            position: formData.position || undefined,
            end_date: formData.end_date || null,
            force: true,
          };
          try {
            if (editingId) {
              await accountApi.updateAccount(editingId, payload);
              toast.success("Cập nhật tài khoản thành công! 🎉");
            } else {
              await accountApi.createAccount(payload);
              toast.success("Tạo mới tài khoản thành công! ✨");
            }
            setIsOpenModal(false);
            fetchAccounts();
          } catch (err2: any) {
            toast.error(err2?.response?.data?.message || "Lỗi khi xử lý sau xác nhận.");
          }
        }
        return;
      }

      console.error("Lỗi khi lưu tài khoản:", err);
      const errorMsg = data?.message || "Đã xảy ra lỗi, vui lòng kiểm tra lại thông tin.";
      toast.error(errorMsg);
    }
  };

  const handleDelete = (id: number) => {
    setSelectedId(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    setIsDeleting(true);
  
    try {
  
      // Xóa nhiều
      if (selectedIds.length > 0) {
  
        await Promise.all(
          selectedIds.map(id => accountApi.deleteAccount(id))
        );
  
        toast.success(`Đã xóa ${selectedIds.length} tài khoản`);
  
        setSelectedIds([]);
      }
  
      // Xóa 1
      else if (selectedId !== null) {
  
        await accountApi.deleteAccount(selectedId);
  
        toast.success("Xóa tài khoản thành công!");
      }
  
      fetchAccounts();
  
    } catch (err) {
  
      console.error(err);
  
      toast.error("Không thể xóa tài khoản.");
  
    } finally {
  
      setIsDeleting(false);
      setShowDeleteModal(false);
      setSelectedId(null);
  
    }
  };

  const handleExportExcel = async () => {
    try {
      const response = await accountApi.exportExcel();

      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      const disposition = response.headers["content-disposition"];

      let fileName = "Danh_sach_nhan_su.xlsx";

      if (disposition) {
        const match = disposition.match(/filename="?([^"]+)"?/);
        if (match) {
          fileName = match[1];
        }
      }

      link.download = fileName;

      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success("Xuất Excel thành công");
    } catch (error) {
      console.error(error);
      toast.error("Xuất Excel thất bại");
    }
  };

  const isAllSelected = accounts.length > 0 && selectedIds.length === accounts.length;

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(accounts.map((a: any) => a.id));
    } else {
      setSelectedIds([]);
    }
  };
  const handleSelectOne = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, id]);
    } else {
      setSelectedIds((prev) => prev.filter((x) => x !== id));
    }
  };
  const handleDeleteSelected = () => {
    setSelectedId(null);
    setShowDeleteModal(true);
  };
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 text-gray-100">
      {/* Tiêu đề & Nút thêm (Hỗ trợ Light/Dark, Responsive & Gộp dòng gọn) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center">
            <button onClick={() => navigate("/profile")} className="text-slate-700 dark:text-white pr-2 hover:opacity-80 transition-opacity inline-flex items-center">
              <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
            Quản lý Tài khoản
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-gray-400 mt-1">Danh sách quản lý hồ sơ cấp bậc, chức vụ quân nhân toàn hệ thống.</p>
        </div>
        <div className="w-full sm:w-auto">
          <ExcelImportActions onRefresh={fetchAccounts} onOpenAddModal={handleOpenAddModal} onExportExcel={handleExportExcel} />
        </div>
      </div>

      {/* Thanh bộ lọc (Filters - Tự động co giãn theo màn hình) */}
      <div className="bg-slate-50/80 dark:bg-slate-900/50 backdrop-blur-md border border-slate-200 dark:border-slate-800 p-3 sm:p-4 rounded-2xl grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 mt-6">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 text-slate-400 dark:text-gray-500" size={16} />
          <input
            type="text"
            placeholder="Tìm theo họ tên, cấp bậc..."
            className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchAccounts()}
          />
        </div>

        <input
          type="text"
          placeholder="Lọc theo đơn vị (VD: Trung đội 15)"
          className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
          value={unitFilter}
          onChange={(e) => setUnitFilter(e.target.value)}
        />

        <select
          className="w-full bg-white dark:bg-slate-950 border  border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-slate-700"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">-- Trạng thái hoạt động --</option>
          <option value="1">Đang tại nhiệm</option>
          <option value="0">Đã nghỉ / Điều chuyển</option>
        </select>

        <button
          onClick={fetchAccounts}
          className="bg-white dark:bg-slate-950 dark:border-slate-800 dark:border  hover:bg-slate-700 text-slate-700 dark:text-white hover:text-white easy-in-out  font-medium py-2 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
        >
          <Filter size={14} /> Lọc dữ liệu
        </button>
      </div>

      {/* ================= TABLE ================= */}
      <div
        className="
    rounded-2xl border
    border-slate-200 dark:border-slate-700
    bg-white dark:bg-slate-900
    shadow-sm
    overflow-hidden
  "
      >
        
        <div className="mb-3 p-2 flex items-center justify-between">
          {selectedIds.length > 0 && (
            <button
            onClick={handleDeleteSelected}
              className="
        inline-flex items-center gap-2
        rounded-lg
        bg-red-600
        px-4 py-2
        text-sm font-medium
        text-white
        hover:bg-red-700
        transition
      "
            >
              <Trash2 size={16} />
              Xóa đã chọn <b>{selectedIds.length}</b>
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-[1100px] w-full text-sm">
            <thead
              className="
          sticky top-0 z-10
          bg-slate-100 dark:bg-slate-800
          text-slate-700 dark:text-slate-300
        "
            >
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th className="px-3 py-3 w-20 text-center">
                  <input type="checkbox" checked={isAllSelected} onChange={(e) => handleSelectAll(e.target.checked)} />
                </th>

                <th className="px-4 py-3 text-center w-16">STT</th>
                <th className="px-4 py-3 text-left">Họ và tên</th>
                <th className="px-4 py-3 text-left">Cấp bậc</th>
                <th className="px-4 py-3 text-left">Chức vụ</th>
                <th className="px-4 py-3 text-left">Đơn vị</th>
                <th className="px-4 py-3 text-left">Thời hạn nhiệm kỳ</th>
                <th className="px-4 py-3 text-center">Trạng thái</th>
                <th className="px-4 py-3 text-center w-32">Hành động</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {accounts.map((acc: any, index: number) => (
                <tr
                  key={acc.id}
                  className="
              transition-all
              hover:bg-slate-50
              dark:hover:bg-slate-800/60
            "
                >
                  <td className="px-4 py-4 text-center font-semibold">
                    <input type="checkbox" checked={selectedIds.includes(acc.id)} onChange={(e) => handleSelectOne(acc.id, e.target.checked)} />
                    {(page - 1) * meta.limit + index + 1}
                  </td>
                  {/* STT */}
                  <td className="px-4 py-4 text-center font-semibold text-slate-500 dark:text-slate-400">{(page - 1) * meta.limit + index + 1}</td>

                  {/* Họ tên */}
                  <td className="px-4 py-4">
                    <div className="font-semibold text-slate-900 dark:text-white">{acc.fullName}</div>
                  </td>

                  {/* Cấp bậc */}
                  <td className="px-4 py-4 text-slate-600 dark:text-slate-300">{acc.rank || "---"}</td>

                  {/* Chức vụ */}
                  <td className="px-4 py-4">
                    <span
                      className="
                  inline-flex items-center gap-1.5
                  rounded-full
                  px-3 py-1
                  text-xs font-medium
                  bg-violet-100 text-violet-700
                  dark:bg-violet-500/15
                  dark:text-violet-300
                "
                    >
                      <Shield size={12} />

                      {positions.find((p: any) => p.code === acc.position)?.name || acc.position || "Chưa bổ nhiệm"}
                    </span>
                  </td>

                  {/* Đơn vị */}
                  <td className="px-4 py-4 text-slate-600 dark:text-slate-300">{acc.unit || "---"}</td>

                  {/* Nhiệm kỳ */}
                  <td className="px-4 py-4">
                    <div className="space-y-1 text-xs">
                      <div className="text-slate-500 dark:text-slate-400">
                        <span className="font-medium">Bắt đầu:</span> {new Date(acc.start_date).toLocaleDateString("vi-VN")}
                      </div>

                      <div className="text-slate-500 dark:text-slate-400">
                        <span className="font-medium">Kết thúc:</span> {acc.end_date ? new Date(acc.end_date).toLocaleDateString("vi-VN") : "---"}
                      </div>
                    </div>
                  </td>

                  {/* Trạng thái */}
                  <td className="px-4 py-4 text-center">
                    {acc.is_active === 1 ? (
                      <span
                        className="
                    inline-flex items-center
                    rounded-full
                    bg-emerald-100
                    px-3 py-1
                    text-xs font-semibold
                    text-emerald-700
                    dark:bg-emerald-500/15
                    dark:text-emerald-300
                  "
                      >
                        ● Đang hoạt động
                      </span>
                    ) : (
                      <span
                        className="
                    inline-flex items-center
                    rounded-full
                    bg-red-100
                    px-3 py-1
                    text-xs font-semibold
                    text-red-700
                    dark:bg-red-500/15
                    dark:text-red-300
                  "
                      >
                        ● Đã chuyển đi
                      </span>
                    )}
                  </td>

                  {/* ACTION */}
                  <td className="px-4 py-4">
                    <div className="flex justify-center gap-2">
                      <button
                        title="Cập nhật thông tin nhân sự"
                        onClick={() => handleOpenEditModal(acc)}
                        className="
                    rounded-lg
                    p-2
                    text-blue-600
                    hover:bg-blue-100
                    dark:text-sky-400
                    dark:hover:bg-sky-500/15
                    transition
                  "
                      >
                        <Edit2 size={16} />
                      </button>

                      <button
                        title="xóa tài khoản"
                        onClick={() => handleDelete(acc.id)}
                        className="
                    rounded-lg
                    p-2
                    text-red-600
                    hover:bg-red-100
                    dark:text-red-400
                    dark:hover:bg-red-500/15
                    transition
                  "
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {accounts.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="
                py-14
                text-center
                text-slate-500
                dark:text-slate-400
              "
                  >
                    Không tìm thấy nhân sự phù hợp.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* ================= PAGINATION ================= */}

        <div
          className="
      flex flex-col gap-4
      sm:flex-row sm:items-center sm:justify-between
      border-t
      border-slate-200 dark:border-slate-700
      bg-slate-50 dark:bg-slate-800/40
      px-5 py-4
    "
        >
          <span className="text-sm text-slate-500 dark:text-slate-400">
            Tổng số:
            <span className="ml-1 font-semibold text-slate-900 dark:text-white">{meta.total}</span>
          </span>

          <div className="flex items-center justify-center gap-3">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="
          flex h-9 w-9 items-center justify-center
          rounded-lg
          border border-slate-300
          bg-white
          hover:bg-slate-100
          disabled:opacity-40
          dark:border-slate-600
          dark:bg-slate-700
          dark:hover:bg-slate-600
        "
            >
              <ChevronLeft size={18} />
            </button>

            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Trang {meta.page} / {meta.totalPages}
            </span>

            <button
              disabled={page === meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="
          flex h-9 w-9 items-center justify-center
          rounded-lg
          border border-slate-300
          bg-white
          hover:bg-slate-100
          disabled:opacity-40
          dark:border-slate-600
          dark:bg-slate-700
          dark:hover:bg-slate-600
        "
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Modal Form */}
      {isOpenModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setIsOpenModal(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl transition-all dark:bg-gray-900">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{editingId ? "Cập nhật thông tin nhân sự" : "Thêm nhân sự mới"}</h2>

              <button
                type="button"
                onClick={() => setIsOpenModal(false)}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {/* Họ tên */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Họ tên quân nhân <span className="text-red-500">*</span>
                </label>

                <input
                  required
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-gray-900 outline-none transition focus:border-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>

              {/* Rank + Position */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Cấp bậc</label>

                  <select
                    value={formData.rank}
                    onChange={(e) => setFormData({ ...formData, rank: e.target.value })}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-gray-900 outline-none focus:border-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  >
                    <option value="">Chọn cấp bậc...</option>

                    <option>Thiếu úy</option>
                    <option>Trung úy</option>
                    <option>Thượng úy</option>
                    <option>Đại úy</option>

                    <option>Thiếu tá</option>
                    <option>Trung tá</option>
                    <option>Thượng tá</option>
                    <option>Đại tá</option>

                    <option>Thiếu tướng</option>
                    <option>Trung tướng</option>
                    <option>Thượng tướng</option>
                    <option>Đại tướng</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Chức vụ bổ nhiệm</label>

                  <select
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-gray-900 outline-none focus:border-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  >
                    <option value="">-- Chọn chức vụ --</option>

                    {positions.map((p: any) => (
                      <option key={p.id} value={p.code}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Unit */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Đơn vị</label>

                <select
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-gray-900 outline-none focus:border-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                >
                  <option value="">Chọn đơn vị...</option>

                  {units.map((u) => (
                    <option key={u.id || u.name} value={u.name}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Ngày bổ nhiệm</label>

                  <input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-gray-900 outline-none focus:border-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:[color-scheme:dark]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Ngày kết thúc nhiệm kỳ</label>

                  <input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-gray-900 outline-none focus:border-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:[color-scheme:dark]"
                  />
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Trạng thái tại chức</label>

                <select
                  value={formData.is_active}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      is_active: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-gray-900 outline-none focus:border-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                >
                  <option value={1}>Đang hoạt động (Tại nhiệm)</option>
                  <option value={0}>Đã nghỉ / Điều chuyển công tác</option>
                </select>
              </div>

              {/* Footer */}
              <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 dark:border-gray-700 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setIsOpenModal(false)}
                  className="w-full rounded-xl border border-gray-300 px-5 py-2.5 font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800 sm:w-auto"
                >
                  Hủy
                </button>

                <button type="submit" className="w-full rounded-xl bg-emerald-600 px-5 py-2.5 font-medium text-white transition hover:bg-emerald-700 sm:w-auto">
                  Lưu lại
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!isDeleting) {
              setShowDeleteModal(false);
              setSelectedId(null);
            }
          }}
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl transition-all dark:bg-gray-900">
            {/* Icon */}
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M5.07 19h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4c-.77-1.33-2.69-1.33-3.46 0L3.34 16c-.77 1.33.19 3 1.73 3z" />
              </svg>
            </div>

            {/* Title */}
            <h2 className="mt-5 text-center text-xl font-semibold text-gray-900 dark:text-white">Xác nhận xóa tài khoản</h2>

            {/* Description */}
            <p className="mt-3 text-center text-sm leading-6 text-gray-600 dark:text-gray-300">
              Bạn có chắc chắn muốn <span className="font-semibold text-red-600 dark:text-red-400">xóa mềm {selectedIds.length} </span> tài khoản này?
              <br />
              Dữ liệu vẫn sẽ được lưu trong lịch sử và có thể phục hồi nếu cần.
            </p>

            {/* Actions */}
            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedId(null);
                }}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800 sm:w-auto"
              >
                Hủy
              </button>

              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDelete}
                className="w-full rounded-lg bg-red-600 px-4 py-2.5 font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {isDeleting ? "Đang xóa..." : "Xóa tài khoản"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
