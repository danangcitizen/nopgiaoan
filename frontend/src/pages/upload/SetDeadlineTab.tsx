import React, { useMemo, useState } from "react";
import { CalendarClock, Hash } from "lucide-react";
import deadlineApi from "../../api/deadlineApi";

interface Props {
  user: any;
  units: any[];
  childUnits: any[];
  setDeadlines: (d: any[]) => void;
}

const SetDeadlineTab: React.FC<Props> = ({
  user,
  units,
  childUnits,
  setDeadlines,
}) => {
  const [week, setWeek] = useState<number | "">(1);
  const [month, setMonth] = useState<number>(1);
  const [year, setYear] = useState<number>(new Date().getFullYear());
  // ✅ THÊM STATE CHO SỐ LƯỢNG CẦN NỘP
  const [requiredCount, setRequiredCount] = useState<number | "">(1);
  // const [unitId, setUnitId] = useState<string>("");
  const [unitIds, setUnitIds] = useState<string[]>([]);
  const [dueDate, setDueDate] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const [form, setForm] = useState({ title: "" });

  const assignedAt = useMemo(() => new Date(), []);



  const canAssign =
    !!user &&
    ["LU_DOAN", "TIEU_DOAN", "DAI_DOI"].includes(user.unitType);
  // =====================================================
  // 🎯 Đơn vị được phép giao
  // =====================================================
  const selectableUnits = useMemo(() => {
    if (!user) return [];

    if (user.unitType === "LU_DOAN") {
      return (childUnits || []).filter(
        (u) => u.type === "TIEU_DOAN" || u.type === "DAI_DOI"
      );
    }

    if (user.unitType === "TIEU_DOAN") {
      return (childUnits || []).filter((u) => u.type === "DAI_DOI");
    }

    if (user.unitType === "DAI_DOI") {
      return (childUnits || []).filter((u) => u.type === "TRUNG_DOI");
    }

    return [];
  }, [user, childUnits]);

  // =====================================================
  // 🚀 Submit
  // =====================================================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!canAssign) {
      alert("❌ Bạn không có quyền giao hạn.");
      return;
    }

    // if (!form.title.trim()) {
    //   alert("⚠ Vui lòng nhập tiêu đề hồ sơ / folder!");
    //   return;
    // }

    // if (!unitId) {
    //   alert("⚠ Vui lòng chọn đơn vị áp dụng!");
    //   return;
    // }
    if (!unitIds.length) {
      alert("⚠ Vui lòng chọn ít nhất 1 đơn vị áp dụng!");
      return;
    }

    if (!dueDate) {
      alert("⚠ Vui lòng chọn ngày giờ hạn nộp!");
      return;
    }

    const assigned = assignedAt;
    const due = new Date(dueDate);
    if (due < assigned) {
      alert("❌ Ngày giờ hạn nộp phải bằng hoặc sau ngày giao hạn");
      return;
    }

    const payload = {
      title: form.title,
      week,
      month,
      year,
      // unitId: Number(unitId),
      unitIds: unitIds.map((id) => Number(id)),
      dueDate,
      requiredCount
    };

    try {
      setLoading(true);

      await deadlineApi.create(payload);

      const list =
        user?.role === "ADMIN"
          ? await deadlineApi.getAll()
          : await deadlineApi.getMine();

      setDeadlines(Array.isArray(list) ? list : []);

      // alert("✅ Giao hạn thành công!, ");
      alert(`✅ Giao hạn thành công! Định mức yêu cầu: ${requiredCount} bản/đơn vị`);

      // reset
      setForm({ title: "" });
      setWeek(1);
      setMonth(1);
      setYear(new Date().getFullYear());
      // setUnitId("");
      setUnitIds([]);
      setDueDate("");
    } catch (err: any) {
      console.error(err);
      alert(err?.response?.data?.message || "❌ Lỗi giao hạn.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  if (!canAssign) {
    return (
      <p className="text-center text-red-400">
        ❌ Bạn không có quyền giao hạn.
      </p>
    );
  }

  return (
    <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700">
      {/* HEADER */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-purple-900 text-purple-300 rounded-xl">
          <CalendarClock size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-purple-200">
            Giao hạn nộp giáo án
          </h2>
          <p className="text-sm text-gray-300 mt-1">
            Quyền:{" "}
            <span className="text-white font-medium">
              {user.unitType === "LU_DOAN"
                ? "Lữ đoàn (giao TĐ/ĐĐ)"
                : user.unitType === "TIEU_DOAN"
                  ? "Tiểu đoàn (giao ĐĐ/TĐ)"
                  : "Đại đội (giao Trung đội)"}
            </span>
          </p>
        </div>
      </div>

      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-6 gap-6"
      >
        {/* TIÊU ĐỀ */}
        <div className="md:col-span-3">
          <label className="label">Tiêu đề hồ sơ / folder</label>
          <input
            type="text"
            className="input"
            placeholder="VD: Giáo án huấn luyện tuần 3 tháng 12 năm 2025"
            value={form.title}
            onChange={(e) =>
              setForm({ ...form, title: e.target.value })
            }
          />
        </div>

        {/* TUẦN */}
        <div className="md:col-span-1">
          <label className="label">Tuần</label>
          <select
            value={week}
            onChange={(e) => setWeek(Number(e.target.value))}
            className="input"
          >
            {[1, 2, 3, 4].map((w) => (
              <option key={w} value={w}>
                Tuần {w}
              </option>
            ))}
          </select>
        </div>

        {/* THÁNG */}
        <div className="md:col-span-1">
          <label className="label">Tháng</label>
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="input"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                Tháng {m}
              </option>
            ))}
          </select>
        </div>

        {/* NĂM */}
        <div className="md:col-span-1">
          <label className="label">Năm</label>
          <input
            type="number"
            min={2020}
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="input"
          />
        </div>

      {/* NGÀY GIỜ */}
      <div className="md:col-span-2">
                <label className="label">Ngày giờ hạn nộp</label>
                <input
                  type="datetime-local"
                  value={dueDate}
                  min={new Date(Date.now() + 60 * 1000).toISOString().slice(0, 16)} // > hiện tại 1 phút
                  onChange={(e) => {
                    const value = e.target.value;
                    const selected = new Date(value);
                    const now = new Date();

                    // ❌ không cho bằng hoặc quá khứ
                    if (selected <= now) {
                      alert("❌ Ngày giờ hạn nộp phải lớn hơn thời điểm hiện tại");
                      return;
                    }

                    // ✅ CHỈ set dueDate, KHÔNG đụng tuần / tháng / năm
                    setDueDate(value);
                  }}
                  className="input"
                />
      </div>

        {/* ĐƠN VỊ */}
        <div className="md:col-span-2">
          <label className="label">Đơn vị áp dụng</label>
          {/* <select
            multiple
            value={unitIds}
            onChange={(e) =>
              setUnitIds(
                Array.from(e.target.selectedOptions, (option) => option.value)
              )
            }
            className="input h-32"
          >
            {selectableUnits.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.type})
              </option>
            ))}
          </select> */}
          <div className="input h-40 overflow-y-auto p-2 space-y-2">
  {selectableUnits.map((u) => {
    const checked = unitIds.includes(String(u.id));

    return (
      <label
        key={u.id}
        className="flex items-center gap-3 cursor-pointer hover:bg-gray-700 p-2 rounded-lg"
      >
        <input
          type="checkbox"
          value={u.id}
          checked={checked}
          onChange={(e) => {
            if (e.target.checked) {
              setUnitIds([...unitIds, String(u.id)]);
            } else {
              setUnitIds(
                unitIds.filter((id) => id !== String(u.id))
              );
            }
          }}
          className="accent-green-600 w-4 h-4"
        />

        <span className="text-sm text-gray-200">
          {u.name} ({u.type})
        </span>
      </label>
    );
  })}
