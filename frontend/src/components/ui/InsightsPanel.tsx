import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, Brain, CheckCircle, AlertTriangle, Loader2, ChevronRight } from "lucide-react";
import { api } from "../../services/api";

interface InsightsPanelProps {
  complaintId: string | null;
  onClose: () => void;
}

const verdictStyle = (verdict: string) => {
  if (verdict === "CORRECT") return "bg-threat-resolved/10 text-threat-resolved border-threat-resolved/30";
  if (verdict === "AMBIGUOUS") return "bg-threat-high/10 text-threat-high border-threat-high/30";
  return "bg-threat-critical/10 text-threat-critical border-threat-critical/30";
};

const verdictIcon = (verdict: string) => {
  if (verdict === "CORRECT") return <CheckCircle size={14} />;
  if (verdict === "AMBIGUOUS") return <AlertTriangle size={14} />;
  return <AlertTriangle size={14} />;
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

    api.streamComplaintInsights(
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
    ).finally(() => {
      setIsGenerating(false);
    });
  }, [complaintId]);

  if (!complaintId) return null;

  const insights = data?.insights ?? {};
  const verdict = data?.crag_verdict ?? "";
  const avgScore = data?.crag_avg_score ?? 0;
  const confidence = insights?.confidence_score ?? 0;
  const fraudAlert = insights?.fraud_network_alert;

  // Extract from streamed text
  const recMatch = streamedText.match(/RECOMMENDATION:?\*?\*?\n?([\s\S]*?)(?:\n\n\s*\*?\*?ACTIONS:|$)/i);
  const actMatch = streamedText.match(/ACTIONS:?\*?\*?\n?([\s\S]*?)$/i);
  
  let officer_recommendation = "";
  if (recMatch) {
      officer_recommendation = recMatch[1].trim().replace(/\*\*/g, '');
  } else if (streamedText.length > 0 && !actMatch) {
      // If we have text but no matches yet, just show the text being streamed
      officer_recommendation = streamedText.replace(/\*\*/g, '');
  } else {
      officer_recommendation = insights?.officer_recommendation || (isGenerating ? "Generating recommendation..." : "No recommendation generated.");
  }

  const suggested_actions = actMatch ? actMatch[1].split('\n').map(s => s.replace(/^[-\*]\s*/, '').replace(/\*\*/g, '').trim()).filter(Boolean) : (insights?.suggested_actions || []);

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-void/80 backdrop-blur-sm z-40"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed top-0 right-0 h-full w-[500px] bg-surface-1 shadow-2xl shadow-void/50 z-50 flex flex-col border-l border-primary/30 overflow-hidden text-text-high">
        {/* Header */}
        <div className="bg-void border-b border-border-inactive px-5 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-primary/10 rounded-md border border-primary/20 text-primary">
              <Brain size={18} />
            </div>
            <div>
              <p className="font-bold text-sm tracking-wide text-text-high">AI Insights Panel</p>
              <p className="text-xs text-text-ghost font-mono mt-0.5">{complaintId}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-text-muted hover:text-primary transition-colors hover:bg-surface-2 p-1.5 rounded-md">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 pb-24 space-y-6">
          {loading && (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 size={32} className="text-primary animate-spin shadow-glow-cyan rounded-full" />
              <p className="text-sm font-mono text-primary animate-pulse tracking-widest uppercase">Generating Insights...</p>
              <p className="text-xs text-text-ghost font-mono">Running Graph RAG + CRAG Pipeline</p>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 text-sm text-threat-critical bg-threat-critical/10 border border-threat-critical/30 px-4 py-3 rounded-lg font-mono">
              <AlertTriangle size={16} />
              {error}
            </div>
          )}

          {!loading && data && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
              {/* CRAG Verdict */}
              <div className="bg-void border border-border-inactive rounded-lg p-4">
                <p className="label-tactical text-text-ghost mb-3">CRAG Verdict</p>
                <div className="flex flex-wrap items-center gap-3">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold border ${verdictStyle(verdict)} uppercase tracking-wider`}>
                    {verdictIcon(verdict)}
                    {verdict}
                  </span>
                  <span className="text-xs text-text-muted font-mono bg-surface-2 px-2 py-1 rounded">
                    Relevance: <span className="font-semibold text-text-high">{(avgScore * 100).toFixed(0)}%</span>
                  </span>
                  <span className="text-xs text-text-muted font-mono bg-surface-2 px-2 py-1 rounded">
                    Confidence: <span className="font-semibold text-primary">{(confidence * 100).toFixed(0)}%</span>
                  </span>
                </div>
              </div>

              {/* Fraud Network Alert */}
              {fraudAlert && (
                <div className="flex items-center gap-3 bg-threat-critical/10 border border-threat-critical/30 px-4 py-3 rounded-lg text-sm text-threat-critical font-semibold shadow-[0_0_15px_rgba(239,68,68,0.1)]">
                  <AlertTriangle size={18} className="animate-pulse" />
                  <span className="uppercase tracking-wide text-xs">Fraud Network Detected — possible gang involvement</span>
                </div>
              )}

              {/* Officer Recommendation */}
              <div className="relative">
                <p className="label-tactical text-primary mb-2 flex items-center gap-2">
                  <Brain size={14} />
                  Officer Recommendation
                </p>
                <div className="bg-surface-2 border border-border-inactive rounded-lg p-5 text-sm text-text-high leading-relaxed whitespace-pre-wrap font-mono shadow-inner">
                  {officer_recommendation}
                  {isGenerating && (
                    <span className="inline-block w-2 h-4 ml-1 bg-primary animate-pulse align-middle" />
                  )}
                </div>
              </div>

              {/* Suggested Actions */}
              {suggested_actions.length > 0 && (
                <div>
                  <p className="label-tactical text-text-ghost mb-3">Suggested Actions</p>
                  <ul className="space-y-2 bg-void border border-border-inactive rounded-lg p-4">
                    {suggested_actions.map((action: string, i: number) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-text-high font-mono">
                        <span className="text-primary mt-0.5 flex-shrink-0 opacity-70">[{i + 1}]</span>
                        <span className="leading-relaxed">{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Related Case IDs */}
              {insights?.related_case_ids?.length > 0 && (
                <div>
                  <p className="label-tactical text-text-ghost mb-3">Related Cases</p>
                  <div className="flex flex-wrap gap-2">
                    {insights.related_case_ids.map((id: string) => (
                      <button 
                        key={id} 
                        onClick={() => {
                          onClose();
                          navigate(`/admin/complaints/${id}`);
                        }}
                        className="text-xs font-mono bg-primary/10 text-primary border border-primary/30 px-3 py-1.5 rounded hover:bg-primary/20 hover:shadow-glow-cyan transition-all cursor-pointer"
                      >
                        {id}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
