import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Brain, MessageSquare } from "lucide-react";
import Badge, { severityVariant, statusVariant } from "./Badge";
import { RecentComplaint } from "../../services/api";
import ReplyModal from "./ReplyModal";

interface ComplaintTableProps {
  complaints: RecentComplaint[];
  loading: boolean;
  onInsights: (id: string) => void;
  onRefresh?: () => void;
}

const PAGE_SIZE = 10;

export default function ComplaintTable({ complaints, loading, onInsights, onRefresh }: ComplaintTableProps) {
  const [page, setPage] = useState(0);
  const [replyId, setReplyId] = useState<string | null>(null);
  const navigate = useNavigate();

  const safeComplaints = Array.isArray(complaints) ? complaints : [];
  const totalPages = Math.ceil(safeComplaints.length / PAGE_SIZE);
  const paged = safeComplaints.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-10 bg-surface-2 rounded animate-pulse" />
        ))}
      </div>
    );
  }

  if (safeComplaints.length === 0) {
    return <p className="text-sm text-text-ghost text-center py-8 font-mono">No complaints found.</p>;
  }

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b border-border-structural bg-void">
              <th className="pb-2 pt-2 pr-3 label-tactical text-text-muted">ID</th>
              <th className="pb-2 pt-2 pr-3 label-tactical text-text-muted">Citizen</th>
              <th className="pb-2 pt-2 pr-3 label-tactical text-text-muted">Crime Type</th>
              <th className="pb-2 pt-2 pr-3 label-tactical text-text-muted">Severity</th>
              <th className="pb-2 pt-2 pr-3 label-tactical text-text-muted">Status</th>
              <th className="pb-2 pt-2 pr-3 label-tactical text-text-muted">Reply</th>
              <th className="pb-2 pt-2 pr-3 label-tactical text-text-muted">Date</th>
              <th className="pb-2 pt-2 label-tactical text-text-muted">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paged.map((c, idx) => (
              <tr
                key={c.complaint_id}
                className={`border-b border-border-inactive hover:bg-surface-2 transition-colors duration-100 cursor-pointer ${
                  idx % 2 === 0 ? 'bg-surface-1' : 'bg-[#0E1420]'
                }`}
                onClick={() => navigate(`/admin/complaints/${c.complaint_id}`)}
              >
                <td className="py-3 pr-3 font-mono text-xs text-primary">{c.complaint_id}</td>
                <td className="py-3 pr-3 font-medium text-text-high max-w-[120px] truncate">{c.citizen_name}</td>
                <td className="py-3 pr-3">
                  {c.crime_type ? (
                    <Badge label={c.crime_type} variant="info" />
                  ) : <span className="text-text-ghost">—</span>}
                </td>
                <td className="py-3 pr-3">
                  {c.severity ? (
                    <Badge label={c.severity} variant={severityVariant(c.severity)} dot />
                  ) : <span className="text-text-ghost">—</span>}
                </td>
                <td className="py-3 pr-3">
                  {c.status ? (
                    <Badge label={c.status} variant={statusVariant(c.status)} />
                  ) : <span className="text-text-ghost">—</span>}
                </td>
                <td className="py-3 pr-3">
                  {c.reply_text ? (
                    <div
                      className="text-xs text-text-muted max-w-[150px] truncate border-l-2 border-threat-resolved pl-2 bg-threat-resolved/5 py-1"
                      title={c.reply_text}
                    >
                      {c.reply_text}
                    </div>
                  ) : (
                    <span className="text-[10px] font-mono uppercase text-threat-critical/80 bg-threat-critical/10 px-2 py-0.5 rounded border border-threat-critical/20">Not sent</span>
                  )}
                </td>
                <td className="py-3 pr-3 text-xs text-text-ghost font-mono tabular-nums">
                  {c.created_at ? new Date(c.created_at).toLocaleDateString("en-IN") : "—"}
                </td>
                <td className="py-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onInsights(c.complaint_id);
                      }}
                      className="flex items-center gap-1 text-[11px] font-mono font-semibold text-primary bg-primary/10 hover:bg-primary hover:text-void px-2.5 py-1.5 rounded border border-primary/30 hover:shadow-glow-cyan transition-all duration-150"
                    >
                      <Brain size={12} />
                      Insights
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setReplyId(c.complaint_id);
                      }}
                      className="flex items-center gap-1 text-[11px] font-mono font-semibold text-text-muted bg-transparent hover:bg-surface-2 hover:text-text-high px-2.5 py-1.5 rounded border border-border-structural transition-all duration-150"
                    >
                      <MessageSquare size={12} />
                      Reply
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-border-inactive">
          <span className="text-xs text-text-ghost font-mono tabular-nums">
            Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, safeComplaints.length)} of {safeComplaints.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="p-1.5 rounded hover:bg-surface-2 disabled:opacity-30 transition-colors text-text-muted"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="text-xs font-mono font-medium text-text-muted px-2 tabular-nums">
              {page + 1} / {totalPages}
            </span>
            <button
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={page === totalPages - 1}
              className="p-1.5 rounded hover:bg-surface-2 disabled:opacity-30 transition-colors text-text-muted"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {replyId && (
        <ReplyModal
          complaintId={replyId}
          onClose={() => setReplyId(null)}
          onSuccess={() => {
            if (onRefresh) onRefresh();
          }}
        />
      )}
    </div>
  );
}
