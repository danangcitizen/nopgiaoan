import React, { useEffect, useMemo, useState } from "react";
import lessonApi from "../../api/lessonApi";
import { downloadGroupZip } from "../../utils/downloadZip";

export default function SubordinateLessonsTab({ user }: any) {
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // ======================
  // FETCH DATA
  // ======================
  useEffect(() => {
    if (!user?.unitId) return;

    setLoading(true);
    lessonApi
      .getVisible() // API trả về danh sách lesson/group
      .then((res) => {
        // chỉ lấy cấp dưới
        const filtered = res.filter(
          (l: any) => l.unit.id !== user.unitId
        );
        setList(filtered);
      })
      .finally(() => setLoading(false));
  }, [user?.unitId]);

  // ======================
  // GROUP THEO groupId
  // ======================
  const groupedList = useMemo(() => {
    const map: Record<number, any> = {};

    for (const l of list) {
      if (!map[l.groupId]) {
        map[l.groupId] = {
          groupId: l.groupId,
          unitName: l.unit.name,
          week: l.week,
          month: l.month,
          title: l.title,
          fileName: l.fileName,
          submittedAt: l.submittedAt,
          status: l.status,
        };
      }
    }

    return Object.values(map);
  }, [list]);



  return (
    <div className="bg-slate-800/90 p-6 rounded-2xl border border-slate-700 shadow-lg">
      <h2 className="text-xl font-bold text-blue-300 mb-4">
        📦 Giáo án cấp dưới (ZIP)
      </h2>

      <div className="overflow-x-auto rounded-xl border border-slate-700">
        <table className="w-full text-sm text-slate-200">
          <thead className="bg-slate-700/80 text-slate-100">
            <tr>
              <th className="p-3 text-left">Đơn vị</th>
              <th className="p-3 text-left">Tuần / Tháng</th>
              <th className="p-3 text-left">Tiêu đề</th>
              <th className="p-3 text-left">Hồ sơ</th>
              <th className="p-3 text-left">Ngày nộp</th>
              <th className="p-3 text-center">Tải</th>
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td
                  colSpan={6}
                  className="p-6 text-center text-slate-400"
                >
                  Đang tải dữ liệu...
                </td>
              </tr>
            )}

            {!loading && groupedList.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="p-6 text-center text-slate-400 italic"
                >
                  📭 Chưa có giáo án cấp dưới
                </td>
              </tr>
            )}

            {!loading &&
              groupedList.map((g: any) => (
                <tr
                  key={g.groupId}
                  className="border-b border-slate-700 hover:bg-slate-700/50"
                >
                  <td className="p-3 font-medium text-sky-300">
                    {g.unitName}
                  </td>

                  <td className="p-3 text-slate-300">
                    Tuần {g.week} / Tháng {g.month}
                  </td>

                  <td className="p-3 text-slate-200">
                    {g.title || "—"}
                  </td>

                  <td className="p-3 text-green-300">
                    📦 ZIP ({g.groupId})
                  </td>

                  <td className="p-3 text-slate-400">
                    {new Date(g.submittedAt).toLocaleString(
                      "vi-VN"
                    )}
                  </td>

                  <td className="p-3 text-center">
                    <button
                      onClick={() => downloadGroupZip(g)}
                      className="inline-flex items-center gap-1
                        px-3 py-1 rounded-lg
                        bg-sky-600/20 text-sky-300
                        hover:bg-sky-600 hover:text-white
                        transition"
                    >
                      ⬇ ZIP
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
