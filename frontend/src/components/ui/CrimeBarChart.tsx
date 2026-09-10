import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface CrimeChartProps {
  data: { crime_type: string; count: number }[];
}

// Color bars by threat association
const barColor = (crimeType: string): string => {
  const t = crimeType?.toLowerCase() ?? "";
  if (t.includes("ransomware") || t.includes("hacking")) return "#EF4444";
  if (t.includes("phishing") || t.includes("fraud")) return "#F59E0B";
  if (t.includes("upi") || t.includes("otp")) return "#06B6D4";
  if (t.includes("stalking") || t.includes("bullying")) return "#3B82F6";
  if (t.includes("identity")) return "#8B5CF6";
  return "#10B981";
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="bg-surface-2 border border-border-structural shadow-lg rounded px-3 py-2 text-xs">
        <p className="font-semibold text-text-high">{label}</p>
        <p className="text-primary font-bold font-mono tabular-nums">{payload[0].value} complaints</p>
      </div>
    );
  }
  return null;
};

export default function CrimeBarChart({ data }: CrimeChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-sm text-text-ghost font-mono">
        No data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 60 }}>
        <XAxis
          dataKey="crime_type"
          tick={{ fontSize: 10, fill: "#94A3B8", fontFamily: "JetBrains Mono" }}
          angle={-35}
          textAnchor="end"
          interval={0}
          axisLine={{ stroke: "#1E293B" }}
          tickLine={{ stroke: "#1E293B" }}
        />
        <YAxis
          tick={{ fontSize: 10, fill: "#64748B", fontFamily: "JetBrains Mono" }}
          axisLine={{ stroke: "#1E293B" }}
          tickLine={{ stroke: "#1E293B" }}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(6, 182, 212, 0.05)" }} />
        <Bar dataKey="count" radius={[3, 3, 0, 0]}>
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={barColor(entry.crime_type)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
