import { useEffect, useState, useCallback } from "react";
import { FileText, ShieldAlert, CheckCircle, Network, AlertTriangle, Search, Filter } from "lucide-react";
import { StatCard, Card } from "../components/ui/Card";
import CrimeBarChart from "../components/ui/CrimeBarChart";
import ComplaintTable from "../components/ui/ComplaintTable";
import InsightsPanel from "../components/ui/InsightsPanel";
import { api, DashboardStats, RecentComplaint } from "../services/api";

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recent, setRecent] = useState<RecentComplaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [filterCrime, setFilterCrime] = useState("All");
  const [filterSeverity, setFilterSeverity] = useState("All");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsData, recentData] = await Promise.all([
        api.getDashboardStats(),
        api.getRecentComplaints({
          query: appliedSearch,
          crime_type: filterCrime,
          severity: filterSeverity
        }, 50),
      ]);
      setStats(statsData);
      setRecent(recentData);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [appliedSearch, filterCrime, filterSeverity]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="space-y-6">
      {/* Page title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text-high">Dashboard Overview</h1>
          <p className="text-sm text-text-muted mt-0.5">
            Real-time complaint intelligence — AI-powered analysis
          </p>
        </div>
        {error && (
          <div className="flex items-center gap-2 text-sm text-threat-critical bg-threat-critical/10 border border-threat-critical/30 px-3 py-2 rounded font-mono">
            <AlertTriangle size={15} />
            Backend offline — showing cached data
          </div>
        )}
      </div>

      {/* Bar Chart + Severity Breakdown row */}
      <div className="grid grid-cols-3 gap-4">
        <Card title="Complaints by Crime Type" className="col-span-2">
          <CrimeBarChart data={stats?.crime_distribution ?? []} />
        </Card>
        <Card title="Severity Breakdown">
          <div className="space-y-3">
            {(stats?.severity_distribution ?? []).map((item) => {
              const total = stats?.total_complaints || 1;
              const pct = Math.round((item.count / total) * 100);
              const barColor =
                item.severity === "Critical" ? "bg-threat-critical"
                : item.severity === "High" ? "bg-threat-high"
                : item.severity === "Medium" ? "bg-secondary"
                : "bg-threat-resolved";
              return (
                <div key={item.severity}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-text-high">{item.severity}</span>
                    <span className="text-text-ghost font-mono tabular-nums">{item.count}</span>
                  </div>
                  <div className="w-full bg-surface-2 rounded-full h-1.5">
                    <div className={`${barColor} h-1.5 rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
            {(stats?.severity_distribution ?? []).length === 0 && !loading && (
              <p className="text-sm text-text-ghost text-center py-4 font-mono">No data yet.</p>
            )}
            {loading && [...Array(4)].map((_, i) => (
              <div key={i} className="h-6 bg-surface-2 rounded animate-pulse" />
            ))}
          </div>
        </Card>
      </div>

      {/* Search + Filter Bar */}
      <div className="bg-surface-1 border border-border-inactive rounded p-3 flex items-center gap-4">
        <div className="flex items-center gap-2 text-text-muted font-medium text-sm border-r border-border-inactive pr-4">
          <Filter size={16} /> <span className="label-tactical">Filters</span>
        </div>

        <div className="flex-1 flex items-center gap-2 bg-void border border-border-inactive rounded px-3 py-1.5 focus-within:border-primary focus-within:shadow-glow-cyan transition-all">
          <Search size={16} className="text-text-ghost" />
          <input
            type="text"
            placeholder="Semantic search (e.g. 'OTP stolen from bank account')"
            className="bg-transparent border-none outline-none text-sm w-full text-text-high placeholder-text-ghost font-mono"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setAppliedSearch(searchQuery);
              }
            }}
          />
        </div>

        <select
          className="text-sm border border-border-inactive bg-surface-2 text-text-high rounded px-3 py-1.5 outline-none focus:border-primary"
          value={filterCrime}
          onChange={(e) => setFilterCrime(e.target.value)}
        >
          <option value="All">All Crimes</option>
          <option value="Financial Fraud">Financial Fraud</option>
          <option value="Phishing/Fraud">Phishing/Fraud</option>
          <option value="Ransomware/Hacking">Ransomware/Hacking</option>
          <option value="Identity Theft">Identity Theft</option>
          <option value="Cyberbullying">Cyberbullying</option>
          <option value="UPI/OTP Scam">UPI/OTP Scam</option>
        </select>

        <select
          className="text-sm border border-border-inactive bg-surface-2 text-text-high rounded px-3 py-1.5 outline-none focus:border-primary"
          value={filterSeverity}
          onChange={(e) => setFilterSeverity(e.target.value)}
        >
          <option value="All">All Severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <button
          onClick={() => setAppliedSearch(searchQuery)}
          className="bg-primary hover:shadow-glow-cyan text-void text-sm font-semibold px-4 py-1.5 rounded transition-all duration-150"
        >
          Search
        </button>
      </div>

      {/* Paginated Complaint Table */}
      <Card title={`All Complaints ${recent.length ? `(${recent.length})` : ''}`}>
        <ComplaintTable
          complaints={recent}
          loading={loading}
          onInsights={(id) => setSelectedId(id)}
        />
      </Card>

      {/* Insights Side Panel */}
      <InsightsPanel
        complaintId={selectedId}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}
