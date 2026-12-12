import React, { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import { api } from "../../services/api";

interface ReplyModalProps {
  complaintId: string | null;
  previousReply?: string | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ReplyModal({
  complaintId,
  previousReply,
  onClose,
  onSuccess,
}: ReplyModalProps) {
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (complaintId) {
      setSent(false);
      loadDraft(complaintId);
    }
  }, [complaintId]);

  const loadDraft = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getReplyDraft(id);
      setDraft(res.draft || "");
    } catch (err: any) {
      setError(err.message || "Failed to load reply draft. You can still type a reply below.");
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintId || !draft.trim()) return;

    setSending(true);
    setError(null);
    try {
      await api.sendReply(complaintId, draft);
      setSent(true);
      onSuccess();
      setTimeout(() => {
        onClose();
      }, 900);
    } catch (err: any) {
      // Retain draft on failure
      setError(err.message || "Failed to send reply. Please try again.");
    } finally {
      setSending(false);
    }
  };

  if (!complaintId) return null;

  return (
    <div
      className="gov-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reply-dialog-title"
      onClick={onClose}
    >
      <div className="gov-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3 mb-2">
          <div>
            <h2 id="reply-dialog-title" className="text-[19px] font-semibold text-[#172B44] m-0">
              Reply to citizen
            </h2>
            <p className="text-sm text-[#526477] font-mono m-0 mt-1 break-all">
              {complaintId}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 text-[#526477] hover:text-[#172B44] rounded hover:bg-[#F3F7FC]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="text-xs text-[#526477] mb-4">
          Previous reply · {previousReply ? previousReply : "None"}
        </div>

        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-sm text-[#526477]">
            <Loader2 size={24} className="text-[#205493] animate-spin" />
            <span>Drafting reply...</span>
          </div>
        ) : (
          <form onSubmit={handleSend} className="space-y-4">
            <label className="block font-semibold text-sm text-[#172B44]">
              Your reply
              <textarea
                required
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Type your response to the citizen..."
                className="cpg-input mt-1.5 min-h-[160px] resize-y"
              />
            </label>

            {error && (
              <p role="alert" className="text-sm font-medium text-[#9A312B] bg-[#FCE9E6] px-3 py-2 rounded m-0">
                {error}
              </p>
            )}

            {sent && (
              <p role="status" className="text-sm font-semibold text-[#166048] bg-[#E3F3ED] px-3 py-2 rounded m-0">
                Sent — reply delivered to citizen record.
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                disabled={sending}
                className="cpg-outline min-h-[42px] py-1.5 px-4 text-[15px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sending || sent || !draft.trim()}
                className="cpg-btn min-h-[42px] py-1.5 px-5 text-[15px]"
              >
                {sending ? "Sending..." : sent ? "Sent" : "Send"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
