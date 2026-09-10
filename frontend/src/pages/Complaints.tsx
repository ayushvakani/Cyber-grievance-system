import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Filter,
  FileText,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { api, RecentComplaint, ComplaintFilters } from "../services/api";
import Badge, { severityVariant } from "../components/ui/Badge";

const PAGE_SIZE = 15;

const crimeTypes = [
  "All",
  "Financial Fraud",
  "Phishing",
  "Ransomware",
  "Identity Theft",
  "Cyberbullying",
  "Social Media Fraud",
  "Data Breach",
];

const severities = ["All", "Critical", "High", "Medium", "Low"];
const statuses   = ["All", "pending", "in_review", "resolved"];

function statusLabel(s: string) {
  return s === "in_review" ? "In Review" : s.charAt(0).toUpperCase() + s.slice(1);
}
function statusColor(s: string) {
  if (s === "resolved")  return "bg-threat-resolved/10 text-threat-resolved border border-threat-resolved/30";
  if (s === "in_review") return "bg-primary/10 text-primary border border-primary/30";
  return "bg-threat-high/10 text-threat-high border border-threat-high/30";
}

export default function Complaints() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState<RecentComplaint[]>([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState<string | null>(null);
  const [page, setPage]             = useState(1);

  // Filters
  const [search,      setSearch]      = useState("");
  const [crimeFilter, setCrimeFilter] = useState("All");
  const [sevFilter,   setSevFilter]   = useState("All");
  const [statFilter,  setStatFilter]  = useState("All");

  const load = useCallback(async (filters: ComplaintFilters) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getRecentComplaints(filters, 200);
      setComplaints(data);
      setPage(1);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load({ query: search, crime_type: crimeFilter, severity: sevFilter });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Client-side status filter (not a query param yet)
  const visible = statFilter === "All"
    ? complaints
    : complaints.filter((c) => c.status === statFilter);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const pageData   = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSearch = () => {
    load({ query: search, crime_type: crimeFilter, severity: sevFilter });
  };

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text-high tracking-tight">All Complaints</h1>
          <p className="text-sm text-text-muted mt-0.5 font-mono">
            Browse, search and filter all registered cyber-crime complaints
          </p>
        </div>
        <button
          onClick={() => load({ query: search, crime_type: crimeFilter, severity: sevFilter })}
          className="flex items-center gap-2 text-sm text-text-ghost hover:text-primary transition-colors"
        >
          <RefreshCw size={14} /> <span className="uppercase tracking-wider text-xs font-semibold">Refresh</span>
        </button>
      </div>

      {/* ── Filter bar ── */}
      <div className="bg-surface-1 border border-border-inactive rounded-lg p-3 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-text-muted text-xs font-bold uppercase tracking-wider border-r border-border-inactive pr-3">
          <Filter size={15} /> Filters
        </div>

        {/* Semantic search */}
        <div className="flex-1 min-w-[220px] flex items-center gap-2 bg-void border border-border-inactive rounded px-3 py-2 focus-within:border-primary focus-within:shadow-glow-cyan transition-all">
          <Search size={14} className="text-primary shrink-0" />
          <input
            type="text"
            placeholder="Semantic search…"
            className="bg-transparent border-none outline-none text-sm w-full text-text-high placeholder-text-ghost font-mono"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
        </div>

        {/* Crime type */}
        <select
          className="text-sm font-mono border border-border-inactive bg-void text-text-high rounded px-3 py-2 outline-none focus:border-primary focus:shadow-glow-cyan transition-all"
          value={crimeFilter}
          onChange={(e) => setCrimeFilter(e.target.value)}
        >
          {crimeTypes.map((t) => <option key={t}>{t}</option>)}
        </select>

        {/* Severity */}
        <select
          className="text-sm font-mono border border-border-inactive bg-void text-text-high rounded px-3 py-2 outline-none focus:border-primary focus:shadow-glow-cyan transition-all"
          value={sevFilter}
          onChange={(e) => setSevFilter(e.target.value)}
        >
          {severities.map((s) => <option key={s}>{s}</option>)}
        </select>

        {/* Status (client-side) */}
        <select
          className="text-sm font-mono border border-border-inactive bg-void text-text-high rounded px-3 py-2 outline-none focus:border-primary focus:shadow-glow-cyan transition-all"
          value={statFilter}
          onChange={(e) => setStatFilter(e.target.value)}
        >
          {statuses.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select>

        <button
          onClick={handleSearch}
          className="bg-primary hover:shadow-glow-cyan text-void text-sm font-semibold px-5 py-2 rounded transition-all tracking-wide uppercase"
        >
          Search
        </button>
      </div>

      {/* ── Error banner ── */}
      {error && (
        <div className="flex items-center gap-2 text-sm text-threat-critical bg-threat-critical/10 border border-threat-critical/30 px-4 py-3 rounded-lg font-mono">
          <AlertTriangle size={16} />
          Backend offline — could not load complaints
        </div>
      )}

      {/* ── Table ── */}
      <div className="bg-surface-1 border border-border-inactive rounded-lg overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-border-inactive bg-void">
          <span className="label-tactical text-text-ghost">
            {loading ? "Loading…" : `${visible.length} complaint${visible.length !== 1 ? "s" : ""}`}
          </span>
          <span className="text-xs font-mono text-text-ghost">
            Page {page} / {totalPages}
          </span>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="label-tactical text-text-ghost bg-void border-b border-border-inactive">
              <th className="text-left px-5 py-3">ID</th>
              <th className="text-left px-5 py-3">Citizen</th>
              <th className="text-left px-5 py-3">Crime Type</th>
              <th className="text-left px-5 py-3">Severity</th>
              <th className="text-left px-5 py-3">Status</th>
              <th className="text-left px-5 py-3">Summary</th>
              <th className="text-left px-5 py-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {/* Loading skeleton */}
            {loading && [...Array(PAGE_SIZE)].map((_, i) => (
              <tr key={i} className="border-b border-border-inactive last:border-0">
                {[...Array(7)].map((_, j) => (
                  <td key={j} className="px-5 py-3">
                    <div className="h-3 bg-surface-2 rounded animate-pulse" />
                  </td>
                ))}
              </tr>
            ))}

            {/* Empty state */}
            {!loading && pageData.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-20 text-text-ghost">
                  <FileText size={36} className="mx-auto mb-3 opacity-30" />
                  <p className="font-mono text-sm">No complaints match your filters.</p>
                </td>
              </tr>
            )}

            {/* Rows */}
            {!loading && pageData.map((c, idx) => (
              <tr
                key={c.complaint_id}
                onClick={() => navigate(`/admin/complaints/${c.complaint_id}`)}
                className={`border-b border-border-inactive last:border-0 hover:bg-surface-2 cursor-pointer transition-colors group ${idx % 2 === 0 ? 'bg-transparent' : 'bg-void/30'}`}
              >
                <td className="px-5 py-3.5 font-mono text-xs text-text-ghost group-hover:text-primary transition-colors">
                  {c.complaint_id.slice(0, 8)}…
                </td>
                <td className="px-5 py-3.5 font-medium text-text-high">{c.citizen_name || "—"}</td>
                <td className="px-5 py-3.5 text-text-muted font-mono text-xs">{c.crime_type || "—"}</td>
                <td className="px-5 py-3.5">
                  <Badge label={c.severity || "—"} variant={severityVariant(c.severity)} dot />
                </td>
                <td className="px-5 py-3.5">
                  <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded ${statusColor(c.status)}`}>
                    {statusLabel(c.status)}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-text-muted max-w-[260px] truncate font-mono text-xs">
                  {c.summary || "—"}
                </td>
                <td className="px-5 py-3.5 text-text-ghost text-xs whitespace-nowrap font-mono">
                  {c.created_at ? new Date(c.created_at).toLocaleDateString("en-IN") : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* ── Pagination ── */}
        {!loading && visible.length > PAGE_SIZE && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-border-inactive bg-void">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="flex items-center gap-1 text-sm text-text-ghost disabled:opacity-30 hover:text-primary transition-colors"
            >
              <ChevronLeft size={15} /> Previous
            </button>
            <div className="flex gap-1.5">
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`w-8 h-8 text-xs rounded font-mono font-semibold transition-all ${
                    page === i + 1
                      ? "bg-primary text-void shadow-glow-cyan"
                      : "bg-surface-2 text-text-muted hover:text-text-high hover:border-primary/50 border border-transparent"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="flex items-center gap-1 text-sm text-text-ghost disabled:opacity-30 hover:text-primary transition-colors"
            >
              Next <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
