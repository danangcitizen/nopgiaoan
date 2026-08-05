import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";

const SubmissionBarChart = ({
  data,
}: {
  data: {
    week: string;
    submitted: number;
  }[];
}) => {
  return (
    <div
      className="
 rounded-xl
 border
 bg-white
 dark:bg-gray-900
 p-5
 shadow-sm
 "
    >
      <h3
        className="
 font-semibold
 text-gray-700
 dark:text-gray-100
 mb-4
 "
      >
        Tiến độ nộp theo tuần
      </h3>

      <div className="h-[280px]">
        <ResponsiveContainer>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="week" />

            <YAxis />

            <Tooltip formatter={(v) => `${v} bài`} />

            <Bar dataKey="submitted" fill="#0ea5e9" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default SubmissionBarChart;
