import React, { useEffect, useState } from "react";
import deadlineApi from "../api/deadlineApi";
import unitApi from "../api/unitApi";
import { Pencil, Trash2, PlusCircle } from "lucide-react";

interface Deadline {
  id: number;
  week: number;
  month: number;
  year: number;
  dueDate: string;
  appliesToAll: boolean;
  unitId?: number;
  unit?: { id: number; name: string };
}

interface Unit {
  id: number;
  name: string;
  type: string;
}

const DeadlineManager: React.FC = () => {
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<Deadline | null>(null);

  const [form, setForm] = useState({
    week: "",
    month: "",
    year: "",
    dueDate: "",
    appliesToAll: true,
    unitId: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Deadlines: unwrap data → array
      const dl = await deadlineApi.getAll();
      setDeadlines(Array.isArray(dl) ? dl : []);
  
      // Units: unwrap array
      const u = await unitApi.getUnits();
      setUnits(Array.isArray(u) ? u : []);
  
    } catch (err) {
      console.error("Lỗi load dữ liệu:", err);
    }
  };
  

  const handleSubmit = async () => {
    const payload = {
      ...form,
      week: Number(form.week),
      month: Number(form.month),
      year: Number(form.year),
      unitId: form.appliesToAll ? null : Number(form.unitId),
    };
    

    if (editing) {
      await deadlineApi.update(editing.id, payload);
    } else {
      await deadlineApi.create(payload);
    }

    await loadData();
    setOpenForm(false);
    setEditing(null);

    setForm({
      week: "",
      month: "",
      year: "",
      dueDate: "",
      appliesToAll: true,
      unitId: "",
    });
  };

  const startEdit = (d: Deadline) => {
    setEditing(d);
    setForm({
      week: String(d.week),
      month: String(d.month),
      year: String(d.year),
      dueDate: d.dueDate.slice(0, 16),
      appliesToAll: d.appliesToAll,
      unitId: d.unitId ? String(d.unitId) : "",
    });
    setOpenForm(true);
  };

  const remove = async (id: number) => {
    if (window.confirm("Bạn chắc muốn xoá hạn nộp?")) {
      await deadlineApi.delete(id);
      await loadData();
    }
  };

  return (
    <div className="space-y-6">
      {/* TITLE */}
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold">Quản lý hạn nộp giáo án</h1>

        <button
          onClick={() => {
            setEditing(null);
            setOpenForm(true);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg"
        >
          <PlusCircle size={18} />
          Thêm hạn nộp
        </button>
      </div>

      {/* LIST */}
      <div className="bg-white p-5 rounded-xl shadow-md">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="p-2">Tuần</th>
              <th className="p-2">Tháng</th>
              <th className="p-2">Năm</th>
              <th className="p-2">Hạn nộp</th>
              <th className="p-2">Áp dụng</th>
              <th className="p-2">Đơn vị</th>
              <th className="p-2 text-right">Hành động</th>
            </tr>
          </thead>

          <tbody>
            {deadlines.map((d) => (
              <tr key={d.id} className="border-b">
                <td className="p-2">{d.week}</td>
                <td className="p-2">{d.month}</td>
                <td className="p-2">{d.year}</td>
                <td className="p-2">
                  {new Date(d.dueDate).toLocaleString("vi-VN")}
                </td>
                <td className="p-2">
                  {d.appliesToAll ? (
                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded-lg text-xs">
                      Tất cả đơn vị
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs">
                      Riêng đơn vị
                    </span>
                  )}
                </td>
                <td className="p-2">{d.unit?.name || "-"}</td>

                <td className="p-2 text-right">
                  <button
                    onClick={() => startEdit(d)}
                    className="text-blue-600 hover:text-blue-700 mr-3"
                  >
                    <Pencil size={17} />
                  </button>
                  <button
                    onClick={() => remove(d.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 size={17} />
                  </button>
                </td>
              </tr>
            ))}

            {deadlines.length === 0 && (
              <tr>
                <td
                  className="text-center p-4 text-gray-500"
                  colSpan={7}
                >
                  Chưa có hạn nộp nào
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* FORM */}
      {openForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white w-[500px] p-6 rounded-xl shadow-lg space-y-4">

            <h2 className="text-lg font-semibold">
              {editing ? "Chỉnh sửa hạn nộp" : "Thêm hạn nộp"}
            </h2>

            {/* WEEK */}
            <input
              className="w-full border p-2 rounded-lg"
              placeholder="Tuần"
              value={form.week}
              onChange={(e) => setForm({ ...form, week: e.target.value })}
            />

            {/* MONTH */}
            <input
              className="w-full border p-2 rounded-lg"
              placeholder="Tháng"
              value={form.month}
              onChange={(e) => setForm({ ...form, month: e.target.value })}
            />

            {/* YEAR */}
            <input
              className="w-full border p-2 rounded-lg"
              placeholder="Năm"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
            />

            {/* DATE */}
            <label className="font-medium">Hạn nộp</label>
            <input
              type="datetime-local"
              className="w-full border p-2 rounded-lg"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />

            {/* APPLY ALL */}
            <div className="flex items-center gap-2 mt-2">
              <input
                type="checkbox"
                checked={form.appliesToAll}
                onChange={(e) =>
                  setForm({ ...form, appliesToAll: e.target.checked })
                }
              />
              <span className="font-medium">Áp dụng cho tất cả đơn vị</span>
            </div>

            {/* UNIT SELECT */}
            {!form.appliesToAll && (
              <select
                className="w-full border p-2 rounded-lg"
                value={form.unitId}
                onChange={(e) => setForm({ ...form, unitId: e.target.value })}
              >
                <option value="">-- Chọn đơn vị --</option>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            )}

            {/* BUTTONS */}
            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => {
                  setOpenForm(false);
                  setEditing(null);
                }}
                className="px-4 py-2 bg-gray-200 rounded-lg"
              >
                Hủy
              </button>

              <button
                onClick={handleSubmit}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg"
              >
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeadlineManager;
