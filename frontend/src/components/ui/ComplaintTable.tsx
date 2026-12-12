import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Badge, { severityVariant, statusVariant } from "./Badge";
import { RecentComplaint } from "../../services/api";
import ReplyModal from "./ReplyModal";

interface ComplaintTableProps {
  complaints: RecentComplaint[];
  loading: boolean;
  onInsights: (id: string) => void;
  onRefresh?: () => void;
}

const PAGE_SIZE = 8;

export default function ComplaintTable({
  complaints,
  loading,
  onInsights,
  onRefresh,
}: ComplaintTableProps) {
  const [page, setPage] = useState(0);
  const [replyId, setReplyId] = useState<string | null>(null);
  const navigate = useNavigate();

  const safeComplaints = Array.isArray(complaints) ? complaints : [];
  const totalPages = Math.max(1, Math.ceil(safeComplaints.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages - 1);
  const paged = safeComplaints.slice(
    currentPage * PAGE_SIZE,
    currentPage * PAGE_SIZE + PAGE_SIZE
  );

  if (loading) {
    return (
      <div className="space-y-2.5">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-10 bg-[#EDF4F7] rounded animate-pulse" />
        ))}
      </div>
    );
  }

  if (safeComplaints.length === 0) {
    return (
      <div className="cpg-box text-center text-sm text-[#526477] py-8">
        No matching complaints. Try clearing your filters.
      </div>
    );
  }

  return (
    <div>
      <div className="mb-2 text-sm font-semibold text-[#172B44]">
        {safeComplaints.length} complaint{safeComplaints.length !== 1 ? "s" : ""}
      </div>

      <div className="cpg-table-wrap">
        <table className="cpg-table">
          <thead>
            <tr>
              <th>Reference</th>
              <th>Citizen</th>
              <th>Crime type</th>
              <th>Severity</th>
              <th>Status</th>
              <th>Submitted</th>
              <th>Reply</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paged.map((c) => (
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
                <td className="font-medium text-[#172B44] max-w-[160px] truncate">
                  {c.citizen_name || "—"}
                </td>
                <td className="text-[#263749]">{c.crime_type || "—"}</td>
                <td>
                  {c.severity ? (
                    <Badge label={c.severity} variant={severityVariant(c.severity)} />
                  ) : (
                    <span className="text-[#526477]">—</span>
                  )}
                </td>
                <td>
                  {c.status ? (
                    <Badge label={c.status} variant={statusVariant(c.status)} />
                  ) : (
                    <span className="text-[#526477]">—</span>
                  )}
                </td>
                <td className="text-xs text-[#526477] tabular-nums">
                  {c.created_at
                    ? new Date(c.created_at).toLocaleDateString("en-IN")
                    : "—"}
                </td>
                <td>
                  {c.reply_text ? (
                    <span className="text-xs font-semibold text-[#166048]">Sent</span>
                  ) : (
                    <span className="text-xs text-[#526477]">—</span>
                  )}
                </td>
                <td>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onInsights(c.complaint_id);
                      }}
                      className="text-sm font-semibold text-[#164E82] hover:underline"
                    >
                      Insights
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setReplyId(c.complaint_id);
                      }}
                      className="text-sm font-semibold text-[#164E82] hover:underline"
                    >
                      Reply
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-3 text-sm">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={currentPage === 0}
            className="text-[#205493] font-semibold hover:underline disabled:opacity-40 disabled:no-underline"
          >
            ← Previous
          </button>
          <span className="text-xs text-[#526477] tabular-nums">
            Page {currentPage + 1} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={currentPage >= totalPages - 1}
            className="text-[#205493] font-semibold hover:underline disabled:opacity-40 disabled:no-underline"
          >
            Next →
          </button>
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
