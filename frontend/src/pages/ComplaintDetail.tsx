import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Download, X, ScanSearch, Wand2, Loader2 } from "lucide-react";
import jsPDF from "jspdf";
import Badge, { severityVariant, statusVariant } from "../components/ui/Badge";
import InsightsPanel from "../components/ui/InsightsPanel";
import ReplyModal from "../components/ui/ReplyModal";
import OsintPanel, { OsintEntity } from "../components/OsintPanel";
import { api } from "../services/api";

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

interface ComplaintDetailData {
  complaint_id: string;
  citizen_name: string;
  phone: string;
  location: string;
  date_of_incident: string;
  complaint_text: string;
  raw_text: string;
  crime_type: string;
  severity: string;
  severity_reason: string;
  confidence: number;
  summary: string;
  recommended_sections: string;
  reply_text: string | null;
  status: string;
  created_at: string;
  osint_entities?: OsintEntity[];
}

export default function ComplaintDetail() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<ComplaintDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showInsights, setShowInsights] = useState(false);
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showReportModal, setShowReportModal] = useState(false);
  const [officerNotes, setOfficerNotes] = useState("");
  const [generatingReport, setGeneratingReport] = useState(false);
  const [generatingDecision, setGeneratingDecision] = useState(false);

  const generateDecision = async () => {
    if (!data) return;
    setGeneratingDecision(true);
    try {
      const res = await api.getDecisionDraft(data.complaint_id);
      setOfficerNotes(res.draft);
    } catch (err) {
      console.error("Failed to generate decision draft:", err);
    } finally {
      setGeneratingDecision(false);
    }
  };

  const fetchDetail = () => {
    if (!id) return;
    setLoading(true);
    fetch(`${BASE_URL}/api/complaint/${id}/detail`)
      .then((r) => {
        if (!r.ok) throw new Error("Not found");
        return r.json();
      })
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-[13fr_7fr] gap-[18px]">
        <div className="space-y-4">
          <div className="h-48 bg-white border border-[#DCE3EB] rounded-md animate-pulse" />
          <div className="h-36 bg-white border border-[#DCE3EB] rounded-md animate-pulse" />
        </div>
        <div className="h-56 bg-white border border-[#DCE3EB] rounded-md animate-pulse" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div role="alert" className="text-sm font-medium text-[#9A312B] bg-[#FCE9E6] border border-[#9A312B]/25 px-4 py-3 rounded">
        Complaint not found or backend offline.
      </div>
    );
  }

  const generatePDF = async () => {
    setGeneratingReport(true);
    try {
      const insightsData = await fetch(`${BASE_URL}/api/complaint/${data.complaint_id}/insights`).then((r) => r.json());

      const doc = new jsPDF();
      let y = 20;

      doc.setFontSize(18);
      doc.setTextColor(183, 32, 46);
      doc.text("Cyber Grievance Investigation Report", 14, y);
      y += 10;

      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Complaint ID: ${data.complaint_id}`, 14, y);
      doc.text(`Generated on: ${new Date().toLocaleString()}`, 120, y);
      y += 15;

      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text("Abstract / Summary", 14, y);
      y += 8;
      doc.setFontSize(11);
      doc.setTextColor(60, 60, 60);
      const cleanSummary = (data.summary || data.complaint_text || "")
        .replace(/\s+/g, " ")
        .replace(/\*\*/g, "")
        .trim();
      const summaryLines = doc.splitTextToSize(cleanSummary, 180);
      doc.text(summaryLines, 14, y);
      y += summaryLines.length * 5 + 10;

      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text("AI Classification", 14, y);
      y += 8;
      doc.setFontSize(11);
      doc.setTextColor(60, 60, 60);
      doc.text(`Crime Type: ${data.crime_type}`, 14, y);
      doc.text(`Severity: ${data.severity}`, 100, y);
      y += 6;
      doc.text(
        `Confidence: ${data.confidence ? Math.round(data.confidence * 100) + "%" : "N/A"}`,
        14,
        y
      );
      doc.text(`Status: ${data.status}`, 100, y);
      y += 15;

      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text("AI Suggestions & Recommended Actions", 14, y);
      y += 8;
      doc.setFontSize(11);
      doc.setTextColor(60, 60, 60);

      let validActions: string[] = [];
      if (insightsData.insights?.suggested_actions?.length > 0) {
        validActions = insightsData.insights.suggested_actions
          .map((a: string) =>
            a.replace(/\*\*/g, "").replace(/\*/g, "").replace(/^\s*-\s*/, "").trim()
          )
          .filter((a: string) => a.length > 1 && a !== "-" && a !== "•");
      }

      if (validActions.length > 0) {
        validActions.forEach((action: string) => {
          const actionLines = doc.splitTextToSize(`• ${action}`, 180);
          doc.text(actionLines, 14, y);
          y += actionLines.length * 5 + 2;
        });
      } else {
        doc.text("No specific AI actions suggested.", 14, y);
        y += 6;
      }
      y += 10;

      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text("Officer Final Decision & Notes", 14, y);
      y += 8;
      doc.setFontSize(11);
      doc.setTextColor(60, 60, 60);

      const notesLines = doc.splitTextToSize(
        officerNotes || "No additional notes provided by the officer.",
        180
      );
      doc.text(notesLines, 14, y);

      doc.save(`${data.complaint_id}_Report.pdf`);
      setShowReportModal(false);
      setOfficerNotes("");
    } catch (err) {
      console.error(err);
      alert("Failed to generate PDF. Make sure the backend is reachable.");
    } finally {
      setGeneratingReport(false);
    }
  };

  let sections: string[] = [];
  try {
    sections = JSON.parse(data.recommended_sections ?? "[]");
  } catch {}

  return (
    <div className="space-y-4">
      <Link to="/admin/complaints" className="inline-block text-sm text-[#205493] hover:underline">
        ← All complaints
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[29px] font-semibold text-[#172B44] m-0">
            Complaint record
          </h1>
          <small className="text-sm text-[#526477] font-mono break-all">
            {data.complaint_id}
          </small>
        </div>
        <div className="flex items-center gap-2">
          {data.severity && (
            <Badge label={data.severity} variant={severityVariant(data.severity)} />
          )}
          {data.status && (
            <Badge label={data.status} variant={statusVariant(data.status)} />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[13fr_7fr] gap-[18px] items-start">
        {/* Left column */}
        <div className="space-y-4 min-w-0">
          <div className="cpg-box">
            <h2 className="cpg-box-header">Citizen information</h2>
            <p className="font-semibold text-[#172B44] text-[16px] m-0">
              {data.citizen_name}
            </p>
            <p className="text-sm text-[#526477] mt-1 mb-2">
              {data.location} · {data.phone}
            </p>
            <p className="text-sm text-[#263749] m-0">
              Incident date · {data.date_of_incident || "—"}
              {data.created_at && (
                <span className="text-[#526477]">
                  {" "}
                  · Submitted {new Date(data.created_at).toLocaleDateString("en-IN")}
                </span>
              )}
            </p>

            <div className="border-t border-[#DCE3EB] mt-5 pt-4">
              <h3 className="text-[17px] font-semibold text-[#172B44] mb-2">
                Complaint description
              </h3>
              <p className="text-[15px] text-[#263749] leading-relaxed whitespace-pre-wrap m-0">
                {data.complaint_text || data.raw_text || "No description supplied."}
              </p>
            </div>
          </div>

          {data.osint_entities && data.osint_entities.length > 0 && (
            <OsintPanel entities={data.osint_entities} />
          )}

          <div className="cpg-box">
            <h2 className="cpg-box-header">Officer response</h2>
            {data.reply_text ? (
              <p className="text-[15px] text-[#263749] whitespace-pre-wrap mb-4">
                {data.reply_text}
              </p>
            ) : (
              <p className="text-sm text-[#526477] mb-4">No reply sent.</p>
            )}
            <button
              type="button"
              onClick={() => setShowReplyModal(true)}
              className="cpg-btn"
            >
              Reply to citizen
            </button>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4 min-w-0">
          <section className="cpg-box space-y-3">
            <h2 className="cpg-box-header">Initial assessment</h2>
            <p className="text-[15px] text-[#263749] m-0">
              {data.crime_type || "Unclassified"} · {data.severity || "Unrated"} severity
              {data.confidence ? ` · ${Math.round(data.confidence * 100)}% confidence` : ""}
            </p>

            {data.severity_reason && (
              <div className="bg-[#FFF1D6] text-[#88520E] px-3 py-2.5 rounded text-sm">
                <strong className="block text-xs uppercase tracking-wide mb-0.5">
                  Severity reason
                </strong>
                {data.severity_reason}
              </div>
            )}

            {data.summary && (
              <div className="bg-[#F8FAFC] border border-[#DCE3EB] rounded p-3 text-sm text-[#263749]">
                <strong className="block text-xs text-[#526477] mb-1">Summary</strong>
                {data.summary}
              </div>
            )}

            {sections.length > 0 && (
              <div>
                <strong className="block text-xs text-[#526477] mb-1.5">
                  Recommended legal sections
                </strong>
                <div className="flex flex-wrap gap-1.5">
                  {sections.map((s) => (
                    <span
                      key={s}
                      className="text-xs font-medium bg-[#E9EFF6] text-[#234E79] px-2 py-1 rounded-[4px]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowInsights(true)}
              className="cpg-outline w-full"
            >
              <ScanSearch size={17} aria-hidden="true" />
              <span>Investigation insights</span>
            </button>
          </section>

          <button
            type="button"
            onClick={() => setShowReportModal(true)}
            className="cpg-outline w-full"
          >
            <Download size={17} aria-hidden="true" />
            <span>Export investigation report</span>
          </button>
        </div>
      </div>

      <InsightsPanel
        complaintId={showInsights ? data.complaint_id : null}
        onClose={() => setShowInsights(false)}
      />

      {showReplyModal && (
        <ReplyModal
          complaintId={data.complaint_id}
          previousReply={data.reply_text}
          onClose={() => setShowReplyModal(false)}
          onSuccess={fetchDetail}
        />
      )}

      {showReportModal && (
        <div
          className="gov-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-dialog-title"
          onClick={() => setShowReportModal(false)}
        >
          <div className="gov-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <h2 id="report-dialog-title" className="text-[19px] font-semibold text-[#172B44] m-0">
                Export investigation report
              </h2>
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                aria-label="Close"
                className="p-1 text-[#526477] hover:text-[#172B44] rounded hover:bg-[#F3F7FC]"
              >
                <X size={20} />
              </button>
            </div>

            <p className="text-sm text-[#526477] mb-4">
              Generate a PDF report with the complaint abstract, AI classification, and recommended actions.
            </p>

            <div className="space-y-2 mb-5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="officer-notes" className="text-sm font-semibold text-[#172B44]">
                  Officer final decision / notes
                </label>
                <button
                  type="button"
                  onClick={generateDecision}
                  disabled={generatingDecision}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#205493] hover:underline disabled:opacity-50"
                >
                  {generatingDecision ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Wand2 size={13} />
                  )}
                  <span>{generatingDecision ? "Generating..." : "Generate draft"}</span>
                </button>
              </div>
              <textarea
                id="officer-notes"
                value={officerNotes}
                onChange={(e) => setOfficerNotes(e.target.value)}
                placeholder="Enter final decision, actions taken, or remarks..."
                className="cpg-input min-h-[120px] resize-y"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                disabled={generatingReport}
                className="cpg-outline min-h-[42px] py-1.5 px-4 text-[15px]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={generatePDF}
                disabled={generatingReport}
                className="cpg-btn min-h-[42px] py-1.5 px-5 text-[15px]"
              >
                <Download size={16} aria-hidden="true" />
                <span>{generatingReport ? "Generating..." : "Download PDF"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
