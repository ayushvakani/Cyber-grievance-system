import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import { api, RecentComplaint, ComplaintFilters } from "../services/api";
import Badge, { severityVariant, statusVariant } from "../components/ui/Badge";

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
const statuses = ["All", "pending", "in_review", "resolved"];

function statusLabel(s: string) {
  if (s === "All") return "All statuses";
  return s === "in_review" ? "In Review" : s.charAt(0).toUpperCase() + s.slice(1);
}

export default function Complaints() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlQuery = searchParams.get("query") || "";

  const [complaints, setComplaints] = useState<RecentComplaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const [search, setSearch] = useState(urlQuery);
  const [crimeFilter, setCrimeFilter] = useState("All");
  const [sevFilter, setSevFilter] = useState("All");
  const [statFilter, setStatFilter] = useState("All");

  const load = useCallback(async (filters: ComplaintFilters) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getRecentComplaints(filters, 200);
      setComplaints(data);
      setPage(1);
    } catch (e: any) {
      setError(e.message || "Could not load complaints.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setSearch(urlQuery);
    load({ query: urlQuery, crime_type: crimeFilter, severity: sevFilter });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlQuery]);

  const visible =
    statFilter === "All"
      ? complaints
      : complaints.filter((c) => c.status === statFilter);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const pageData = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    load({ query: search, crime_type: crimeFilter, severity: sevFilter });
  };

  const handleClear = () => {
    setSearch("");
    setCrimeFilter("All");
    setSevFilter("All");
    setStatFilter("All");
    load({ query: "", crime_type: "All", severity: "All" });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[29px] font-semibold text-[#172B44] m-0">
            All complaints
          </h1>
          <small className="text-sm text-[#526477]">
            Browse, search, and filter registered cybercrime complaints
          </small>
        </div>
        <button
          type="button"
          onClick={() => load({ query: search, crime_type: crimeFilter, severity: sevFilter })}
          className="cpg-outline min-h-[40px] py-1.5 px-4 text-sm"
        >
          <RefreshCw size={15} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter bar */}
      <form
        onSubmit={handleSearch}
        className="bg-white border border-[#DCE3EB] rounded-md p-[15px] flex flex-wrap items-center gap-2.5"
      >
        <input
          type="text"
          aria-label="Search complaints"
          placeholder="Semantic search by keyword, name, or reference"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="cpg-input flex-1 min-w-[210px] py-2 text-[15px]"
        />

        <select
          aria-label="Filter by crime type"
          value={crimeFilter}
          onChange={(e) => setCrimeFilter(e.target.value)}
          className="cpg-input w-auto py-2 text-[15px]"
        >
          {crimeTypes.map((t) => (
            <option key={t} value={t}>
              {t === "All" ? "All crimes" : t}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by severity"
          value={sevFilter}
          onChange={(e) => setSevFilter(e.target.value)}
          className="cpg-input w-auto py-2 text-[15px]"
        >
          {severities.map((s) => (
            <option key={s} value={s}>
              {s === "All" ? "All severities" : s}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={statFilter}
          onChange={(e) => {
            setStatFilter(e.target.value);
            setPage(1);
          }}
          className="cpg-input w-auto py-2 text-[15px]"
        >
          {statuses.map((s) => (
            <option key={s} value={s}>
              {statusLabel(s)}
            </option>
          ))}
        </select>

        <button type="submit" className="cpg-btn min-h-[40px] py-1.5 px-4 text-[15px]">
          Search
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="cpg-outline min-h-[40px] py-1.5 px-4 text-[15px]"
        >
          Clear filters
        </button>
      </form>

      {/* Error banner */}
      {error && (
        <div
          role="alert"
          className="text-sm font-medium text-[#9A312B] bg-[#FCE9E6] border border-[#9A312B]/25 px-4 py-3 rounded"
        >
          Backend unavailable — {error}
        </div>
      )}

      {/* Results count */}
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold text-[#172B44]">
          {loading
            ? "Loading complaints..."
            : `${visible.length} complaint${visible.length !== 1 ? "s" : ""}`}
        </span>
        <span className="text-xs text-[#526477] tabular-nums">
          Page {page} of {totalPages}
        </span>
      </div>

      {/* Table */}
      <div className="cpg-table-wrap">
        <table className="cpg-table">
          <thead>
            <tr>
              <th>Reference</th>
              <th>Citizen</th>
              <th>Crime type</th>
              <th>Severity</th>
              <th>Status</th>
              <th>Summary</th>
              <th>Submitted</th>
            </tr>
          </thead>
          <tbody>
            {loading &&
              [...Array(8)].map((_, i) => (
                <tr key={i}>
                  {[...Array(7)].map((__, j) => (
                    <td key={j}>
                      <div className="h-4 bg-[#EDF4F7] rounded animate-pulse" />
                    </td>
                  ))}
                </tr>
              ))}

            {!loading && pageData.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-12 text-[#526477]">
                  No complaints match your filters.
                </td>
              </tr>
            )}

            {!loading &&
              pageData.map((c) => (
                <tr
                  key={c.complaint_id}
                  onClick={() => navigate(`/admin/complaints/${c.complaint_id}`)}
                  className="cursor-pointer"
                >
                  <td className="font-mono text-xs">
                    <Link
                      to={`/admin/complaints/${c.complaint_id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="font-semibold text-[#205493] hover:underline"
                      title={c.complaint_id}
                    >
                      {c.complaint_id.length > 16
                        ? `${c.complaint_id.slice(0, 12)}…`
                        : c.complaint_id}
                    </Link>
                  </td>
                  <td className="font-medium text-[#172B44]">
                    {c.citizen_name || "—"}
                  </td>
                  <td>{c.crime_type || "—"}</td>
                  <td>
                    {c.severity ? (
                      <Badge label={c.severity} variant={severityVariant(c.severity)} />
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>
                    {c.status ? (
                      <Badge
                        label={statusLabel(c.status)}
                        variant={statusVariant(c.status)}
                      />
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="max-w-[260px] truncate text-[#526477]">
                    {c.summary || "—"}
                  </td>
                  <td className="text-xs text-[#526477] tabular-nums">
                    {c.created_at
                      ? new Date(c.created_at).toLocaleDateString("en-IN")
                      : "—"}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="text-[#205493] font-semibold hover:underline disabled:opacity-40 disabled:no-underline"
          >
            ← Previous
          </button>
          <div className="flex gap-1.5">
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setPage(i + 1)}
                className={`w-8 h-8 text-xs rounded font-semibold tabular-nums border ${
                  page === i + 1
                    ? "bg-[#144B84] text-white border-[#205493]"
                    : "bg-white text-[#263749] border-[#DCE3EB] hover:bg-[#F3F7FC]"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="text-[#205493] font-semibold hover:underline disabled:opacity-40 disabled:no-underline"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
