import dayjs from "dayjs";

interface ProgressDetail {
  deadlineId: number;
  week: number;
  month: number;
  dueDate: string;
  completed: boolean;
}

export default function ProgressDetailModal({
  details,
  onClose,
}: {
  details: ProgressDetail[];
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
      <div className="bg-white rounded-2xl w-[420px] max-h-[80vh] overflow-y-auto shadow-xl">
        {/* HEADER */}
        <div className="px-5 py-4 border-b flex justify-between items-center">
          <h2 className="font-semibold text-gray-800">
            Chi tiết tiến trình
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-lg"
          >
            ✕
          </button>
        </div>

        {/* BODY */}
        <div className="p-5 space-y-3">
          {details.map((d) => {
            const isLate =
              !d.completed &&
              dayjs(d.dueDate).isBefore(dayjs(), "day");

            return (
              <div
                key={d.deadlineId}
                className={`
                  flex items-center justify-between
                  px-4 py-3 rounded-xl border
                  ${
                    d.completed
                      ? "bg-green-50 border-green-200"
                      : isLate
                      ? "bg-red-50 border-red-200"
                      : "bg-yellow-50 border-yellow-200"
                  }
                `}
              >
                <div>
                  <div className="font-medium text-gray-800">
                    Tuần {d.week} / Tháng {d.month}
                  </div>
                  <div className="text-xs text-gray-500">
                    Hạn: {dayjs(d.dueDate).format("DD/MM/YYYY")}
                  </div>
                </div>

                <div className="text-sm font-medium">
                  {d.completed && (
                    <span className="text-green-600">
                      ✔ Đã nộp
                    </span>
                  )}
                  {!d.completed && isLate && (
                    <span className="text-red-600">
                      ⚠ Trễ hạn
                    </span>
                  )}
                  {!d.completed && !isLate && (
                    <span className="text-yellow-600">
                      ⏳ Chưa nộp
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          {details.length === 0 && (
            <div className="text-sm text-gray-500 text-center py-6">
              Chưa có dữ liệu deadline
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
