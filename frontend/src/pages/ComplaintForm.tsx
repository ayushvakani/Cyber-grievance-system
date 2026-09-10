import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Upload, Shield, AlertTriangle, CheckCircle } from "lucide-react";

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

export default function ComplaintForm() {
  const [loading, setLoading] = useState(false);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileName(e.target.files[0].name);
    } else {
      setFileName(null);
    }
  };

  // Input class for consistency
  const inputClass = "w-full bg-void border border-border-inactive rounded px-3 py-2.5 text-text-high placeholder-text-ghost outline-none focus:border-primary focus:shadow-glow-cyan transition-all text-sm";

  if (successId) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-6">
        <div className="bg-surface-1 border border-border-inactive rounded p-8 text-center">
          <div className="mx-auto w-16 h-16 bg-threat-resolved/10 text-threat-resolved rounded-full flex items-center justify-center mb-6 border border-threat-resolved/30">
            <CheckCircle size={32} />
          </div>
          <h2 className="text-2xl font-bold text-text-high mb-2">Complaint Submitted Successfully</h2>
          <p className="text-text-muted mb-6">
            Your grievance has been securely recorded and is currently being processed by our AI systems.
          </p>
          <div className="bg-void border border-border-inactive rounded p-4 mb-8">
            <p className="text-sm text-text-ghost mb-1 label-tactical">Your Tracking ID</p>
            <p className="text-xl font-mono font-bold text-primary">{successId}</p>
          </div>
          <div className="flex justify-center gap-4">
            <Link to="/" className="px-6 py-2 border border-border-structural rounded text-text-muted font-semibold hover:bg-surface-2 hover:text-text-high transition-colors">
              Return Home
            </Link>
            <button
              onClick={() => setSuccessId(null)}
              className="px-6 py-2 bg-primary hover:shadow-glow-cyan text-void rounded font-semibold transition-all"
            >
              File Another Complaint
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-6">
      <Link to="/" className="inline-flex items-center gap-2 text-primary hover:text-primary-light font-medium mb-6 transition-colors">
        <ArrowLeft size={16} /> Back to Home
      </Link>

      <div className="bg-surface-1 border border-border-inactive rounded overflow-hidden">
        <div className="border-b border-border-inactive px-8 py-6">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="text-threat-critical" size={24} />
            <h1 className="text-2xl font-bold text-primary-light">File a Cyber Grievance</h1>
          </div>
          <p className="text-text-muted text-sm">
            Provide as much detail as possible. If you have screenshots of fraudulent messages, UPI transfers, or fake emails, please upload them. Our OCR system will automatically extract text from the images.
          </p>
        </div>

        <form ref={formRef} onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && (
            <div className="bg-threat-critical/10 border border-threat-critical/30 text-threat-critical px-4 py-3 rounded flex items-start gap-2">
              <AlertTriangle size={18} className="mt-0.5 shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-text-high mb-1.5">Full Name *</label>
              <input
                name="citizen_name"
                required
                placeholder="Enter your full name"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-text-high mb-1.5">Phone Number *</label>
              <input
                name="phone"
                required
                placeholder="+91-XXXXXXXXXX"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-text-high mb-1.5">City / Location *</label>
              <input
                name="location"
                required
                placeholder="e.g. Mumbai, Maharashtra"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-text-high mb-1.5">Date of Incident *</label>
              <input
                name="date_of_incident"
                type="date"
                required
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-text-high mb-1.5">Complaint Description</label>
            <textarea
              name="complaint_text"
              placeholder="Describe the incident in detail..."
              className={`${inputClass} min-h-[120px] resize-y`}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-text-high mb-1.5">Evidence (Screenshot / Image)</label>
            <div
              className="border-2 border-dashed border-border-structural rounded bg-void p-6 flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={24} className="text-text-ghost mb-2" />
              <p className="text-sm text-text-muted font-medium">
                {fileName ? fileName : "Click to upload an image"}
              </p>
              <p className="text-xs text-text-ghost mt-1">Supports JPG, PNG, WEBP</p>
              <input
                type="file"
                name="complaint_image"
                ref={fileInputRef}
                className="hidden"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={handleFileChange}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-border-inactive flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="bg-primary hover:shadow-glow-cyan text-void font-semibold px-8 py-2.5 rounded transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <span className="animate-spin h-4 w-4 border-2 border-void border-t-transparent rounded-full" />
                  Submitting...
                </>
              ) : (
                "Submit Complaint"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
