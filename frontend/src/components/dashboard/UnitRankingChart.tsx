import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

const UnitRankingChart: React.FC<{ data: { unitName: string; onTime: number; late: number }[] }> = ({ data }) => {
  return (
    <BarChart layout="vertical" width={600} height={400} data={data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis type="number" />
      <YAxis dataKey="unitName" type="category" />
      <Tooltip />
      <Bar dataKey="onTime" fill="#10b981" />
      <Bar dataKey="late" fill="#ef4444" />
    </BarChart>
  );
};
export default UnitRankingChart;