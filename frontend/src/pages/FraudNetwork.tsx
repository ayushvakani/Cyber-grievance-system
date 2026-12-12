import { useEffect, useState, useCallback, useMemo } from "react";
import { RefreshCw } from "lucide-react";
import { StatCard } from "../components/ui/Card";
import { api, FraudNetworkData, DashboardStats } from "../services/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
  CartesianGrid,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from "recharts";

const SEVERITY_COLORS: Record<string, string> = {
  Critical: "#AD413B",
  High: "#BB722E",
  Medium: "#497FAE",
  Low: "#268073",
  Unknown: "#8091A1",
};

const NETWORK_COLORS = ["#205493", "#226966", "#BB722E", "#AD413B", "#526477"];

const MOCK_STATS: DashboardStats = {
  total_complaints: 142,
  high_severity: 48,
  resolved: 89,
  pending: 53,
  crime_distribution: [
    { crime_type: "Phishing/Fraud", count: 45 },
    { crime_type: "Ransomware/Hacking", count: 32 },
    { crime_type: "UPI/OTP Scam", count: 28 },
    { crime_type: "Identity Theft", count: 19 },
    { crime_type: "Cyberbullying", count: 18 },
  ],
  severity_distribution: [
    { severity: "Critical", count: 15 },
    { severity: "High", count: 33 },
    { severity: "Medium", count: 62 },
    { severity: "Low", count: 32 },
  ],
};

const MOCK_WEEKLY_TRENDS = [
  { week_label: "Week 1", solved: 12, pending: 8 },
  { week_label: "Week 2", solved: 15, pending: 10 },
  { week_label: "Week 3", solved: 18, pending: 12 },
  { week_label: "Week 4", solved: 22, pending: 9 },
  { week_label: "Week 5", solved: 25, pending: 15 },
  { week_label: "Week 6", solved: 30, pending: 11 },
];

const MOCK_OFFICER_WORKLOAD = [
  { name: "Rahul Sharma", total: 42 },
  { name: "Priya Mehta", total: 38 },
  { name: "Vikram Singh", total: 31 },
  { name: "Rajesh Kumar", total: 25 },
  { name: "Amit Verma", total: 22 },
];

const MOCK_OFFICER_PERFORMANCE = [
  { name: "Rahul Sharma", solved: 28, pending: 14 },
  { name: "Priya Mehta", solved: 25, pending: 13 },
  { name: "Vikram Singh", solved: 20, pending: 11 },
  { name: "Rajesh Kumar", solved: 18, pending: 7 },
  { name: "Amit Verma", solved: 12, pending: 10 },
];

const MOCK_CONNECTION_TYPES = [
  { type: "IP Address", count: 24 },
  { type: "Crypto Wallet", count: 18 },
  { type: "Phone Number", count: 15 },
  { type: "Email", count: 12 },
  { type: "Device ID", count: 8 },
];

const MOCK_TOP_HUBS = [
  { case: "C-0112", connections: 8 },
  { case: "C-0084", connections: 6 },
  { case: "C-0145", connections: 5 },
  { case: "C-0032", connections: 5 },
  { case: "C-0099", connections: 4 },
];

const MOCK_LINKS = [
  { source: "C-001", target: "IP-192", entity_type: "shared_ip" },
  { source: "C-004", target: "IP-192", entity_type: "shared_ip" },
  { source: "C-009", target: "IP-192", entity_type: "shared_ip" },
  { source: "C-012", target: "IP-192", entity_type: "shared_ip" },
  { source: "C-002", target: "BTC-W1", entity_type: "shared_wallet" },
  { source: "C-006", target: "BTC-W1", entity_type: "shared_wallet" },
  { source: "C-013", target: "BTC-W1", entity_type: "shared_wallet" },
  { source: "C-003", target: "PH-987", entity_type: "shared_phone" },
  { source: "C-008", target: "PH-987", entity_type: "shared_phone" },
  { source: "C-014", target: "PH-987", entity_type: "shared_phone" },
  { source: "C-005", target: "EM-Spoof", entity_type: "shared_email" },
  { source: "C-010", target: "EM-Spoof", entity_type: "shared_email" },
  { source: "C-015", target: "EM-Spoof", entity_type: "shared_email" },
];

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

const shortTick = (v: string, max = 14) =>
  v && v.length > max ? `${v.slice(0, max - 1)}…` : v;

const MOCK_SPECIALIZATION_COVERAGE = [
  { crime: "Phishing", count: 4 },
  { crime: "UPI Scam", count: 3 },
  { crime: "Ransomware", count: 2 },
  { crime: "Identity", count: 2 },
  { crime: "Bullying", count: 1 },
];

