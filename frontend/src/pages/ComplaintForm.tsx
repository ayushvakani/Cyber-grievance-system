import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Upload, Copy, Check } from "lucide-react";

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

export default function ComplaintForm() {
  const [loading, setLoading] = useState(false);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const todayStr = new Date().toLocaleDateString("sv-SE");

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formRef.current) return;

    setLoading(true);
    setError(null);
    setSuccessId(null);

    try {
      const formData = new FormData(formRef.current);

      const res = await fetch(`${BASE_URL}/api/complaint/submit`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to submit complaint");
      }

      setSuccessId(data.complaint_id);
      formRef.current.reset();
      setFileName(null);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while submitting.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = e.target.files?.[0];
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }

    if (!file) {
      setFileName(null);
      return;
    }

    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setFileError("Unsupported file format. Please upload a JPG, PNG, or WebP image.");
      e.target.value = "";
      setFileName(null);
      return;
    }

    setFileName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleCopyId = async () => {
    if (!successId) return;
    try {
      await navigator.clipboard.writeText(successId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback prompt if clipboard API is unavailable
      window.prompt("Copy your tracking ID:", successId);
    }
  };

  if (successId) {
    return (
      <div className="w-[min(786px,90%)] mx-auto my-8 md:my-9 min-h-[60vh]">
        <Link to="/" className="inline-block mb-6 text-sm text-[#205493] hover:underline">
          ← Back to home
        </Link>

        <h1 className="text-[29px] font-semibold text-[#172B44] mb-3">
          Complaint recorded
        </h1>
        <p className="text-[#526477] mb-5">
          Keep this reference number to check the status of your complaint and read updates from the investigating officer.
        </p>

        <div className="cpg-notice rounded-md mb-6">
          <small className="block text-[13px] text-[#526477] mb-1">
            Complaint reference
          </small>
          <h2 className="text-[24px] font-mono font-semibold text-[#172B44] mb-3 break-all">
            {successId}
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <span className="cpg-pill cpg-pill-pending">Received</span>
            <button
              type="button"
              onClick={handleCopyId}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#205493] hover:underline"
            >
              {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
              <span>{copied ? "Reference copied" : "Copy reference"}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to={`/status?id=${encodeURIComponent(successId)}`} className="cpg-btn no-underline">
            <span>Track complaint</span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setSuccessId(null)}
            className="cpg-outline"
          >
            File another complaint
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-[min(786px,90%)] mx-auto my-8 md:my-9 min-h-[60vh]">
      <Link to="/" className="inline-block mb-6 text-sm text-[#205493] hover:underline">
        ← Back to home
      </Link>

      <h1 className="text-[29px] font-semibold text-[#172B44] mb-2">
        File a cybercrime complaint
      </h1>
      <p className="text-[#526477] mb-5">
        Fields marked * are required. If you attach screenshots of fraudulent messages, UPI transfers, or emails, text will be extracted automatically.
      </p>

      <form ref={formRef} onSubmit={handleSubmit} className="space-y-2">
        {/* 1. Personal details */}
        <section className="border-t border-[#DCE3EB] py-[22px] mt-4">
          <h2 className="text-[21px] font-semibold text-[#172B44] mb-4">
            1. Personal details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-[18px]">
            <label className="block font-semibold text-sm text-[#172B44] mb-3">
              Full name *
              <input
                name="citizen_name"
                type="text"
                required
                placeholder="Enter your full name"
                className="cpg-input mt-1.5"
              />
            </label>
            <label className="block font-semibold text-sm text-[#172B44] mb-3">
              Phone number *
              <input
                name="phone"
                type="tel"
                required
                placeholder="+91-XXXXXXXXXX"
                className="cpg-input mt-1.5"
              />
            </label>
          </div>
          <label className="block font-semibold text-sm text-[#172B44] mb-1">
            City or location *
            <input
              name="location"
              type="text"
              required
              placeholder="e.g. Mumbai, Maharashtra"
              className="cpg-input mt-1.5"
            />
          </label>
        </section>

        {/* 2. Incident details */}
        <section className="border-t border-[#DCE3EB] py-[22px]">
          <h2 className="text-[21px] font-semibold text-[#172B44] mb-4">
            2. Incident details
          </h2>
          <label className="block font-semibold text-sm text-[#172B44] mb-4 max-w-xs">
            Date of incident *
            <input
              name="date_of_incident"
              type="date"
              required
              max={todayStr}
              className="cpg-input mt-1.5"
            />
          </label>
          <label className="block font-semibold text-sm text-[#172B44] mb-1">
            Complaint description
            <textarea
              name="complaint_text"
              placeholder="Describe what happened. Include any relevant transaction references, UPI IDs, URLs, or phone numbers."
              className="cpg-input mt-1.5 min-h-[124px] resize-y"
            />
          </label>
        </section>

        {/* 3. Supporting evidence */}
        <section className="border-t border-[#DCE3EB] py-[22px]">
          <h2 className="text-[21px] font-semibold text-[#172B44] mb-4">
            3. Supporting evidence
          </h2>
          <label className="block font-semibold text-sm text-[#172B44] mb-2">
            <span className="inline-flex items-center gap-2">
              <Upload size={17} aria-hidden="true" className="text-[#205493]" />
              <span>Attach a screenshot or image</span>
            </span>
            <input
              type="file"
              name="complaint_image"
              ref={fileInputRef}
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="cpg-input mt-1.5 file:mr-3 file:py-1 file:px-3 file:rounded file:border file:border-[#97AFC4] file:bg-[#F3F7FC] file:text-[#205493] file:font-semibold file:text-sm"
            />
          </label>
          <small className="block text-[13px] text-[#526477]">
            Supports JPG, PNG, or WebP. Text in uploaded images is extracted via OCR.
          </small>

          {fileError && (
            <p role="alert" className="mt-2 text-sm font-medium text-[#9A312B] bg-[#FCE9E6] px-3 py-2 rounded">
              {fileError}
            </p>
          )}

          {previewUrl && (
            <div className="mt-3 p-3 border border-[#DCE3EB] rounded bg-[#F8FAFC]">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-sm font-medium text-[#263749] truncate">
                  {fileName}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (fileInputRef.current) fileInputRef.current.value = "";
                    setFileName(null);
                    URL.revokeObjectURL(previewUrl);
                    setPreviewUrl(null);
                  }}
                  className="text-xs font-semibold text-[#9A312B] hover:underline"
                >
                  Remove
                </button>
              </div>
              <img
                src={previewUrl}
                alt="Attached evidence preview"
                className="max-h-60 rounded border border-[#DCE3EB] object-contain bg-white"
              />
            </div>
          )}
        </section>

        {/* Submission action & inline error */}
        <div className="pt-2 space-y-3">
          {error && (
            <div
              role="alert"
              className="text-sm font-medium text-[#9A312B] bg-[#FCE9E6] border border-[#9A312B]/25 px-4 py-3 rounded"
            >
              {error}
            </div>
          )}
          <button type="submit" disabled={loading} className="cpg-btn">
            <span>{loading ? "Submitting..." : "Submit complaint"}</span>
            {!loading && <ArrowRight size={18} aria-hidden="true" />}
          </button>
        </div>
      </form>
    </div>
  );
}