</div>

          {selectableUnits.length === 0 && (
            <p className="text-sm text-yellow-300 mt-2">
              ⚠ Không có đơn vị cấp dưới để giao hạn
            </p>
          )}
        </div>
        {/* ✅ Ô NHẬP SỐ LƯỢNG CẦN NỘP (REQUIRED COUNT) */}
        <div className="md:col-span-1">
                <label className="label flex items-center gap-1">
                  <span className="">Số lượng cần nộp</span>
                </label>
                <input                
                  type="number"
                  min="1"
                  step="1"
                  value={requiredCount}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    // Ép kiểu về số nguyên dương, nếu xóa trống hoặc nhập lỗi thì mặc định là 1
                    setRequiredCount(isNaN(val) || val < 1 ? 1 : val);
                  }}
                  onKeyDown={(e) => {
                    // Chặn các ký tự không phải số nguyên dương
                    if (["e", "E", "-", "+", "."].includes(e.key)) {
                      e.preventDefault();
                    }
                  }}
                  className="input border-sky-900/30 focus:border-sky-500 transition-all font-medium"
                  placeholder="VD: 1, 2, 5..."
                />
                <p className="text-[10px] text-gray-500 mt-1 italic">
                  * Định mức bài nộp/đơn vị
                </p>
        </div>
        

        {/* SUBMIT */}
        <div className="md:col-span-6 flex justify-end pt-4">
          <button
            disabled={loading}
            className={`px-8 py-2.5 rounded-xl font-medium text-white transition ${loading
                ? "bg-purple-900/60 cursor-not-allowed"
                : "bg-purple-700 hover:bg-purple-600"
              }`}
          >
            {loading ? "Đang giao..." : "Giao hạn"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SetDeadlineTab;
