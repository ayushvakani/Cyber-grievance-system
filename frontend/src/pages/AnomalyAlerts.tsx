import { useEffect, useState } from "react";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { api, RecentComplaint } from "../services/api";
import ComplaintTable from "../components/ui/ComplaintTable";
import InsightsPanel from "../components/ui/InsightsPanel";

export default function AnomalyAlerts() {
  const [anomalies, setAnomalies] = useState<RecentComplaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedInsightsId, setSelectedInsightsId] = useState<string | null>(null);

  useEffect(() => {
    api.getAnomalies()
      .then(setAnomalies)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-threat-critical/5 border border-threat-critical/30 rounded p-5 flex gap-4 items-start shadow-[0_0_15px_rgba(183,32,46,0.1)]">
        <div className="bg-threat-critical/20 p-2.5 rounded border border-threat-critical/50 text-threat-critical shadow-glow-red">
          <ShieldAlert size={24} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-threat-critical tracking-wide">Anomaly Alerts (INCORRECT CRAG Path)</h1>
          <p className="text-sm font-mono text-text-muted mt-2 max-w-3xl leading-relaxed">
            These complaints triggered the fallback anomaly pipeline due to extremely low confidence scores against existing knowledge bases, or were flagged as <span className="text-threat-critical font-bold">Critical</span> severity. Review them carefully to identify emerging threat vectors.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="bg-surface-1 border border-border-inactive shadow-sm rounded overflow-hidden">
        <div className="p-4 border-b border-border-inactive flex items-center justify-between bg-void">
          <h2 className="label-tactical text-text-high flex items-center gap-2">
            <AlertTriangle size={16} className="text-threat-critical" />
            Flagged Complaints
          </h2>
          {!loading && <span className="text-[10px] font-mono font-bold uppercase tracking-widest bg-surface-2 text-text-muted px-2.5 py-1 rounded border border-border-inactive">{anomalies.length} found</span>}
        </div>
        <div className="p-0">
          {error ? (
            <div className="p-4 flex gap-2 font-mono text-threat-critical text-sm bg-void">
              <AlertTriangle size={16} /> Failed to load alerts: {error}
            </div>
          ) : (
            <ComplaintTable 
              complaints={anomalies} 
              loading={loading} 
              onInsights={setSelectedInsightsId} 
            />
          )}
        </div>
      </div>

      <InsightsPanel
        complaintId={selectedInsightsId}
        onClose={() => setSelectedInsightsId(null)}
      />
    </div>
  );
}
