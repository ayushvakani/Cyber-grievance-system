import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, ClipboardList } from "lucide-react";
import Badge, { statusVariant } from "../components/ui/Badge";

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

interface PublicStatusData {
  complaint_id: string;
  citizen_name: string;
  date_of_incident: string;
  complaint_text: string;
  reply_text: string | null;
  status: string;
}

export default function CheckStatus() {
  const [searchParams] = useSearchParams();
  const initialId = searchParams.get("id") || "";

  const [complaintId, setComplaintId] = useState(initialId);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<PublicStatusData | null>(null);

  const fetchStatus = async (idToLookup: string) => {
    const trimmed = idToLookup.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);
    setData(null);

    try {
      const res = await fetch(`${BASE_URL}/api/complaint/${encodeURIComponent(trimmed)}/public-status`);
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.detail || "Complaint not found. Please check your tracking ID and try again.");
      }

      setData(json);
    } catch (err: any) {
      setError(err.message || "Unable to retrieve complaint status.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialId) {
      fetchStatus(initialId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialId]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetchStatus(complaintId);
  };

  const handleReset = () => {
    setData(null);
    setError(null);
    setComplaintId("");
  };

  return (
    <div className="w-[min(552px,90%)] mx-auto my-8 md:my-9 min-h-[60vh]">
      <Link to="/" className="inline-block mb-6 text-sm text-[#205493] hover:underline">
        ← Back to home
      </Link>

      {!data ? (
        <>
          <h1 className="text-[29px] font-semibold text-[#172B44] mb-2">
            Check complaint status
          </h1>
          <p className="text-[#526477] mb-6">
            Enter your tracking ID to view your complaint status and any response from the investigating officer.
          </p>

          <form onSubmit={handleSearch}>
            <label htmlFor="trackingId" className="block font-semibold text-sm text-[#172B44] mb-1.5">
              Tracking ID
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                id="trackingId"
                type="text"
                value={complaintId}
                onChange={(e) => setComplaintId(e.target.value)}
                placeholder="Enter your tracking ID"
                required
                className="cpg-input flex-1 min-w-[220px] font-mono text-sm"
              />
              <button type="submit" disabled={loading} className="cpg-btn">
                {loading ? "Searching..." : "Search"}
              </button>
            </div>

            {error && (
              <p role="alert" className="mt-3 text-sm font-medium text-[#9A312B] bg-[#FCE9E6] px-3 py-2.5 rounded">
                {error}
              </p>
            )}
          </form>
        </>
      ) : (
        <div>
          <h1 className="text-[29px] font-semibold text-[#172B44] mb-1.5">
            Complaint status
          </h1>
          <p className="text-[#526477] text-sm mb-3 font-mono break-all">
            {data.complaint_id} · {data.date_of_incident}
          </p>
          <div className="mb-5">
            <Badge variant={statusVariant(data.status)} label={data.status} />
          </div>

          <section className="border-t border-[#DCE3EB] py-5">
            <h2 className="text-[20px] font-semibold text-[#172B44] mb-3">
              Progress
            </h2>
            <div className="flex items-center gap-3 py-3 border-b border-[#DCE3EB] text-[15px] text-[#263749]">
              <CheckCircle2 size={18} className="text-[#166048] flex-shrink-0" aria-hidden="true" />
              <span>Complaint received</span>
            </div>
            {data.status && data.status.toLowerCase() !== "received" && (
              <div className="flex items-center gap-3 py-3 border-b border-[#DCE3EB] text-[15px] text-[#263749]">
                <ClipboardList size={18} className="text-[#205493] flex-shrink-0" aria-hidden="true" />
                <span className="capitalize">{data.status}</span>
              </div>
            )}
          </section>

          <section className="border-t border-[#DCE3EB] py-5">
            <h2 className="text-[20px] font-semibold text-[#172B44] mb-3">
              Officer response
            </h2>
            {data.reply_text ? (
              <div className="bg-[#F4F8FC] border border-[#DCE3EB] rounded p-4 text-[15px] text-[#263749] whitespace-pre-wrap">
                {data.reply_text}
              </div>
            ) : (
              <p className="text-[#526477] text-[15px] m-0">
                No response yet. Your complaint is currently under review by an investigating officer.
              </p>
            )}
          </section>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleReset}
              className="text-sm font-semibold text-[#205493] hover:underline"
            >
              Track another complaint
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
