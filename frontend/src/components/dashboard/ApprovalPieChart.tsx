import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface Props {
  data: {
    name: string;
    value: number;
  }[];
}

const ApprovalPieChart = ({ data }: Props) => {
  const COLORS = ["#10b981", "#ef4444"];

  const total = data.reduce((a, b) => a + b.value, 0);

  return (
    <div className="rounded-xl border bg-white dark:bg-gray-900 p-5 shadow-sm">

      <div className="mb-4">
        <h3 className="font-semibold text-gray-700 dark:text-gray-100">
          Trạng thái ký duyệt
        </h3>

        <p className="text-xs text-gray-400">
          Tổng {total} giáo án
        </p>
      </div>


      <div className="h-[260px]">

        <ResponsiveContainer>

          <PieChart>

            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={100}
              paddingAngle={4}
              dataKey="value"
            >

              {data.map((_, i)=>(
                <Cell
                  key={i}
                  fill={COLORS[i]}
                />
              ))}

            </Pie>


            <Tooltip
              formatter={(value)=>`${value} bài`}
            />

          </PieChart>

        </ResponsiveContainer>


      </div>


      <div className="flex justify-center gap-6 text-xs">

        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-emerald-500"/>
          Đã ký
        </div>


        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-red-500"/>
          Chưa ký
        </div>

      </div>

    </div>
  );
};


export default ApprovalPieChart;