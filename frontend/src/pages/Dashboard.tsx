import { useEffect, useState, useCallback } from "react";
import { RefreshCw } from "lucide-react";
import { Card } from "../components/ui/Card";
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
    setError(null);
    try {
      const [statsData, recentData] = await Promise.all([
        api.getDashboardStats(),
        api.getRecentComplaints(
          {
            query: appliedSearch,
            crime_type: filterCrime,
            severity: filterSeverity,
          },
          50
        ),
      ]);
      setStats(statsData);
      setRecent(recentData);
    } catch (e: any) {
      setError(e.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [appliedSearch, filterCrime, filterSeverity]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleClearFilters = () => {
    setSearchQuery("");
    setAppliedSearch("");
    setFilterCrime("All");
    setFilterSeverity("All");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[29px] font-semibold text-[#172B44] m-0">Dashboard</h1>
          <small className="text-sm text-[#526477]">
            Complaint workload and analysis
          </small>
        </div>
        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="cpg-outline min-h-[40px] py-1.5 px-4 text-sm"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="text-sm font-medium text-[#9A312B] bg-[#FCE9E6] border border-[#9A312B]/25 px-4 py-3 rounded"
        >
          Backend unavailable — {error}
        </div>
      )}

      {/* Workload charts (3fr 2fr on desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-[18px]">
        <Card title="Complaints by crime type">
          <CrimeBarChart data={stats?.crime_distribution ?? []} />
        </Card>

        <Card title="Severity breakdown">
          <div className="space-y-3.5">
            {(stats?.severity_distribution ?? []).map((item) => {
              const total = stats?.total_complaints || 1;
              const pct = Math.round((item.count / total) * 100);
              const barColor =
                item.severity === "Critical"
                  ? "#AD413B"
                  : item.severity === "High"
                  ? "#BB722E"
                  : item.severity === "Medium"
                  ? "#497FAE"
                  : item.severity === "Low"
                  ? "#268073"
                  : "#8091A1";
              return (
                <div key={item.severity} className="flex items-center gap-3 text-[15px]">
                  <span className="w-[34%] text-[#263749] truncate">
                    {item.severity}
                  </span>
                  <div className="flex-1 bg-[#EDF2F5] rounded-[2px] h-3 overflow-hidden">
                    <div
                      className="h-3 rounded-[2px] transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: barColor }}
                    />
                  </div>
                  <b className="w-8 text-right font-semibold text-[#172B44] tabular-nums">
                    {item.count}
                  </b>
                </div>
              );
            })}
            {(stats?.severity_distribution ?? []).length === 0 && !loading && (
              <p className="text-sm text-[#526477] text-center py-6 m-0">
                No severity data available.
              </p>
            )}
            {loading &&
              [...Array(4)].map((_, i) => (
                <div key={i} className="h-5 bg-[#EDF4F7] rounded animate-pulse" />
              ))}
          </div>
        </Card>
      </div>

      {/* Filter Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setAppliedSearch(searchQuery);
        }}
        className="bg-white border border-[#DCE3EB] rounded-md p-[15px] flex flex-wrap items-center gap-2.5"
      >
        <input
          type="text"
          aria-label="Semantic search complaints"
          placeholder="Semantic search (e.g. 'OTP stolen from bank account')"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="cpg-input flex-1 min-w-[210px] py-2 text-[15px]"
        />

        <select
          aria-label="Filter by crime type"
          value={filterCrime}
          onChange={(e) => setFilterCrime(e.target.value)}
          className="cpg-input w-auto py-2 text-[15px]"
        >
          <option value="All">All crimes</option>
          <option value="Financial Fraud">Financial Fraud</option>
          <option value="Phishing/Fraud">Phishing/Fraud</option>
          <option value="Ransomware/Hacking">Ransomware/Hacking</option>
          <option value="Identity Theft">Identity Theft</option>
          <option value="Cyberbullying">Cyberbullying</option>
          <option value="UPI/OTP Scam">UPI/OTP Scam</option>
        </select>

        <select
          aria-label="Filter by severity"
          value={filterSeverity}
          onChange={(e) => setFilterSeverity(e.target.value)}
          className="cpg-input w-auto py-2 text-[15px]"
        >
          <option value="All">All severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <button type="submit" className="cpg-btn min-h-[40px] py-1.5 px-4 text-[15px]">
          Search
        </button>
        <button
          type="button"
          onClick={handleClearFilters}
          className="cpg-outline min-h-[40px] py-1.5 px-4 text-[15px]"
        >
          Clear filters
        </button>
      </form>

      {/* Complaints Table */}
      <ComplaintTable
        complaints={recent}
        loading={loading}
        onInsights={(id) => setSelectedId(id)}
        onRefresh={loadData}
      />

      {/* Insights Side Drawer */}
      <InsightsPanel
        complaintId={selectedId}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}
