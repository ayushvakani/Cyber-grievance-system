import { useEffect, useState } from "react";
import {
  ClipboardList,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  UserCheck,
  Calendar,
  TrendingUp,
  FileWarning,
} from "lucide-react";
import { api, OfficerReport as OfficerReportData, OfficerReportEntry, WeeklyBreakdown } from "../services/api";

const WEEK_OPTIONS = [2, 4, 8, 12];

const SEVERITY_COLORS: Record<string, string> = {
  Critical: "bg-threat-critical/10 text-threat-critical border-threat-critical/30",
  High: "bg-threat-high/10 text-threat-high border-threat-high/30",
  Medium: "bg-threat-medium/10 text-threat-medium border-threat-medium/30",
  Low: "bg-threat-resolved/10 text-threat-resolved border-threat-resolved/30",
  Unknown: "bg-surface-2 text-text-ghost border-border-inactive",
};

function StatPill({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className={`flex flex-col items-center px-4 py-2 rounded border font-mono ${color}`}>
      <span className="text-xl font-bold leading-none">{value}</span>
      <span className="text-[10px] font-semibold mt-1 opacity-80 uppercase tracking-widest">{label}</span>
    </div>
  );
}

function WeekRow({ week }: { week: WeeklyBreakdown }) {
  const [expanded, setExpanded] = useState(false);
  const total = week.total;
  const solvedPct = total ? Math.round((week.solved / total) * 100) : 0;
  const processedPct = total ? Math.round((week.processed / total) * 100) : 0;
  const pendingPct = total ? Math.round((week.pending / total) * 100) : 0;

  return (
    <div className="border border-border-inactive rounded bg-surface-1 overflow-hidden">
      {/* Week header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-surface-2 hover:bg-void transition-colors cursor-default">
        <Calendar size={14} className="text-primary flex-shrink-0" />
        <span className="text-xs font-mono font-semibold text-text-high w-36 flex-shrink-0">
          {week.week_label}
        </span>

        {/* Progress bar */}
        <div className="flex-1 h-2 rounded-full bg-void border border-border-inactive overflow-hidden flex">
          {solvedPct > 0 && (
            <div
              className="h-full bg-threat-resolved transition-all"
              style={{ width: `${solvedPct}%` }}
              title={`Solved: ${week.solved}`}
            />
          )}
          {processedPct > 0 && (
            <div
              className="h-full bg-primary transition-all shadow-glow-cyan"
              style={{ width: `${processedPct}%` }}
              title={`Processed: ${week.processed}`}
            />
          )}
          {pendingPct > 0 && (
            <div
              className="h-full bg-threat-medium transition-all"
              style={{ width: `${pendingPct}%` }}
              title={`Pending: ${week.pending}`}
            />
          )}
        </div>

        <div className="flex gap-3 items-center text-xs font-mono font-medium flex-shrink-0">
          <span className="text-threat-resolved">✓ {week.solved}</span>
          <span className="text-primary">⚙ {week.processed}</span>
          <span className="text-threat-medium">⏳ {week.pending}</span>
          <span className="text-text-ghost">/ {total}</span>
        </div>

        {week.pending > 0 && (
          <button
            onClick={() => setExpanded((e) => !e)}
            className="ml-2 flex items-center gap-1 text-[10px] uppercase tracking-wider font-semibold text-threat-medium hover:text-threat-high transition-colors flex-shrink-0"
          >
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            <span>{expanded ? "Hide" : "View"} reasons</span>
          </button>
        )}
      </div>

      {/* Pending reasons drill-down */}
      {expanded && week.pending_items.length > 0 && (
        <div className="border-t border-border-inactive bg-void divide-y divide-border-inactive">
          {week.pending_items.map((item, idx) => (
            <div key={idx} className="px-5 py-3">
              <div className="flex items-start gap-3">
                <FileWarning size={14} className="text-threat-medium mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1.5">
                    <span className="text-xs font-semibold text-text-high">
                      {item.citizen_name}
                    </span>
                    <span className="text-[10px] font-mono text-text-ghost">
                      #{item.complaint_id.slice(0, 8)}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${SEVERITY_COLORS[item.severity] || SEVERITY_COLORS.Unknown
                        }`}
                    >
                      {item.severity}
                    </span>
                    <span className="text-[10px] font-mono text-text-muted bg-surface-2 px-2 py-0.5 rounded border border-border-inactive">
                      {item.crime_type}
                    </span>
                  </div>
                  <p className="text-xs text-text-muted font-mono leading-relaxed">{item.reason}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function OfficerCard({ officer }: { officer: OfficerReportEntry }) {
  const [collapsed, setCollapsed] = useState(false);
  const resolutionRate =
    officer.total_complaints > 0
      ? Math.round((officer.total_solved / officer.total_complaints) * 100)
      : 0;

  const rateColor =
    resolutionRate >= 70
      ? "text-threat-resolved"
      : resolutionRate >= 40
        ? "text-threat-medium"
        : "text-threat-critical";

  return (
    <div className="bg-surface-1 border border-border-inactive shadow-sm rounded-lg overflow-hidden group">
      {/* Officer header */}
      <div className="bg-void px-5 py-4 flex items-center justify-between border-b border-border-inactive group-hover:border-primary/30 transition-colors">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded border border-primary/50 bg-primary/10 flex items-center justify-center text-primary font-bold text-lg font-mono flex-shrink-0 shadow-[0_0_10px_rgba(14,235,227,0.1)]">
            {officer.officer_name.split(" ").slice(-1)[0]?.[0] || "O"}
          </div>
          <div>
            <h3 className="text-sm font-bold text-text-high tracking-wide">{officer.officer_name}</h3>
            <p className="text-[10px] font-mono text-primary mt-0.5 uppercase tracking-widest">
              {officer.crime_specialization.join(", ") || "General Crimes"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className={`text-xl font-bold font-mono ${rateColor}`}>{resolutionRate}%</p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-text-ghost">Resolution Rate</p>
          </div>
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="text-text-ghost hover:text-primary transition-colors p-1"
          >
            {collapsed ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
          </button>
        </div>
      </div>

      {/* Summary pills */}
      <div className="flex gap-3 px-5 py-3 bg-surface-2 border-b border-border-inactive flex-wrap">
        <StatPill
          label="Solved"
          value={officer.total_solved}
          color="border-threat-resolved/30 bg-threat-resolved/10 text-threat-resolved"
        />
        <StatPill
          label="Processed"
          value={officer.total_processed}
          color="border-primary/30 bg-primary/10 text-primary"
        />
        <StatPill
          label="Pending"
          value={officer.total_pending}
          color="border-threat-medium/30 bg-threat-medium/10 text-threat-medium"
        />
        <StatPill
          label="Total"
          value={officer.total_complaints}
          color="border-border-inactive bg-void text-text-muted"
        />
      </div>

      {/* Weekly breakdown */}
      {!collapsed && (
        <div className="px-5 py-4 space-y-3">
          <p className="label-tactical text-text-ghost mb-3 flex items-center gap-2">
            <TrendingUp size={14} className="text-primary" /> Weekly Breakdown
          </p>
          {officer.weekly_breakdown.map((week) => (
            <WeekRow key={week.week_label} week={week} />
          ))}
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
  const totalComplaints = data?.officers.reduce((s, o) => s + o.total_complaints, 0) ?? 0;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-xl font-bold text-text-high flex items-center gap-2">
            <ClipboardList size={24} className="text-primary" />
            Officer Weekly Report
          </h1>
          <p className="text-sm font-mono text-text-muted mt-1">
            Week-wise complaint resolution status by assigned officer
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Week selector */}
          <div className="flex items-center gap-2 bg-surface-1 border border-border-inactive rounded px-3 py-1.5 shadow-sm">
            <Calendar size={14} className="text-text-ghost" />
            <span className="label-tactical text-text-ghost">View:</span>
            {WEEK_OPTIONS.map((w) => (
              <button
                key={w}
                onClick={() => setWeeks(w)}
                className={`text-xs font-mono font-semibold px-2 py-1 rounded transition-colors ${weeks === w
                    ? "bg-primary text-void shadow-glow-cyan"
                    : "text-text-muted hover:bg-surface-2 hover:text-text-high"
                  }`}
              >
                {w}W
              </button>
            ))}
          </div>

          <button
            onClick={() => fetchReport(weeks)}
            disabled={loading}
            className="flex items-center gap-2 text-xs font-semibold bg-surface-1 border border-border-inactive hover:bg-surface-2 text-text-ghost hover:text-primary uppercase tracking-wider px-4 py-2 rounded transition-all disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          {
            label: "Active Officers",
            value: totalOfficers,
            icon: UserCheck,
            color: "text-primary",
            bg: "bg-primary/5",
            border: "border-primary/20",
          },
          {
            label: "Total Complaints",
            value: totalComplaints,
            icon: ClipboardList,
            color: "text-text-high",
            bg: "bg-surface-1",
            border: "border-border-inactive",
          },
          {
            label: "Resolved",
            value: totalSolved,
            icon: CheckCircle2,
            color: "text-threat-resolved",
            bg: "bg-threat-resolved/5",
            border: "border-threat-resolved/20",
          },
          {
            label: "Pending",
            value: totalPending,
            icon: AlertTriangle,
            color: "text-threat-medium",
            bg: "bg-threat-medium/5",
            border: "border-threat-medium/20",
          },
        ].map(({ label, value, icon: Icon, color, bg, border }) => (
          <div
            key={label}
            className={`flex items-center gap-4 ${bg} border ${border} rounded px-5 py-4 shadow-sm`}
          >
            <div className={`p-2 rounded bg-void/50 border ${border}`}>
               <Icon size={20} className={color} />
            </div>
            <div>
              <p className={`text-2xl font-mono font-bold ${color}`}>{value}</p>
              <p className="label-tactical text-text-muted">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-5 text-[10px] font-mono font-semibold uppercase tracking-wider text-text-ghost flex-wrap bg-surface-1 border border-border-inactive px-4 py-2 rounded">
        <span className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-threat-resolved shadow-[0_0_5px_rgba(22,163,74,0.5)]" /> Solved / Resolved
        </span>
        <span className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_5px_rgba(14,235,227,0.5)]" /> Processed / In Progress
        </span>
        <span className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-threat-medium shadow-[0_0_5px_rgba(234,179,8,0.5)]" /> Pending
        </span>
      </div>

      {/* Content */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-24 text-text-ghost">
          <RefreshCw size={32} className="animate-spin mb-4 text-primary" />
          <span className="label-tactical">Decrypting officer report logs…</span>
        </div>
      )}

      {error && !loading && (
        <div className="bg-threat-critical/10 border border-threat-critical/30 rounded px-5 py-4 text-sm font-mono text-threat-critical flex items-center gap-3">
          <AlertTriangle size={18} />
          {error}
        </div>
      )}

      {!loading && !error && data && data.officers.length === 0 && (
        <div className="bg-surface-1 border border-border-inactive rounded px-5 py-16 text-center text-text-ghost">
          <Clock size={48} className="mx-auto mb-4 opacity-20" />
          <p className="text-sm font-semibold font-mono text-text-muted">No complaints found for the selected period</p>
          <p className="text-xs mt-2 font-mono">Try increasing the week range using the selector above</p>
        </div>
      )}

      {!loading && !error && data && data.officers.length > 0 && (
        <div className="space-y-6">
          {data.officers.map((officer) => (
            <OfficerCard key={officer.officer_name} officer={officer} />
          ))}
        </div>
      )}

      {data?.generated_at && (
        <p className="text-[10px] font-mono uppercase tracking-widest text-text-ghost text-right">
          Report generated at{" "}
          <span className="text-primary ml-1">
            {new Date(data.generated_at).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </span>
        </p>
      )}
    </div>
  );
}