export default function FraudNetwork() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [weeklyTrends, setWeeklyTrends] = useState<
    { week_label: string; solved: number; pending: number }[]
  >([]);
  const [officerWorkload, setOfficerWorkload] = useState<
    { name: string; total: number }[]
  >([]);
  const [officerPerformance, setOfficerPerformance] = useState<
    { name: string; solved: number; pending: number }[]
  >([]);
  const [connectionTypes, setConnectionTypes] = useState<
    { type: string; count: number }[]
  >([]);
  const [topHubs, setTopHubs] = useState<
    { case: string; connections: number }[]
  >([]);
  const [specializationCoverage, setSpecializationCoverage] = useState<
    { crime: string; count: number }[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [networkData, statsData, reportData] = await Promise.all([
        api.getFraudNetwork().catch(() => null),
        api.getDashboardStats().catch(() => null),
        api.getOfficerReport(6).catch(() => null),
      ]);

      if (!statsData) {
        setError("Backend unavailable — showing fallback preview data.");
        setStats(MOCK_STATS);
        setWeeklyTrends(MOCK_WEEKLY_TRENDS);
        setOfficerWorkload(MOCK_OFFICER_WORKLOAD);
        setOfficerPerformance(MOCK_OFFICER_PERFORMANCE);
        setConnectionTypes(MOCK_CONNECTION_TYPES);
        setTopHubs(MOCK_TOP_HUBS);
        setSpecializationCoverage(MOCK_SPECIALIZATION_COVERAGE);
        return;
      }

      setStats({
        ...statsData,
        crime_distribution: (statsData.crime_distribution || []).map((d) => ({
          ...d,
          crime_type: formatCrimeLabel(d.crime_type),
        })),
      });

      if (reportData && reportData.week_labels && reportData.officers?.length > 0) {
        const aggregated = reportData.week_labels.map((label, idx) => {
          let solved = 0;
          let pending = 0;
          reportData.officers.forEach((off) => {
            if (off.weekly_breakdown && off.weekly_breakdown[idx]) {
              solved += off.weekly_breakdown[idx].solved || 0;
              pending += off.weekly_breakdown[idx].pending || 0;
            }
          });
          return { week_label: label, solved, pending };
        });
        setWeeklyTrends(aggregated);

        const workload = reportData.officers
          .map((o) => ({
            name: o.officer_name.replace("Insp. ", ""),
            total: o.total_complaints,
          }))
          .sort((a, b) => b.total - a.total);
        setOfficerWorkload(workload);

        const perf = reportData.officers
          .map((o) => ({
            name: o.officer_name.replace("Insp. ", ""),
            solved: o.total_solved,
            pending: o.total_pending + o.total_processed,
          }))
          .sort((a, b) => b.solved - a.solved);
        setOfficerPerformance(perf);

        const specs: Record<string, number> = {};
        reportData.officers.forEach((o) => {
          o.crime_specialization.forEach((c) => {
            specs[c] = (specs[c] || 0) + 1;
          });
        });
        setSpecializationCoverage(
          Object.entries(specs).map(([crime, count]) => ({ crime, count }))
        );
      } else {
        setWeeklyTrends([]);
        setOfficerWorkload([]);
        setOfficerPerformance([]);
        setSpecializationCoverage([]);
      }

      const rawEdges = (networkData as FraudNetworkData | null)?.edges ?? [];
      const actualEdges = rawEdges.length > 0 ? rawEdges : MOCK_LINKS;
      const connTypes: Record<string, number> = {};
      actualEdges.forEach((e) => {
        const type = (e.entity_type || "unknown").replace("shared_", "");
        connTypes[type] = (connTypes[type] || 0) + 1;
      });
      setConnectionTypes(
        Object.entries(connTypes)
          .map(([type, count]) => ({ type, count }))
          .sort((a, b) => b.count - a.count)
      );

      const degreeMap: Record<string, number> = {};
      actualEdges.forEach((e: any) => {
        const src = typeof e.source === "object" ? e.source.id : e.source;
        const tgt = typeof e.target === "object" ? e.target.id : e.target;
        degreeMap[src] = (degreeMap[src] || 0) + 1;
        degreeMap[tgt] = (degreeMap[tgt] || 0) + 1;
      });
      setTopHubs(
        Object.entries(degreeMap)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([c, count]) => ({ case: c, connections: count }))
      );
    } catch (e: any) {
      setError(e.message || "Unable to load analytics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-[#DCE3EB] px-3 py-2 shadow-sm rounded text-xs text-[#263749] z-50">
          {label && <p className="font-semibold text-[#172B44] m-0 mb-1">{label}</p>}
          {payload.map((p: any, idx: number) => (
            <p key={idx} className="m-0 font-medium tabular-nums" style={{ color: p.color || p.fill || "#205493" }}>
              {p.name}: {p.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const statusData = useMemo(() => {
    if (!stats) return [];
    return [
      { name: "Resolved", value: stats.resolved, fill: "#268073" },
      { name: "Pending", value: stats.pending, fill: "#BB722E" },
    ];
  }, [stats]);

  const axisTick = { fill: "#486074", fontSize: 11 };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[29px] font-semibold text-[#172B44] m-0">
            Fraud network and analytics
          </h1>
          <small className="text-sm text-[#526477]">
            {loading ? "Loading analytics..." : "Crime distribution, officer workload, and entity connections"}
          </small>
        </div>
        <button
          type="button"
          onClick={load}
          className="cpg-outline min-h-[40px] py-1.5 px-4 text-sm"
        >
          <RefreshCw size={15} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div role="alert" className="cpg-notice text-sm">
          {error}
        </div>
      )}

      {/* 4 Summary Metrics */}
      <div className="cpg-stats">
        <StatCard
          title="Total complaints"
          value={stats?.total_complaints ?? 0}
          loading={loading}
        />
        <StatCard
          title="High severity"
          value={stats?.high_severity ?? 0}
          loading={loading}
        />
        <StatCard
          title="Resolved"
          value={stats?.resolved ?? 0}
          loading={loading}
        />
        <StatCard
          title="Fraud network risk"
          value={
            stats
              ? `${Math.round((stats.high_severity / Math.max(stats.total_complaints, 1)) * 100)}%`
              : "—"
          }
          loading={loading}
        />
      </div>

      {/* 9 Graphs Grid: 3 columns on wide desktops, 2 on tablet, 1 on mobile */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {/* 1. Crimes by category — vertical bar chart */}
        <section className="cpg-box">
          <h2 className="cpg-box-header">Crimes by category</h2>
          <div className="h-[245px] w-full">
            {stats?.crime_distribution && stats.crime_distribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.crime_distribution} margin={{ top: 8, right: 8, left: -16, bottom: 44 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EBEF" />
                  <XAxis dataKey="crime_type" tick={axisTick} tickFormatter={(v: string) => shortTick(v, 15)} tickLine={false} axisLine={{ stroke: "#DCE3EB" }} angle={-32} textAnchor="end" interval={0} />
                  <YAxis allowDecimals={false} tick={axisTick} tickLine={false} axisLine={{ stroke: "#DCE3EB" }} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "#F3F7FC" }} />
                  <Bar dataKey="count" name="Cases" fill="#427CA9" radius={[3, 3, 0, 0]} barSize={22} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-[#526477]">No data</div>
            )}
          </div>
        </section>

        {/* 2. Case resolution trend — two-series line/area chart */}
        <section className="cpg-box">
          <h2 className="cpg-box-header">Case resolution trend</h2>
          <div className="h-[245px] w-full">
            {weeklyTrends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyTrends} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EBEF" />
                  <XAxis dataKey="week_label" tick={axisTick} tickLine={false} axisLine={{ stroke: "#DCE3EB" }} />
                  <YAxis allowDecimals={false} tick={axisTick} tickLine={false} axisLine={{ stroke: "#DCE3EB" }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="top" height={32} iconType="circle" wrapperStyle={{ fontSize: "12px", color: "#486074" }} />
                  <Area type="monotone" dataKey="solved" name="Solved" stroke="#268073" fill="#268073" fillOpacity={0.18} strokeWidth={2} />
                  <Area type="monotone" dataKey="pending" name="Pending" stroke="#BB722E" fill="#BB722E" fillOpacity={0.18} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-[#526477]">No data</div>
            )}
          </div>
        </section>

        {/* 3. Severity distribution — doughnut chart */}
        <section className="cpg-box">
          <h2 className="cpg-box-header">Severity distribution</h2>
          <div className="h-[245px] w-full">
            {stats?.severity_distribution && stats.severity_distribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.severity_distribution}
                    dataKey="count"
                    nameKey="severity"
                    cx="50%"
                    cy="44%"
                    innerRadius={48}
                    outerRadius={76}
                    paddingAngle={2}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  >
                    {stats.severity_distribution.map((entry, index) => (
                      <Cell key={`sev-${index}`} fill={SEVERITY_COLORS[entry.severity] || SEVERITY_COLORS.Unknown} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: "12px", color: "#486074" }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-[#526477]">No data</div>
            )}
          </div>
        </section>

        {/* 4. Officer caseloads — vertical bar chart */}
        <section className="cpg-box">
          <h2 className="cpg-box-header">Officer caseloads</h2>
          <div className="h-[245px] w-full">
            {officerWorkload.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={officerWorkload} margin={{ top: 8, right: 8, left: -16, bottom: 44 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EBEF" />
                  <XAxis dataKey="name" tick={axisTick} tickLine={false} axisLine={{ stroke: "#DCE3EB" }} angle={-32} textAnchor="end" interval={0} />
                  <YAxis allowDecimals={false} tick={axisTick} tickLine={false} axisLine={{ stroke: "#DCE3EB" }} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "#F3F7FC" }} />
                  <Bar dataKey="total" name="Total cases" fill="#205493" radius={[3, 3, 0, 0]} barSize={22} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-[#526477]">No data</div>
            )}
          </div>
        </section>

        {/* 5. Officer performance — stacked vertical bars */}
        <section className="cpg-box">
          <h2 className="cpg-box-header">Officer performance</h2>
          <div className="h-[245px] w-full">
            {officerPerformance.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={officerPerformance} margin={{ top: 8, right: 8, left: -16, bottom: 44 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5EBEF" />
                  <XAxis dataKey="name" tick={axisTick} tickLine={false} axisLine={{ stroke: "#DCE3EB" }} angle={-32} textAnchor="end" interval={0} />
                  <YAxis allowDecimals={false} tick={axisTick} tickLine={false} axisLine={{ stroke: "#DCE3EB" }} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "#F3F7FC" }} />
                  <Legend verticalAlign="top" height={32} iconType="circle" wrapperStyle={{ fontSize: "12px", color: "#486074" }} />
                  <Bar dataKey="solved" name="Solved" stackId="a" fill="#268073" barSize={20} />
                  <Bar dataKey="pending" name="Pending" stackId="a" fill="#BB722E" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-[#526477]">No data</div>
            )}
          </div>
        </section>

        {/* 6. Overall status distribution — doughnut chart */}
        <section className="cpg-box">
          <h2 className="cpg-box-header">Overall status distribution</h2>
          <div className="h-[245px] w-full">
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="44%"
                    innerRadius={52}
                    outerRadius={76}
                    paddingAngle={3}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`st-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: "12px", color: "#486074" }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-[#526477]">No data</div>
            )}
          </div>
        </section>

        {/* 7. Connection types — pie chart */}
        <section className="cpg-box">
          <h2 className="cpg-box-header">Connection types</h2>
          <div className="h-[245px] w-full">
            {connectionTypes.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={connectionTypes}
                    dataKey="count"
                    nameKey="type"
                    cx="50%"
                    cy="44%"
                    outerRadius={76}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  >
                    {connectionTypes.map((_, index) => (
                      <Cell key={`conn-${index}`} fill={NETWORK_COLORS[index % NETWORK_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: "12px", color: "#486074" }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-[#526477]">No data</div>
            )}
          </div>
        </section>

        {/* 8. Top connected entities — horizontal bar chart */}
        <section className="cpg-box">
          <h2 className="cpg-box-header">Top connected entities</h2>
          <div className="h-[245px] w-full">
            {topHubs.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={topHubs} margin={{ top: 8, right: 20, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5EBEF" />
                  <XAxis type="number" allowDecimals={false} tick={axisTick} tickLine={false} axisLine={{ stroke: "#DCE3EB" }} />
                  <YAxis dataKey="case" type="category" tick={axisTick} tickLine={false} axisLine={{ stroke: "#DCE3EB" }} width={76} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "#F3F7FC" }} />
                  <Bar dataKey="connections" name="Shared links" fill="#AD413B" radius={[0, 3, 3, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-[#526477]">No data</div>
            )}
          </div>
        </section>

        {/* 9. Officer crime specialization — radar chart */}
        <section className="cpg-box">
          <h2 className="cpg-box-header">Officer crime specialization</h2>
          <div className="h-[245px] w-full">
            {specializationCoverage.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="52%" data={specializationCoverage} margin={{ top: 18, right: 36, bottom: 18, left: 36 }}>
                  {/* @ts-ignore */}
                  <PolarGrid stroke="#DCE3EB" />
                  {/* @ts-ignore */}
                  <PolarAngleAxis dataKey="crime" tick={{ fill: "#486074", fontSize: 10 }} tickFormatter={(v: string) => shortTick(v, 13)} />
                  {/* @ts-ignore */}
                  <PolarRadiusAxis angle={30} domain={[0, "auto"]} tick={{ fill: "#526477", fontSize: 10 }} />
                  {/* @ts-ignore */}
                  <Radar name="Specialists" dataKey="count" stroke="#205493" fill="#427CA9" fillOpacity={0.35} />
                  <Tooltip content={<CustomTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-[#526477]">No data</div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
