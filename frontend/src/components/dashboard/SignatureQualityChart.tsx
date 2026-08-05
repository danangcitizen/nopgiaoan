import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from "recharts";

const SignatureQualityChart: React.FC<{ data: any[] }> = ({ data }) => {
  return (
    <BarChart width={600} height={300} data={data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="week" />
      <YAxis />
      <Tooltip />
      <Legend />
      <Bar dataKey="VALID" stackId="a" fill="#10b981" />
      <Bar dataKey="INVALID_SIGNATURE" stackId="a" fill="#ef4444" />
      <Bar dataKey="CORRUPTED" stackId="a" fill="#f59e0b" />
      <Bar dataKey="OUTDATED" stackId="a" fill="#6366f1" />
      <Bar dataKey="FAILED" stackId="a" fill="#6b7280" />
    </BarChart>
  );
};
export default SignatureQualityChart;