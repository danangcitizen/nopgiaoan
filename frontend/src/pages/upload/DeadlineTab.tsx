import React, { useState } from "react";
import { Clock } from "lucide-react";

export default function DeadlineTab({ deadlines, units, user }: any) {
  if (!user) return null;
  const [filterWeek, setFilterWeek] = useState<string>("");
  const [filterMonth, setFilterMonth] = useState<string>("");
  const [filterKeyword, setFilterKeyword] = useState<string>("");
  const [showExpired, setShowExpired] = useState<boolean>(false);
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");




  // ======================
  // 🔥 Lọc theo cấp người dùng
  // ======================
  let filtered = deadlines;

  // 1️⃣ CHẶN TUẦN SAI
  filtered = filtered.filter(
    (d: any) => d.week >= 1 && d.week <= 4
  );

  // 2️⃣ FILTER TUẦN
  if (filterWeek) {
    filtered = filtered.filter(
      (d: any) => Number(d.week) === Number(filterWeek)
    );
  }

  // 3️⃣ FILTER THÁNG
  if (filterMonth) {
    filtered = filtered.filter(
      (d: any) => Number(d.month) === Number(filterMonth)
    );
  }
  // 3️⃣ FILTER THEO NGÀY (dueDate)
  if (fromDate) {
    const from = new Date(fromDate);
    from.setHours(0, 0, 0, 0);

    filtered = filtered.filter(
      (d: any) => new Date(d.dueDate) >= from
    );
  }

  if (toDate) {
    const to = new Date(toDate);
    to.setHours(23, 59, 59, 999);

    filtered = filtered.filter(
      (d: any) => new Date(d.dueDate) <= to
    );
  }


  // 4️⃣ FILTER THEO TRẠNG THÁI HẾT HẠN (STATE)
  if (!showExpired) {
    const now = new Date();
    filtered = filtered.filter(
      (d: any) => new Date(d.dueDate) >= now
    );
  }

  // 5️⃣ FILTER KEYWORD
  if (filterKeyword.trim()) {
    const kw = filterKeyword.toLowerCase();
    filtered = filtered.filter(
      (d: any) =>
        d.unit?.name?.toLowerCase().includes(kw) ||
        d.assignedUnitName?.toLowerCase().includes(kw) ||
        d.title?.toLowerCase().includes(kw)
    );
  }

  // 4️⃣ FILTER THEO CẤP USER (RẤT QUAN TRỌNG: dùng filtered)
  if (user.unitType === "DAI_DOI") {
    filtered = filtered.filter(
      (d: any) =>
        d.unitId === user.unitId ||
        d.assignedBy === "TIEU_DOAN" ||
        d.assignedBy === "LU_DOAN"
    );
  }

  if (user.unitType === "TRUNG_DOI") {
    filtered = filtered.filter(
      (d: any) => d.unitId === user.unitId
    );
  }




  // ===============================
  // 🔥 Sort chuẩn theo cấp giao hạn và tên đơn vị giao hạn
  // ===============================
  const rank = { LU_DOAN: 1, TIEU_DOAN: 2, DAI_DOI: 3 };

  filtered = [...filtered].sort((a: any, b: any) => {
    const rankA = rank[a.assignedUnitType] ?? 99;
    const rankB = rank[b.assignedUnitType] ?? 99;

    // 1️⃣ Sort theo cấp giao hạn
    if (rankA !== rankB) {
      return rankA - rankB;
    }

    // 2️⃣ Sort theo tên đơn vị giao hạn (AN TOÀN)
    return (a.assignedUnitName ?? "").localeCompare(
      b.assignedUnitName ?? ""
    );
  });


  // ======================
  // 🔥 Lấy tên đơn vị giao hạn
  // ======================
  const getAssignedUnitName = (d: any) => d.assignedUnitName || "";

  return (
    <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700">
      {/* ===== HEADER ===== */}
      <div className="flex items-center gap-3 mb-3">
        <div className="p-3 bg-yellow-900 text-yellow-300 rounded-xl">
          <Clock size={24} />
        </div>
        <h2 className="text-2xl font-semibold text-yellow-200">
          Hạn nộp các đơn vị
        </h2>
      </div>

      {/* ===== FILTER BAR ===== */}
      <div className="flex flex-wrap gap-3 mb-4">
        <select
          className="bg-gray-700 text-gray-200 text-sm rounded-lg px-3 py-2"
          value={filterWeek}
          onChange={(e) => setFilterWeek(e.target.value)}
        >
          <option value="">Tất cả tuần</option>
          {[1, 2, 3, 4].map((w) => (
            <option key={w} value={w}>
              Tuần {w}
            </option>
          ))}
        </select>



        {/* FILTER THÁNG */}
        <select
          className="bg-gray-700 text-gray-200 text-sm rounded-lg px-3 py-2"
          value={filterMonth}
          onChange={(e) => setFilterMonth(e.target.value)}
        >
          <option value="">Tất cả tháng</option>
          {[...Array(12)].map((_, i) => (
            <option key={i + 1} value={i + 1}>
              Tháng {i + 1}
            </option>
          ))}
        </select>
        {/* FILTER NGÀY */}
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="bg-gray-700 text-gray-200 text-sm rounded-lg px-3 py-2"
          />
          <span className="text-gray-400">→</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="bg-gray-700 text-gray-200 text-sm rounded-lg px-3 py-2"
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-300 mt-2">
          <input
            type="checkbox"
            checked={showExpired}
            onChange={(e) => setShowExpired(e.target.checked)}
          />
          Hiển thị cả hạn đã kết thúc
        </label>
      </div>

      {/* ===== TABLE ===== */}
      <div className="max-h-[550px] overflow-y-auto pr-2">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-700/40 border-b border-gray-600">
              <th className="p-2 text-left">Đơn vị</th>
              <th className="p-2 text-left">Tuần / Tháng</th>
              <th className="p-2 text-left">Hạn nộp</th>
              <th className="p-2 text-left">Cần nộp</th>
              <th className="p-2 text-left">Đã nộp</th>
              <th className="p-2 text-left">Trạng thái</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((d: any, index: number) => {
              const prev = filtered[index - 1];
              const showGroup =
                !prev ||
                prev.assignedUnitName !== d.assignedUnitName ||
                prev.assignedUnitType !== d.assignedUnitType;

              return (
                <React.Fragment key={d.id}>
                  {/* ===== GROUP HEADER ===== */}
                  {showGroup && (
                    <tr className="bg-gray-700/60">
                      <td colSpan={6} className="p-2 font-bold text-yellow-300">
                        {d.assignedUnitName}
                      </td>
                    </tr>
                  )}

                  {/* ===== ROW ===== */}
                  <tr className="border-b border-gray-700 hover:bg-gray-700/40">
                    <td className="p-2 text-gray-200">
                      {d.unit?.name || ""}
                    </td>

                    <td className="p-2 text-gray-300">
                      Tuần {d.week} / Tháng {d.month}
                      {d.title && (
                        <div className="text-xs text-indigo-300 italic mt-0.5">
                          {d.title}
                        </div>
                      )}
                    </td>

                    <td className="p-2 text-gray-300">
                      {new Date(d.dueDate).toLocaleString("vi-VN")}
                    </td>

                    <td className="p-2 text-gray-300">
                      {d.requiredCount}
                    </td>

                    <td className="p-2 text-gray-300">
                      {d.submitted}
                    </td>

                    <td className="p-2 font-semibold">
                      {d.status === "ĐÃ NỘP" && (
                        <span className="text-green-400">ĐÃ NỘP</span>
                      )}
                      {d.status === "ĐANG NỘP" && (
                        <span className="text-yellow-300">ĐANG NỘP</span>
                      )}
                      {d.status === "CHƯA NỘP" && (
                        <span className="text-red-400">CHƯA NỘP</span>
                      )}
                      {d.status === "NỘP TRỄ" && (
                        <span className="text-orange-400">NỘP TRỄ</span>
                      )}
                      {d.status === "QUÁ HẠN" && (
                        <span className="text-pink-500">QUÁ HẠN</span>
                      )}
                    </td>
                  </tr>
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ===== EMPTY ===== */}
      {filtered.length === 0 && (
        <p className="text-gray-400 text-center mt-4">
          Không có hạn nộp nào.
        </p>
      )}
    </div>
  );

}
