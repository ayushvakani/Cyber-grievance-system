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

const barColor = (crimeType: string): string => {
  const t = crimeType?.toLowerCase() ?? "";
  if (t.includes("ransomware") || t.includes("hacking")) return "#9A312B";
  if (t.includes("phishing") || t.includes("fraud")) return "#205493";
  if (t.includes("upi") || t.includes("otp")) return "#427CA9";
  if (t.includes("stalking") || t.includes("bullying")) return "#226966";
  if (t.includes("identity")) return "#88520E";
  return "#526477";
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white border border-[#DCE3EB] shadow-sm rounded px-3 py-2 text-xs text-[#263749]">
        <p className="font-semibold text-[#172B44] m-0">{label}</p>
        <p className="text-[#205493] font-semibold tabular-nums m-0 mt-0.5">
          {payload[0].value} complaints
        </p>
      </div>
    );
  }
  return null;
};

const formatCrimeLabel = (raw: string): string => {
  if (!raw) return "Other";
  const trimmed = raw.trim();
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed.join(", ");
    } catch {}
  }
  return trimmed;
};

export default function CrimeBarChart({ data }: CrimeChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-sm text-[#526477]">
        No data available
      </div>
    );
  }

  const normalizedData = data.map((d) => ({
    ...d,
    crime_type: formatCrimeLabel(d.crime_type),
  }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={normalizedData} margin={{ top: 8, right: 12, left: -12, bottom: 56 }}>
        <XAxis
          dataKey="crime_type"
          tick={{ fontSize: 11, fill: "#486074" }}
          tickFormatter={(v: string) => (v.length > 16 ? `${v.slice(0, 15)}…` : v)}
          angle={-30}
          textAnchor="end"
          interval={0}
          axisLine={{ stroke: "#DCE3EB" }}
          tickLine={{ stroke: "#DCE3EB" }}
        />
        <YAxis
          allowDecimals={false}
          tick={{ fontSize: 11, fill: "#486074" }}
          axisLine={{ stroke: "#DCE3EB" }}
          tickLine={{ stroke: "#DCE3EB" }}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "#F3F7FC" }} />
        <Bar dataKey="count" radius={[3, 3, 0, 0]}>
          {normalizedData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={barColor(entry.crime_type)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
