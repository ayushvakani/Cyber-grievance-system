import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, RecentComplaint } from "../services/api";
import Badge, { severityVariant, statusVariant } from "../components/ui/Badge";
import InsightsPanel from "../components/ui/InsightsPanel";
import ReplyModal from "../components/ui/ReplyModal";

export default function AnomalyAlerts() {
  const [anomalies, setAnomalies] = useState<RecentComplaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedInsightsId, setSelectedInsightsId] = useState<string | null>(null);
  const [replyTarget, setReplyTarget] = useState<RecentComplaint | null>(null);
  const navigate = useNavigate();

  const loadAlerts = () => {
    setLoading(true);
    setError(null);
    api
      .getAnomalies()
      .then(setAnomalies)
      .catch((e) => setError(e.message || "Failed to load alerts"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const flagReason = (c: RecentComplaint) => {
    if (c.severity?.toLowerCase() === "critical") return "Critical severity";
    return "Low confidence / anomaly";
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[29px] font-semibold text-[#172B44] m-0">
          Alerts requiring review
        </h1>
        <small className="text-sm text-[#526477]">
          Critical cases and low-confidence assessments flagged for officer review
        </small>
      </div>

      <div className="cpg-notice text-sm">
        These complaints triggered the anomaly fallback path due to low confidence against existing knowledge bases or were classified as <strong>Critical</strong> severity.
      </div>

      {error && (
        <div
          role="alert"
          className="text-sm font-medium text-[#9A312B] bg-[#FCE9E6] border border-[#9A312B]/25 px-4 py-3 rounded"
        >
          Failed to load alerts: {error}
        </div>
      )}

      {!error && (
        <div>
          <div className="mb-2 text-sm font-semibold text-[#172B44]">
            {loading ? "Loading flagged complaints..." : `${anomalies.length} flagged complaint${anomalies.length !== 1 ? "s" : ""}`}
          </div>

          {loading ? (
            <div className="space-y-2.5">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-10 bg-[#EDF4F7] rounded animate-pulse" />
              ))}
            </div>
          ) : anomalies.length === 0 ? (
            <div className="cpg-box text-center text-sm text-[#526477] py-8">
              No flagged complaints at this time.
            </div>
          ) : (
            <div className="cpg-table-wrap">
              <table className="cpg-table">
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Citizen</th>
                    <th>Crime type</th>
                    <th>Severity</th>
                    <th>Status</th>
                    <th>Reason</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {anomalies.map((c) => (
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
                          <Badge label={c.status} variant={statusVariant(c.status)} />
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>
                        <span className="inline-block text-xs font-medium bg-[#FFF1D6] text-[#88520E] px-2 py-0.5 rounded-[4px]">
                          {flagReason(c)}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedInsightsId(c.complaint_id);
                            }}
                            className="text-sm font-semibold text-[#164E82] hover:underline"
                          >
                            Insights
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setReplyTarget(c);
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
          )}
        </div>
      )}

      <InsightsPanel
        complaintId={selectedInsightsId}
        onClose={() => setSelectedInsightsId(null)}
      />

      {replyTarget && (
        <ReplyModal
          complaintId={replyTarget.complaint_id}
          previousReply={replyTarget.reply_text}
          onClose={() => setReplyTarget(null)}
          onSuccess={loadAlerts}
        />
      )}
    </div>
  );
}
