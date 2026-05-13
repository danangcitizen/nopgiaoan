import { useState } from "react";
import ProgressDetailModal from "./ProgressDetailModal";

interface ProgressDetail {
  deadlineId: number;
  week: number;
  month: number;
  dueDate: string;
  completed: boolean;
}

interface ProgressData {
  completed: number;
  total: number;
  percent: number;
  details: ProgressDetail[];
}

export default function ProgressCard({
  data,
}: {
  data: ProgressData;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* CARD */}
      <div
        onClick={() => setOpen(true)}
        className="
          bg-gradient-to-br from-green-600 to-emerald-700
          rounded-2xl p-5 text-white shadow-lg
          cursor-pointer hover:scale-[1.01] transition
          max-w-md
        "
      >
        <div className="text-sm opacity-90">
          Tiến trình nộp giáo án
        </div>

        <div className="flex items-end gap-2 mt-2">
          <span className="text-3xl font-bold">
            {data.completed}/{data.total}
          </span>
          <span className="text-sm opacity-80 mb-1">
            kỳ
          </span>
        </div>

        {/* Progress bar */}
        <div className="mt-3 w-full h-2 bg-white/30 rounded-full overflow-hidden">
          <div
            className="h-full bg-white rounded-full transition-all"
            style={{ width: `${data.percent}%` }}
          />
        </div>

        <div className="text-xs mt-2 opacity-80">
          Hoàn thành {data.percent}%
        </div>

        <div className="text-xs mt-1 opacity-70 italic">
          Nhấn để xem chi tiết
        </div>
      </div>

      {/* MODAL */}
      {open && (
        <ProgressDetailModal
          details={data.details}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
