import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, RefreshCw } from "lucide-react";
import {
  api,
  OfficerReport as OfficerReportData,
  OfficerReportEntry,
  WeeklyBreakdown,
} from "../services/api";
import { StatCard } from "../components/ui/Card";

const WEEK_OPTIONS = [2, 4, 8, 12];

const SEVERITY_COLORS: Record<string, string> = {
  Critical: "bg-[#FCE9E6] text-[#9A312B]",
  High: "bg-[#FFF1D6] text-[#88520E]",
  Medium: "bg-[#E9EFF6] text-[#234E79]",
  Low: "bg-[#E3F3ED] text-[#166048]",
  Unknown: "bg-[#E9EFF6] text-[#526477]",
};

function WeekRow({ week }: { week: WeeklyBreakdown }) {
  const [expanded, setExpanded] = useState(false);
  const total = week.total;
  const solvedPct = total ? Math.round((week.solved / total) * 100) : 0;
  const processedPct = total ? Math.round((week.processed / total) * 100) : 0;
  const pendingPct = total ? Math.round((week.pending / total) * 100) : 0;

  return (
    <div className="border border-[#DCE3EB] rounded bg-white overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3 bg-[#F8FAFC]">
        <span className="text-sm font-semibold text-[#172B44] w-36 flex-shrink-0">
          {week.week_label}
        </span>

        <div className="flex-1 min-w-[120px] h-2.5 rounded-[2px] bg-[#EDF2F5] overflow-hidden flex">
          {solvedPct > 0 && (
            <div
              className="h-full bg-[#268073]"
              style={{ width: `${solvedPct}%` }}
              title={`Solved: ${week.solved}`}
            />
          )}
          {processedPct > 0 && (
            <div
              className="h-full bg-[#427CA9]"
              style={{ width: `${processedPct}%` }}
              title={`Processed: ${week.processed}`}
            />
          )}
          {pendingPct > 0 && (
            <div
              className="h-full bg-[#BB722E]"
              style={{ width: `${pendingPct}%` }}
              title={`Pending: ${week.pending}`}
            />
          )}
        </div>

        <div className="flex gap-3 items-center text-xs font-medium tabular-nums flex-shrink-0">
          <span className="text-[#166048]">Solved {week.solved}</span>
          <span className="text-[#205493]">Processed {week.processed}</span>
          <span className="text-[#88520E]">Pending {week.pending}</span>
          <span className="text-[#526477]">/ {total}</span>
        </div>

        {week.pending > 0 && (
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="text-xs font-semibold text-[#205493] hover:underline inline-flex items-center gap-1"
          >
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            <span>{expanded ? "Hide reasons" : "View reasons"}</span>
          </button>
        )}
      </div>

      {expanded && week.pending_items.length > 0 && (
        <div className="border-t border-[#DCE3EB] bg-white divide-y divide-[#DCE3EB]">
          {week.pending_items.map((item, idx) => (
            <div key={idx} className="px-4 py-3">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="text-sm font-semibold text-[#172B44]">
                  {item.citizen_name}
                </span>
                <span className="text-xs font-mono text-[#526477]">
                  #{item.complaint_id.slice(0, 8)}
                </span>
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-[4px] ${
                    SEVERITY_COLORS[item.severity] || SEVERITY_COLORS.Unknown
                  }`}
                >
                  {item.severity}
                </span>
                <span className="text-xs text-[#526477] bg-[#F3F7FC] px-2 py-0.5 rounded-[4px]">
                  {item.crime_type}
                </span>
              </div>
              <p className="text-sm text-[#526477] m-0">{item.reason}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function OfficerCard({ officer }: { officer: OfficerReportEntry }) {
  const [expanded, setExpanded] = useState(true);
  const resolutionRate =
    officer.total_complaints > 0
      ? Math.round((officer.total_solved / officer.total_complaints) * 100)
      : 0;

  return (
    <div className="cpg-box p-0 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((c) => !c)}
        className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left bg-white hover:bg-[#F8FAFC] border-b border-[#DCE3EB]"
        aria-expanded={expanded}
      >
        <div>
          <h3 className="text-[17px] font-semibold text-[#172B44] m-0">
            {officer.officer_name}
          </h3>
          <p className="text-sm text-[#526477] m-0 mt-0.5">
            {officer.crime_specialization.join(", ") || "General cybercrimes"} ·{" "}
            {officer.total_complaints} cases
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className="text-lg font-semibold text-[#172B44] tabular-nums">
              {resolutionRate}%
            </span>
            <span className="block text-xs text-[#526477]">Resolution rate</span>
          </div>
          {expanded ? (
            <ChevronUp size={18} className="text-[#526477]" />
          ) : (
            <ChevronDown size={18} className="text-[#526477]" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="p-5 space-y-4">
          <div className="cpg-stats">
            <StatCard title="Solved" value={officer.total_solved} />
            <StatCard title="Processed" value={officer.total_processed} />
            <StatCard title="Pending" value={officer.total_pending} />
            <StatCard title="Total" value={officer.total_complaints} />
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-[#172B44] m-0">
              Weekly breakdown
            </h4>
            {officer.weekly_breakdown.map((week) => (
              <WeekRow key={week.week_label} week={week} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function OfficerReport() {
  const [data, setData] = useState<OfficerReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [weeks, setWeeks] = useState(4);

  const fetchReport = async (w: number) => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.getOfficerReport(w);
      setData(result);
    } catch (e: any) {
      setError(e.message || "Failed to load report");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport(weeks);
  }, [weeks]);

  const totalOfficers = data?.officers.length ?? 0;
  const totalSolved = data?.officers.reduce((s, o) => s + o.total_solved, 0) ?? 0;
  const totalPending = data?.officers.reduce((s, o) => s + o.total_pending, 0) ?? 0;
  const totalComplaints =
    data?.officers.reduce((s, o) => s + o.total_complaints, 0) ?? 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[29px] font-semibold text-[#172B44] m-0">
            Officer weekly report
          </h1>
          <small className="text-sm text-[#526477]">
            Week-wise complaint resolution status by assigned officer
          </small>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center bg-white border border-[#DCE3EB] rounded p-1 gap-1">
            {WEEK_OPTIONS.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setWeeks(w)}
                className={`px-3 py-1.5 text-sm font-semibold rounded transition-colors ${
                  weeks === w
                    ? "bg-[#144B84] text-white"
                    : "text-[#263749] hover:bg-[#F3F7FC]"
                }`}
              >
                {w} weeks
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => fetchReport(weeks)}
            disabled={loading}
            className="cpg-outline min-h-[40px] py-1.5 px-4 text-sm"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} aria-hidden="true" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="cpg-stats">
        <StatCard title="Active officers" value={totalOfficers} loading={loading} />
        <StatCard title="Total complaints" value={totalComplaints} loading={loading} />
        <StatCard title="Resolved" value={totalSolved} loading={loading} />
        <StatCard title="Pending" value={totalPending} loading={loading} />
      </div>

      {error && !loading && (
        <div
          role="alert"
          className="text-sm font-medium text-[#9A312B] bg-[#FCE9E6] border border-[#9A312B]/25 px-4 py-3 rounded"
        >
          {error}
        </div>
      )}

      {!loading && !error && data && data.officers.length === 0 && (
        <div className="cpg-box text-center py-12 text-[#526477]">
          No complaints found for the selected {weeks}-week period.
        </div>
      )}

      {!loading && !error && data && data.officers.length > 0 && (
        <div className="space-y-4">
          {data.officers.map((officer) => (
            <OfficerCard key={officer.officer_name} officer={officer} />
          ))}
        </div>
      )}

      {data?.generated_at && (
        <p className="text-xs text-[#526477] text-right m-0">
          Generated{" "}
          {new Date(data.generated_at).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </p>
      )}
    </div>
  );
}
