import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, Loader2 } from "lucide-react";
import { api } from "../../services/api";

interface InsightsPanelProps {
  complaintId: string | null;
  onClose: () => void;
}

const verdictStyle = (verdict: string) => {
  if (verdict === "CORRECT") return "bg-[#E3F3ED] text-[#166048]";
  if (verdict === "AMBIGUOUS") return "bg-[#FFF1D6] text-[#88520E]";
  return "bg-[#FCE9E6] text-[#9A312B]";
};

export default function InsightsPanel({ complaintId, onClose }: InsightsPanelProps) {
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [streamedText, setStreamedText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!complaintId) return;
    setLoading(true);
    setData(null);
    setError(null);
    setStreamedText("");
    setIsGenerating(false);

    api
      .streamComplaintInsights(
        complaintId,
        (chunk) => {
          if (chunk.type === "metadata") {
            setData(chunk);
            setLoading(false);
            setIsGenerating(true);
          } else if (chunk.type === "chunk") {
            setStreamedText((prev) => prev + chunk.content);
          } else if (chunk.type === "error") {
            setError(chunk.content);
            setLoading(false);
            setIsGenerating(false);
          }
        },
        (err) => {
          setError(err);
          setLoading(false);
          setIsGenerating(false);
        }
      )
      .finally(() => {
        setIsGenerating(false);
      });
  }, [complaintId]);

  if (!complaintId) return null;

  const insights = data?.insights ?? {};
  const verdict = data?.crag_verdict ?? "";
  const avgScore = data?.crag_avg_score ?? 0;
  const confidence = insights?.confidence_score ?? 0;
  const fraudAlert = insights?.fraud_network_alert;
  const lowConfidence = verdict === "AMBIGUOUS" || verdict === "INCORRECT" || confidence < 0.6;

  const recMatch = streamedText.match(
    /RECOMMENDATION:?\*?\*?\n?([\s\S]*?)(?:\n\n\s*\*?\*?ACTIONS:|$)/i
  );
  const actMatch = streamedText.match(/ACTIONS:?\*?\*?\n?([\s\S]*?)$/i);

  let officerRecommendation = "";
  if (recMatch) {
    officerRecommendation = recMatch[1].trim().replace(/\*\*/g, "");
  } else if (streamedText.length > 0 && !actMatch) {
    officerRecommendation = streamedText.replace(/\*\*/g, "");
  } else {
    officerRecommendation =
      insights?.officer_recommendation ||
      (isGenerating ? "Generating recommendation..." : "No recommendation generated.");
  }

  const suggestedActions: string[] = actMatch
    ? actMatch[1]
        .split("\n")
        .map((s) => s.replace(/^[-*]\s*/, "").replace(/\*\*/g, "").trim())
        .filter(Boolean)
    : insights?.suggested_actions || [];

  return (
    <div
      className="cpg-drawer-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="insights-drawer-title"
      onClick={onClose}
    >
      <div
        className="cpg-drawer-content flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#DCE3EB]">
          <div>
            <h2 id="insights-drawer-title" className="text-[19px] font-semibold text-[#172B44] m-0">
              Investigation insights
            </h2>
            <p className="text-sm text-[#526477] font-mono m-0 mt-1 break-all">
              {complaintId}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 text-[#526477] hover:text-[#172B44] rounded hover:bg-[#F3F7FC]"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto pt-5 space-y-5">
          {loading && (
            <div className="py-16 flex flex-col items-center justify-center text-center gap-3">
              <Loader2 size={28} className="text-[#205493] animate-spin" />
              <p className="text-sm font-semibold text-[#172B44] m-0">
                Running investigation analysis...
              </p>
              <p className="text-xs text-[#526477] m-0">
                Retrieving graph links and legal references
              </p>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="text-sm font-medium text-[#9A312B] bg-[#FCE9E6] border border-[#9A312B]/25 px-4 py-3 rounded"
            >
              Analysis failed: {error}
            </div>
          )}

          {!loading && !error && data && (
            <>
              <div className="cpg-notice text-sm">
                {lowConfidence
                  ? "Low-confidence or ambiguous assessment — verify all evidence before acting."
                  : "AI assessment — verify against submitted evidence before acting."}
              </div>

              {/* CRAG Assessment */}
              <div>
                <h3 className="text-[17px] font-semibold text-[#172B44] mb-2">
                  CRAG assessment
                </h3>
                <div className="flex flex-wrap items-center gap-2.5 text-sm">
                  {verdict && (
                    <span
                      className={`px-2.5 py-1 rounded-[4px] text-xs font-semibold ${verdictStyle(
                        verdict
                      )}`}
                    >
                      {verdict}
                    </span>
                  )}
                  <span className="text-[#263749] tabular-nums">
                    Relevance {(avgScore * 100).toFixed(0)}%
                  </span>
                  <span className="text-[#526477]">·</span>
                  <span className="text-[#263749] tabular-nums">
                    Confidence {(confidence * 100).toFixed(0)}%
                  </span>
                </div>
              </div>

              {/* Fraud Network Alert */}
              {fraudAlert && (
                <div className="bg-[#FCE9E6] border border-[#9A312B]/25 text-[#9A312B] px-4 py-3 rounded text-sm font-semibold">
                  Fraud network detected — possible linked cases or gang involvement.
                </div>
              )}

              {/* Officer Recommendation */}
              <div>
                <h3 className="text-[17px] font-semibold text-[#172B44] mb-2">
                  Officer recommendation
                </h3>
                <p className="text-[15px] text-[#263749] leading-relaxed whitespace-pre-wrap m-0">
                  {officerRecommendation}
                  {isGenerating && (
                    <span className="inline-block w-1.5 h-4 ml-1 bg-[#205493] animate-pulse align-middle" />
                  )}
                </p>
              </div>

              {/* Suggested Actions */}
              {suggestedActions.length > 0 && (
                <div>
                  <h3 className="text-[17px] font-semibold text-[#172B44] mb-2">
                    Suggested actions
                  </h3>
                  <ol className="pl-5 space-y-1.5 text-[15px] text-[#263749] m-0">
                    {suggestedActions.map((action, i) => (
                      <li key={i}>{action}</li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Related Cases */}
              {insights?.related_case_ids?.length > 0 && (
                <div>
                  <h3 className="text-[17px] font-semibold text-[#172B44] mb-2">
                    Related complaints
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {insights.related_case_ids.map((relatedId: string) => (
                      <button
                        key={relatedId}
                        type="button"
                        onClick={() => {
                          onClose();
                          navigate(`/admin/complaints/${relatedId}`);
                        }}
                        className="text-xs font-mono font-semibold text-[#205493] bg-[#F3F7FC] border border-[#DCE3EB] px-2.5 py-1.5 rounded hover:bg-[#EAF2FC]"
                      >
                        {relatedId}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
