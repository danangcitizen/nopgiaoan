import React, { useState } from "react";
import { toast } from "react-toastify";

import lessonApi from "../../api/lessonApi";
import { RecentLessonGroup } from "../../api/dashboardApi";

import StatusBadge from "./StatusBadge";
import { formatDateTime } from "./helpers";


interface Props {
  loading: boolean;
  lesson?: RecentLessonGroup | null;
}

const RecentLessonCard: React.FC<Props> = ({
  loading,
  lesson,
}) => {

  const [visible, setVisible] = useState(true);

  const downloadGroupZip = async (
    ls: RecentLessonGroup
  ) => {
    if (
      !ls ||
      ls.groupId === undefined ||
      ls.groupId === null ||
      isNaN(Number(ls.groupId))
    ) {
      toast.error(
        "❌ Không tìm thấy mã nhóm hợp lệ."
      );
      return;
    }

    try {
      const res = await lessonApi.smartDownload(ls);

      if (
        res.data instanceof Blob &&
        res.data.type === "application/json"
      ) {
        const text = await res.data.text();
        const error = JSON.parse(text);

        toast.error(
          error.message || "Không tìm thấy file."
        );
        return;
      }

      const blob = new Blob([res.data], {
        type: "application/zip",
      });

      const url =
        window.URL.createObjectURL(blob);

      const link =
        document.createElement("a");

      link.href = url;
      link.download = `${ls.title}.zip`;

      document.body.appendChild(link);

      link.click();

      document.body.removeChild(link);

      window.URL.revokeObjectURL(url);

      toast.success("Đang tải file...");
    } catch (err) {
      console.error(err);

      toast.error(
        "Không thể tải xuống tập tin."
      );
    }
  };


  if (!visible) return null;
  return (
<div className="relative rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 dark:border-sky-700 dark:bg-sky-900/20">
  <button
    onClick={() => setVisible(false)}
    className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full text-slate-500 hover:bg-slate-200 dark:hover:bg-gray-700"
  >
    ✕
  </button>

  {loading ? (
    <div className="h-5 w-40 animate-pulse rounded bg-slate-200 dark:bg-gray-700" />
  ) : !lesson ? (
    <div className="text-sm text-slate-500 dark:text-gray-400">
      📌 Chưa có giáo án nào được nộp.
    </div>
  ) : (
    <div className="flex items-center gap-4 pr-8 text-sm">
      {/* Badge */}
      <span className="rounded-full bg-red-700 px-2 py-0.5 text-[11px] font-semibold text-white whitespace-nowrap animate-pulse">
        MỚI
      </span>

      {/* Tên */}
      <div className="min-w-0 flex-1 truncate font-medium text-slate-800 dark:text-white">
        📁 {lesson.title}
      </div>

      {/* Đơn vị */}
      <div className="whitespace-nowrap text-slate-600 dark:text-slate-300">
        🏷️ {lesson.unitName}
      </div>

      {/* Ngày nộp */}
      <div className="whitespace-nowrap text-slate-600 dark:text-slate-300">
        ⏰ {formatDateTime(lesson.submittedAt)}
      </div>

      <StatusBadge status={lesson.status} />

      <button
        onClick={() => downloadGroupZip(lesson)}
        className="rounded-md bg-sky-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-sky-700"
      >
        ⬇ ZIP
      </button>
    </div>
  )}
</div>
  );
};

export default React.memo(RecentLessonCard);