import React, { useMemo, useState } from "react";
import { CalendarClock, Hash } from "lucide-react";
import deadlineApi from "../api/deadlineApi";
import { log } from "console";
import { toast } from "react-toastify";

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
  const [requiredCount, setRequiredCount] = useState<number | "">(1);
  const [unitIds, setUnitIds] = useState<string[]>([]);
  const [dueDate, setDueDate] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const [form, setForm] = useState({ title: "" }); 
  // Kiểm tra quyền hạn
  const canAssign =
    !!user && ["LU_DOAN", "TIEU_DOAN", "DAI_DOI", "LU_DOAN_C_UY", "TIEU_DOAN_CTV"].includes(user.unitType);

  // Lọc các đơn vị cấp dưới có thể giao bài
  const selectableUnits = useMemo(() => {
    if (!user || !childUnits) return [];

    if (user.unitType === "LU_DOAN") {
      return childUnits.filter(
        (u) => u.type === "TIEU_DOAN" || u.type === "DAI_DOI"
      );
    }
    if (user.unitType === "TIEU_DOAN") {
      return childUnits.filter((u) => u.type === "DAI_DOI");
    }
    if (user.unitType === "DAI_DOI") {
      return childUnits.filter((u) => u.type === "TRUNG_DOI");
    }

    if (user.unitType === "LU_DOAN_C_UY") {
      return childUnits.filter(
        (u) => u.type === "TIEU_DOAN_CTV" || u.type === "DAI_DOI_CTV"
      );
    }
    if (user.unitType === "TIEU_DOAN_CTV") {
      return childUnits.filter((u) => u.type === "DAI_DOI_CTV");
    }
 
 
    return [];
  }, [user, childUnits]);
  // Xử lý gửi dữ liệu lên hệ thống
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
  
    if (loading) return;
  
    if (!canAssign) {
      toast.error("Bạn không có quyền giao hạn.");
      return;
    }
  
    if (!unitIds.length) {
      toast.warning("Vui lòng chọn ít nhất 1 đơn vị áp dụng.");
      return;
    }
  
    if (!month || !year) {
      toast.warning("Vui lòng chọn tháng và năm.");
      return;
    }
  
    if (!dueDate) {
      toast.warning("Vui lòng chọn ngày giờ hạn nộp.");
      return;
    }
  
    const due = new Date(dueDate);
  
    if (due.getTime() < Date.now() - 60 * 1000) {
      toast.error("Ngày giờ hạn nộp phải bằng hoặc sau thời gian hiện tại.");
      return;
    }
  
    const finalRequiredCount =
      requiredCount === "" ? 1 : Number(requiredCount);
  
    if (finalRequiredCount < 1) {
      toast.warning("Định mức yêu cầu phải lớn hơn 0.");
      return;
    }
  
    const payload = {
      title: form.title.trim(),
      week: week === "" ? null : Number(week),
      month: Number(month),
      year: Number(year),
      unitIds: [...new Set(unitIds.map(Number))],
      dueDate,
      requiredCount: finalRequiredCount,
    };
  
    const toastId = toast.loading("Đang giao hạn...");
  console.log('payload',payload);
  
    try {
      setLoading(true);
  
      await deadlineApi.create(payload);
  
      const list =
        user?.role === "ADMIN"
          ? await deadlineApi.getAll()
          : await deadlineApi.getMine();
  
      setDeadlines(Array.isArray(list) ? list : []);
  
      toast.update(toastId, {
        render: `Giao hạn thành công! (${payload.requiredCount} bản/đơn vị)`,
        type: "success",
        isLoading: false,
        autoClose: 2500,
        closeButton: true,
      });
  
      setForm({ title: "" });
      setWeek(1);
      setMonth(1);
      setYear(new Date().getFullYear());
      setUnitIds([]);
      setDueDate("");
      setRequiredCount(1);
    } catch (err: any) {
      console.error(err);
  
      toast.update(toastId, {
        render: err?.response?.data?.message || "Giao hạn thất bại.",
        type: "error",
        isLoading: false,
        autoClose: 3000,
        closeButton: true,
      });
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
    <div
      className="   dark:border-slate-800   bg-white
    dark:bg-slate-800/80 p-6 rounded-2xl border border-gray-700"
    >
      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="
          grid
          grid-cols-1
          sm:grid-cols-2
          xl:grid-cols-6
          gap-5
        "
      >
        {/* ================= TIÊU ĐỀ ================= */}
        <div className="xl:col-span-3">
          <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Tiêu đề hồ sơ / folder
          </label>

          <input
            type="text"
            value={form.title}
            placeholder="VD: Giáo án huấn luyện tuần 3 tháng 12 năm 2025"
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="
        w-full
        rounded-xl
        border
        border-slate-300
        dark:border-slate-600
        bg-white
        dark:bg-slate-700
        text-slate-800
        dark:text-slate-100
        placeholder:text-slate-400
        dark:placeholder:text-slate-500
        px-4
        py-2.5
        focus:border-sky-500
        focus:ring-2
        focus:ring-sky-500/20
        outline-none
        transition
      "
          />
        </div>

        {/* ================= TUẦN ================= */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Tuần
          </label>

          <select
            value={week}
            onChange={(e) => setWeek(Number(e.target.value))}
            className="
        w-full
        rounded-xl
        border
        border-slate-300
        dark:border-slate-600
        bg-white
        dark:bg-slate-700
        text-slate-800
        dark:text-slate-100
        px-4
        py-2.5
        focus:border-sky-500
        focus:ring-2
        focus:ring-sky-500/20
        outline-none
      "
          >
            {[1, 2, 3, 4].map((w) => (
              <option key={w} value={w}>
                Tuần {w}
              </option>
            ))}
          </select>
        </div>

        {/* ================= THÁNG ================= */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Tháng
          </label>

          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="
        w-full
        rounded-xl
        border
        border-slate-300
        dark:border-slate-600
        bg-white
        dark:bg-slate-700
        text-slate-800
        dark:text-slate-100
        px-4
        py-2.5
        focus:border-sky-500
        focus:ring-2
        focus:ring-sky-500/20
        outline-none
      "
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                Tháng {m}
              </option>
            ))}
          </select>
        </div>

        {/* ================= NĂM ================= */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Năm
          </label>

          <input
            type="number"
            min={2020}
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="
        w-full
        rounded-xl
        border
        border-slate-300
        dark:border-slate-600
        bg-white
        dark:bg-slate-700
        text-slate-800
        dark:text-slate-100
        px-4
        py-2.5
        focus:border-sky-500
        focus:ring-2
        focus:ring-sky-500/20
        outline-none
      "
          />
        </div>

        {/* ================= HẠN NỘP ================= */}
        <div className="xl:col-span-2">
          <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Ngày giờ hạn nộp
          </label>

          <input
            type="datetime-local"
            value={dueDate}
            min={new Date(Date.now() + 60 * 1000).toISOString().slice(0, 16)}
            onChange={(e) => {
              const value = e.target.value;
              const selected = new Date(value);

              if (selected <= new Date()) {
                alert("❌ Ngày giờ hạn nộp phải lớn hơn thời điểm hiện tại");
                return;
              }

              setDueDate(value);
            }}
            className="
        w-full
        rounded-xl
        border
        border-slate-300
        dark:border-slate-600
        bg-white
        dark:bg-slate-700
        text-slate-800
        dark:text-slate-100
        px-4
        py-2.5
        focus:border-sky-500
        focus:ring-2
        focus:ring-sky-500/20
        outline-none
      "
          />
        </div>

        {/* ================= ĐƠN VỊ ================= */}
        <div className="xl:col-span-2">
          <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Đơn vị áp dụng
          </label>

          <div
            className="
        h-52
        overflow-y-auto

        rounded-xl

        border
        border-slate-300
        dark:border-slate-600

        bg-slate-50
        dark:bg-slate-700

        p-3

        space-y-2
      "
          >
            {selectableUnits.map((u) => {
              const checked = unitIds.includes(String(u.id));

              return (
                <label
                  key={u.id}
                  className="
              flex
              items-center
              gap-3

              rounded-lg

              p-2

              cursor-pointer

              hover:bg-slate-100
              dark:hover:bg-slate-600

              transition
            "
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    value={u.id}
                    className="h-4 w-4 accent-sky-600"
                    onChange={(e) => {
                      if (e.target.checked) {
                        setUnitIds([...unitIds, String(u.id)]);
                      } else {
                        setUnitIds(unitIds.filter((id) => id !== String(u.id)));
                      }
                    }}
                  />

                  <span className="text-sm text-slate-700 dark:text-slate-200">
                    {u.name} ({u.type})
                  </span>
                </label>
              );
            })}
          </div>

          {selectableUnits.length === 0 && (
            <p className="mt-2 text-sm text-amber-600 dark:text-amber-400">
              ⚠ Không có đơn vị cấp dưới để giao hạn
            </p>
          )}
        </div>

        {/* ================= REQUIRED COUNT ================= */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Số lượng cần nộp
          </label>

          <input
            type="number"
            min={1}
            step={1}
            value={requiredCount}
            onChange={(e) => {
              const val = parseInt(e.target.value);
              setRequiredCount(isNaN(val) || val < 1 ? 1 : val);
            }}
            onKeyDown={(e) => {
              if (["e", "E", "-", "+", "."].includes(e.key)) {
                e.preventDefault();
              }
            }}
            placeholder="VD: 1, 2, 5..."
            className="
        w-full
        rounded-xl
        border
        border-slate-300
        dark:border-slate-600
        bg-white
        dark:bg-slate-700
        text-slate-800
        dark:text-slate-100
        px-4
        py-2.5
        focus:border-sky-500
        focus:ring-2
        focus:ring-sky-500/20
        outline-none
      "
          />

          <p className="mt-2 text-xs italic text-slate-500 dark:text-slate-400">
            * Định mức bài nộp / đơn vị
          </p>
        </div>

        {/* ================= SUBMIT ================= */}
        <div
          className="
      xl:col-span-6

      flex

      justify-end

      border-t
      border-slate-200
      dark:border-slate-700

      pt-6
      mt-2
    "
        >
          <button
            disabled={loading}
            className="
        w-full
        sm:w-auto

        rounded-xl

        bg-sky-600
        hover:bg-sky-700

        disabled:bg-slate-400
        dark:disabled:bg-slate-700

        px-8
        py-3

        font-medium

        text-white

        transition

        disabled:cursor-not-allowed
      "
          >
            {loading ? "Đang giao..." : "Giao hạn"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SetDeadlineTab;
