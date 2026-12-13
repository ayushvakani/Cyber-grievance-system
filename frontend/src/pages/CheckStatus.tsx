import { useState, useEffect, useRef } from "react";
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
  const inputRef = useRef<HTMLInputElement>(null);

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
    inputRef.current?.focus();
  };

  return (
    <div className="flex-1 flex flex-col bg-[#EDF4F7] text-[#20374A]">
      {/* Wide pale-blue banner filling full page height when idle, or compact header when results are shown */}
      <section
        className={`bg-[#EDF4F7] ${
          data ? "border-b border-[#D8E4E9]" : "flex-1 flex items-center"
        }`}
      >
        <div className="cpg-wrap grid grid-cols-1 md:grid-cols-[1.08fr_1fr] items-center gap-6 md:gap-[4%] py-8 md:py-12">
          {/* Left half: clear form area */}
          <div>
            <Link to="/" className="inline-block mb-4 text-sm text-[#205493] hover:underline">
              ← Back to home
            </Link>

            <h1 className="font-serif font-normal text-[clamp(32px,3.6vw,46px)] leading-[1.12] tracking-[-0.03em] text-[#172B44] mb-3">
              Check complaint status
            </h1>
            <p className="text-[16px] md:text-[17px] leading-[1.5] text-[#36495D] max-w-[470px] mb-5">
              Enter your tracking ID to view your complaint status and any response from the investigating officer.
            </p>

            <form onSubmit={handleSearch} className="max-w-[500px]">
              <label htmlFor="trackingId" className="block font-semibold text-sm text-[#172B44] mb-1.5">
                Tracking ID
              </label>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <input
                  ref={inputRef}
                  id="trackingId"
                  type="text"
                  value={complaintId}
                  onChange={(e) => setComplaintId(e.target.value)}
                  placeholder="Enter your tracking ID"
                  required
                  className="cpg-input flex-1 min-w-0 font-mono text-sm mt-0"
                />
                <button type="submit" disabled={loading} className="cpg-btn whitespace-nowrap">
                  {loading ? "Searching..." : "Search"}
                </button>
              </div>

              {error && (
                <p role="alert" className="mt-3 text-sm font-medium text-[#9A312B] bg-[#FCE9E6] border border-[#9A312B]/20 px-3 py-2.5 rounded">
                  {error}
                </p>
              )}
            </form>
          </div>

          {/* Right half: Civic building & stamped acknowledgement illustration */}
          <div className="w-full max-w-[360px] md:max-w-none mx-auto mt-2 md:mt-0">
            <svg
              className="w-full h-auto block"
              viewBox="0 0 570 330"
              aria-hidden="true"
            >
              <defs>
                <pattern
                  id="track-windows"
                  width="20"
                  height="32"
                  patternUnits="userSpaceOnUse"
                  y="196"
                >
                  <path d="M4 26V9a5 5 0 0 1 10 0v17" fill="#7293a8" />
                  <path d="M6 26V10a3.2 3.2 0 0 1 6.4 0v16" fill="#365979" />
                  <path d="M9.2 8v18M6 14h6.4" stroke="#b6c8cc" />
                </pattern>
                <g id="track-tree">
                  <path
                    d="M0 0C-26 2-32-16-21-26C-25-44-7-52 2-45C15-56 30-39 25-26C40-11 25 4 0 0"
                    fill="#7aafa5"
                  />
                  <path
                    d="M1-39V16M-14-26L1-12L17-28M1-5L18-16"
                    stroke="#275b5f"
                    fill="none"
                    strokeWidth="2"
                  />
                </g>
              </defs>

              {/* Sun and sky clouds */}
              <circle cx="290" cy="142" r="96" fill="#f5c483" />
              <path
                d="M24 168H154M340 94H520M52 126H168"
                stroke="#ffffff"
                strokeWidth="3"
              />
              <path
                d="M96 82q8-4 15 4 4-10 14-10M418 58q8-2 13 5 5-8 15-7"
                stroke="#48697c"
                strokeWidth="2"
                fill="none"
              />

              {/* Civic building (left-center of illustration) */}
              <path fill="#bdcfd4" d="M58 196H342V276H58z" />
              <path fill="#faf7ed" d="M58 206H342V244H58z" />
              <path fill="url(#track-windows)" d="M64 208H336V240H64z" />
              <path
                d="M54 203H346M54 245H346M58 273H342"
                stroke="#446681"
                strokeWidth="4"
              />
              {/* Dome & flagpole */}
              <path d="M200 100V30" stroke="#274c67" strokeWidth="2" />
              <path d="M201 31q12-6 30 1v18q-14-6-30-1" fill="#ffffff" />
              <path d="M201 31q12-6 30 1v6q-14-6-30-1" fill="#dd823c" />
              <path d="M201 43q12-6 30 1v6q-14-6-30-1" fill="#21806c" />
              <circle cx="216" cy="38" r="2.1" fill="#25486d" />

              <path
                d="M150 150v-14q4-36 50-46 46 10 50 46v14"
                fill="#88a9b8"
                stroke="#345774"
                strokeWidth="2"
              />
              <path
                d="M200 91q-35 23-28 58m28-58q-14 23-9 58m9-58q14 23 9 58m-9-58q35 23 28 58"
                stroke="#dbe5de"
                strokeWidth="2"
                fill="none"
              />
              <path
                d="M191 91v-7h18v7M148 143h104v38H148z"
                fill="#fff8ec"
                stroke="#345774"
                strokeWidth="2"
              />
              <path
                d="M135 178H265V276H135Z"
                fill="#fff9ed"
                stroke="#345774"
                strokeWidth="2"
              />
              <path d="M142 195h116v68H142z" fill="#335574" />
              <path
                d="M144 228h117"
                stroke="#f9f6e9"
                strokeDasharray="8 10"
                strokeWidth="66"
              />
              <path
                d="M128 180h144m-139 12h134m-130 70h126"
                stroke="#446581"
                strokeWidth="4.5"
              />
              <path d="M158 277h84l14 19H144z" fill="#fff9ed" />
              <path
                d="M154 281h92m-96 6h100m-104 6h108"
                stroke="#58738c"
                strokeWidth="2"
              />

              {/* Trees & ground */}
              <use href="#track-tree" transform="translate(52 260) scale(1.1)" />
              <use href="#track-tree" transform="translate(106 265) scale(0.9)" />
              <path
                d="M14 284Q60 268 148 280L170 296H14"
                fill="#4d897e"
              />
              <path d="M10 296H556" stroke="#345774" strokeWidth="2" />

              {/* Stamped acknowledgement document card on foreground right */}
              <g transform="translate(302 74)">
                {/* Card shadow */}
                <rect x="6" y="8" width="222" height="226" rx="8" fill="#C9D8E2" />
                {/* Card body */}
                <rect
                  x="0"
                  y="0"
                  width="222"
                  height="226"
                  rx="8"
                  fill="#ffffff"
                  stroke="#345774"
                  strokeWidth="2"
                />
                {/* Document header strip */}
                <path
                  d="M0 8a8 8 0 0 1 8-8h206a8 8 0 0 1 8 8v34H0z"
                  fill="#17365D"
                />
                <rect x="18" y="13" width="16" height="16" rx="3" fill="#ffffff" />
                <rect x="18" y="26" width="16" height="3" fill="#C77818" />
                <rect x="44" y="16" width="112" height="6" rx="3" fill="#E3EDF5" />
                <rect x="44" y="26" width="70" height="4" rx="2" fill="#9EB9D4" />

                {/* Reference pill box */}
                <rect
                  x="18"
                  y="56"
                  width="186"
                  height="38"
                  rx="4"
                  fill="#EDF5F9"
                  stroke="#B6CBDC"
                  strokeWidth="1.5"
                />
                <rect x="28" y="65" width="64" height="5" rx="2.5" fill="#526477" />
                <rect x="28" y="76" width="128" height="8" rx="3" fill="#144B84" />

                {/* Summary lines */}
                <rect x="18" y="110" width="186" height="7" rx="3.5" fill="#DCE3EB" />
                <rect x="18" y="125" width="154" height="7" rx="3.5" fill="#DCE3EB" />
                <rect x="18" y="140" width="120" height="7" rx="3.5" fill="#DCE3EB" />

                {/* Status line */}
                <rect x="18" y="168" width="76" height="22" rx="4" fill="#E3F3ED" />
                <path
                  d="M28 179l4 4 8-8"
                  stroke="#166048"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
                <rect x="46" y="176" width="38" height="6" rx="3" fill="#166048" />

                {/* Circular official stamp on bottom-right of acknowledgement */}
                <g transform="translate(158 176) rotate(-12)">
                  <circle
                    cx="0"
                    cy="0"
                    r="34"
                    fill="#FFF9ED"
                    fillOpacity="0.92"
                    stroke="#226966"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="27"
                    fill="none"
                    stroke="#226966"
                    strokeWidth="1.2"
                    strokeDasharray="3 2.5"
                  />
                  <rect
                    x="-28"
                    y="-9"
                    width="56"
                    height="18"
                    rx="3"
                    fill="#E3F3ED"
                    stroke="#226966"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M-16 0l4 4 8-8"
                    stroke="#166048"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                  <rect x="0" y="-2.5" width="18" height="5" rx="2" fill="#226966" />
                </g>
              </g>
            </svg>
          </div>
        </div>
      </section>

      {/* Complaint status result (shown below the banner when searched) */}
      {data && (
        <section className="flex-1 bg-white py-9 md:py-11">
          <div className="cpg-wrap max-w-[760px]">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="text-[25px] font-semibold text-[#172B44] mb-1">
                  Complaint status
                </h2>
                <p className="text-[#526477] text-sm font-mono break-all m-0">
                  {data.complaint_id} · {data.date_of_incident}
                </p>
              </div>
              <Badge variant={statusVariant(data.status)} label={data.status} />
            </div>

            <div className="border-t border-[#DCE3EB] py-5">
              <h3 className="text-[19px] font-semibold text-[#172B44] mb-3">
                Progress
              </h3>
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
            </div>

            <div className="border-t border-[#DCE3EB] py-5">
              <h3 className="text-[19px] font-semibold text-[#172B44] mb-3">
                Officer response
              </h3>
              {data.reply_text ? (
                <div className="bg-[#F4F8FC] border border-[#DCE3EB] rounded p-4 text-[15px] text-[#263749] whitespace-pre-wrap">
                  {data.reply_text}
                </div>
              ) : (
                <p className="text-[#526477] text-[15px] m-0">
                  No response yet. Your complaint is currently under review by an investigating officer.
                </p>
              )}
            </div>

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
        </section>
      )}
    </div>
  );
}
