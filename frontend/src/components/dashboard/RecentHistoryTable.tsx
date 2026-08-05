import React from "react";
import { useNavigate } from "react-router";

import { RecentLessonGroup } from "../../api/dashboardApi";

import StatusBadge from "./StatusBadge";
import { formatDateTime } from "./helpers";

interface Props {
  lessons: RecentLessonGroup[];
}

const RecentHistoryTable: React.FC<Props> = ({
  lessons,
}) => {

  const navigate = useNavigate();

  return (
    <div
      className="
        rounded-xl
        border
        border-slate-200
        dark:border-white/10
        bg-white
        dark:bg-[#1a2535]
        p-4
        max-h-[420px]
        overflow-y-auto
        custom-scroll
        transition-colors
      "
    >

      <div
        className="
          flex
          items-center
          justify-between
          mb-4
        "
      >

        <h2
          className="
            text-sm
            font-semibold
            text-slate-700
            dark:text-gray-200
          "
        >
          Lịch sử nộp gần đây
        </h2>


        <button
          onClick={() => navigate("/recent")}
          className="
            text-xs
            text-sky-600
            dark:text-sky-400
            hover:underline
          "
        >
          Xem tất cả
        </button>

      </div>


      {lessons.length === 0 ? (

        <p
          className="
            text-sm
            text-slate-400
            dark:text-gray-400
          "
        >
          Chưa có dữ liệu.
        </p>

      ) : (

        <div className="overflow-x-auto">

          <table
            className="
              w-full
              text-xs
              border
              border-slate-200
              dark:border-gray-700
              rounded-lg
              overflow-hidden
            "
          >

            <thead
              className="
                bg-slate-100
                dark:bg-gray-700/50
                text-slate-700
                dark:text-gray-200
              "
            >

              <tr>

                <th className="px-3 py-2 text-left">
                  Đơn vị nộp
                </th>

                <th className="px-3 py-2 text-left">
                  Đơn vị giao
                </th>

                <th className="px-3 py-2 text-left">
                  Tên giáo án
                </th>

                <th className="px-3 py-2 text-left">
                  Tuần / Tháng
                </th>

                <th className="px-3 py-2 text-left">
                  Thời gian nộp
                </th>

                <th className="px-3 py-2 text-center">
                  Trạng thái
                </th>

              </tr>

            </thead>


            <tbody>

              {lessons
                .slice(0, 10)
                .map((lesson, index) => (

                <tr
                  key={
                    lesson.groupId ??
                    index
                  }
                  className="
                    border-t
                    border-slate-200
                    dark:border-gray-700
                    hover:bg-slate-50
                    dark:hover:bg-gray-800
                    transition
                  "
                >

                  <td className="px-3 py-3">
                    {lesson.unitName}
                  </td>


                  <td className="px-3 py-3">
                    {lesson.title}
                  </td>


                  <td className="px-3 py-3 font-medium">

                    {lesson.title}

                  </td>


                  <td className="px-3 py-3">

                    Tuần {lesson.week}
                    {" / "}
                    Tháng {lesson.month}

                  </td>


                  <td className="px-3 py-3">

                    {formatDateTime(
                      lesson.submittedAt
                    )}

                  </td>


                  <td
                    className="
                      px-3
                      py-3
                      text-center
                    "
                  >

                    <StatusBadge
                      status={
                        lesson.status
                      }
                    />

                  </td>


                </tr>

              ))}

            </tbody>


          </table>

        </div>

      )}

    </div>
  );
};


export default React.memo(
  RecentHistoryTable
);