import React from "react";
import { AlertCircle } from "lucide-react";

interface Props {
  deadlines: any[];
}

const StatusTab: React.FC<Props> = ({ deadlines }) => {

  const formatDateTime = (raw: any) => {
    if (!raw) return "—";
    const str = String(raw).includes("T")
      ? String(raw)
      : String(raw).replace(" ", "T");
    const dt = new Date(str);
    if (isNaN(dt.getTime())) return "Invalid Date";
    return dt.toLocaleString("vi-VN");
  };

  return (
    <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-amber-900 text-amber-300 rounded-xl">
          <AlertCircle size={24} />
        </div>
        <h2 className="text-2xl font-semibold text-amber-200">
          Trạng thái hạn nộp giáo án
        </h2>
      </div>

      {deadlines.length === 0 && (
        <p className="text-gray-400">Chưa có hạn nộp.</p>
      )}

      <div className="overflow-auto max-h-[420px] space-y-3">
        {deadlines.map((d: any) => {

          const status = d.status;     // 🔥 DÙNG TRỰC TIẾP TỪ BACKEND
          const submitted = d.submitted ?? 0;
          const required = d.requiredCount ?? 1;

          let color = "text-gray-200";
          if (status === "CHƯA NỘP") color = "text-red-400";
          if (status === "ĐANG NỘP") color = "text-yellow-300";
          if (status === "ĐÃ NỘP") color = "text-green-400";
          if (status === "NỘP TRỄ") color = "text-orange-400";
          if (status === "QUÁ HẠN") color = "text-pink-500";

          return (
            <div
              key={d.id}
              className="p-3 bg-gray-700 rounded-xl flex flex-col md:flex-row md:items-center md:justify-between"
            >
              <div className="text-gray-200">
                <p className="font-medium">
                  {d.title || `Tuần ${d.week} / Tháng ${d.month}`} —{" "}
                  {d.unit?.name || "Đơn vị của bạn"}
                </p>

                {/* 🔥 TIÊU ĐỀ HẠN */}
                {d.title && (
                  <p className="text-sm text-indigo-300">
                    {d.title}
                  </p>
                )}

                <p className="text-sm text-gray-300">
                  Hạn: {formatDateTime(d.dueDate)}
                </p>
              </div>

              <div className="mt-2 md:mt-0 text-sm text-right">
                <p className="text-gray-300">
                  Đã nộp:{" "}
                  <span className="font-semibold">
                    {submitted}/{required}
                  </span>{" "}
                  giáo án
                </p>

                <p className={color}>Trạng thái: {status}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StatusTab;
