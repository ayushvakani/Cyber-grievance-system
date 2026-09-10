import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Search, AlertCircle, Clock, CheckCircle } from "lucide-react";
import { Card } from "../components/ui/Card";
import Badge, { statusVariant } from "../components/ui/Badge";
import OsintPanel, { OsintEntity } from "../components/OsintPanel";

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

interface PublicStatusData {
  complaint_id: string;
  citizen_name: string;
  date_of_incident: string;
  complaint_text: string;
  reply_text: string | null;
  status: string;
  osint_entities?: OsintEntity[];
}

export default function CheckStatus() {
  const [complaintId, setComplaintId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<PublicStatusData | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintId.trim()) return;

    setLoading(true);
    setError(null);
    setData(null);

    try {
      const res = await fetch(`${BASE_URL}/api/complaint/${complaintId.trim()}/public-status`);
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.detail || "Complaint not found. Please check the ID and try again.");
      }

      setData(json);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-6 min-h-[80vh]">
      <Link to="/" className="inline-flex items-center gap-2 text-primary hover:text-primary-light font-medium mb-6 transition-colors">
        <ArrowLeft size={16} /> Back to Home
      </Link>

      <div className="bg-surface-1 border border-border-inactive rounded overflow-hidden mb-6">
        <div className="border-b border-border-inactive px-8 py-6">
          <div className="flex items-center gap-3 mb-2">
            <Search className="text-threat-critical" size={24} />
            <h1 className="text-2xl font-bold text-primary-light">Check Complaint Status</h1>
          </div>
          <p className="text-text-muted text-sm">
            Enter your tracking ID below to check the current status of your cyber grievance and view any responses from the investigating officer.
          </p>
        </div>

        <div className="p-8">
          <form onSubmit={handleSearch} className="flex gap-4">
            <input
              type="text"
              value={complaintId}
              onChange={(e) => setComplaintId(e.target.value)}
              placeholder="e.g. 3bed025c-8012-4d55-9fb5-221b53be5e68"
              className="flex-1 bg-void border border-border-inactive rounded px-4 py-3 outline-none focus:border-primary focus:shadow-glow-cyan font-mono text-text-high placeholder-text-ghost text-sm transition-all"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-primary hover:shadow-glow-cyan text-void font-semibold px-8 py-3 rounded transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <span className="animate-spin h-4 w-4 border-2 border-void border-t-transparent rounded-full" />
                  Searching...
                </>
              ) : (
                "Search"
              )}
            </button>
          </form>

          {error && (
            <div className="mt-6 bg-threat-critical/10 border border-threat-critical/30 text-threat-critical px-4 py-3 rounded flex items-start gap-2">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}
        </div>
      </div>

      {data && (
        <div>
          <Card title="Complaint Details">
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <span className="label-tactical text-text-ghost block mb-1">Tracking ID</span>
                <span className="font-mono text-sm text-primary">{data.complaint_id}</span>
              </div>
              <div>
                <span className="label-tactical text-text-ghost block mb-1">Status</span>
                <Badge variant={statusVariant(data.status)} label={data.status} dot />
              </div>
              <div>
                <span className="label-tactical text-text-ghost block mb-1">Complainant</span>
                <span className="text-sm text-text-high">{data.citizen_name}</span>
              </div>
              <div>
                <span className="label-tactical text-text-ghost block mb-1">Date of Incident</span>
                <span className="text-sm text-text-high font-mono">{data.date_of_incident}</span>
              </div>
            </div>

            <div className="mb-6">
              <span className="label-tactical text-text-ghost block mb-2">Complaint Description</span>
              <div className="bg-void border border-border-inactive rounded p-4 text-sm text-text-muted whitespace-pre-wrap font-mono">
                {data.complaint_text || "No text description provided."}
              </div>
            </div>

            {data.osint_entities && data.osint_entities.length > 0 && (
              <div className="mb-6">
                <OsintPanel entities={data.osint_entities} />
              </div>
            )}

            <div className="pt-6 border-t border-border-inactive">
              <span className="label-tactical text-text-ghost block mb-3">Officer Response</span>

              {data.reply_text ? (
                <div className="bg-primary/5 border border-primary/20 rounded p-5 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-primary"></div>
                  <div className="flex items-center gap-2 mb-3 pl-2">
                    <CheckCircle size={18} className="text-primary" />
                    <span className="font-bold text-text-high text-sm">Response Received</span>
                  </div>
                  <div className="text-sm text-text-muted whitespace-pre-wrap pl-3">
                    {data.reply_text}
                  </div>
                </div>
              ) : (
                <div className="bg-threat-high/10 border border-threat-high/20 rounded p-5 flex items-start gap-3">
                  <Clock size={20} className="text-threat-high shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-threat-high text-sm mb-1">In Process</h4>
                    <p className="text-text-muted text-sm">
                      Your complaint has been registered and is currently under review by our investigating officers.
                      You will see a response here once it has been processed.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
