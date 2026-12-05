"use client";
/**
 * components/review/feedback-panel.tsx
 * ─────────────────────────────────────────────────────────────
 * The Command Center — right sidebar of the Review Studio.
 * Shows deliverable metadata, status badge, revision history,
 * and the Approve / Request Revision actions.
 * ─────────────────────────────────────────────────────────────
 */

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Calendar, CheckCircle2 } from "lucide-react";

export type DeliverableStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "SUBMITTED"
  | "REVISION_REQUESTED"
  | "APPROVED";

export interface Revision {
  id: string;
  feedbackText: string;
  isResolved: boolean;
  createdAt: string;
  author_name?: string;
}

export interface DeliverableInfo {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  status: DeliverableStatus;
  revisions: Revision[];
}

interface FeedbackPanelProps {
  deliverable: DeliverableInfo;
  isStartup: boolean;         // only startup can approve/reject
  onApprove: () => Promise<void>;
  onRevision: (text: string) => Promise<void>;
}

// Status badge styles
const STATUS_CONFIG: Record<DeliverableStatus, { label: string; color: string; bg: string }> = {
  PENDING:            { label: "Pending",            color: "text-white/40",   bg: "bg-white/5 border-white/10" },
  IN_PROGRESS:        { label: "In Progress",         color: "text-amber-400",  bg: "bg-amber-500/10 border-amber-500/30" },
  SUBMITTED:          { label: "Awaiting Review",     color: "text-violet-400", bg: "bg-violet-500/10 border-violet-400/30" },
  REVISION_REQUESTED: { label: "Revision Requested",  color: "text-rose-400",   bg: "bg-rose-500/10 border-rose-500/30" },
  APPROVED:           { label: "Approved ✓",          color: "text-emerald-400",bg: "bg-emerald-500/10 border-emerald-500/30" },
};

function StatusBadge({ status }: { status: DeliverableStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium border ${cfg.color} ${cfg.bg}`}>
      {cfg.label}
    </span>
  );
}

// Confirmation modal
function ConfirmModal({
  onConfirm,
  onCancel,
  loading,
}: {
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: "spring", stiffness: 280, damping: 24 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-3xl border border-emerald-500/20 bg-neutral-950/90 backdrop-blur-3xl p-7"
      >
        {/* Icon */}
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto mb-4">
          <CheckCircle2 size={26} />
        </div>
        <h3 className="text-white font-bold text-center text-lg mb-2">Approve Deliverable?</h3>
        <p className="text-white/45 text-sm text-center leading-relaxed mb-6">
          This will finalize the milestone and notify the Creator that their work has been signed off.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 rounded-2xl border border-white/10 text-white/50 hover:text-white hover:bg-white/5 text-sm font-medium transition-all"
          >
            Cancel
          </button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-all shadow-[0_0_24px_rgba(16,185,129,0.35)] disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Approving…
              </span>
            ) : "Confirm Approval"}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// Main Component
export function FeedbackPanel({ deliverable, isStartup, onApprove, onRevision }: FeedbackPanelProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [showRevision, setShowRevision] = useState(false);
  const [revisionText, setRevisionText] = useState("");
  const [approving, setApproving] = useState(false);
  const [revising, setRevising] = useState(false);
  const [localStatus, setLocalStatus] = useState<DeliverableStatus>(deliverable.status);
  const [localRevisions, setLocalRevisions] = useState<Revision[]>(deliverable.revisions);

  const isApproved = localStatus === "APPROVED";

  const handleConfirmApprove = async () => {
    setApproving(true);
    await onApprove();
    setLocalStatus("APPROVED");
    setShowConfirm(false);
    setApproving(false);
  };

  const handleSubmitRevision = async () => {
    if (!revisionText.trim()) return;
    setRevising(true);
    await onRevision(revisionText.trim());
    // Optimistic update
    setLocalRevisions((prev) => [
      {
        id: `temp-${Date.now()}`,
        feedbackText: revisionText.trim(),
        isResolved: false,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    setLocalStatus("REVISION_REQUESTED");
    setRevisionText("");
    setShowRevision(false);
    setRevising(false);
  };

  return (
    <>
      <AnimatePresence>
        {showConfirm && (
          <ConfirmModal
            onConfirm={handleConfirmApprove}
            onCancel={() => setShowConfirm(false)}
            loading={approving}
          />
        )}
      </AnimatePresence>

      <div className="h-full overflow-y-auto space-y-4 pr-1" style={{ scrollbarWidth: "none" }}>

        {/* Deliverable Info Card */}
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-2xl border border-white/8 bg-white/[0.03] backdrop-blur-2xl p-5"
        >
          <div className="flex items-start justify-between gap-3 mb-3">
            <h2 className="text-white font-semibold text-base leading-tight">{deliverable.title}</h2>
            <StatusBadge status={localStatus} />
          </div>

          {deliverable.description && (
            <p className="text-white/45 text-xs leading-relaxed mb-3">{deliverable.description}</p>
          )}

          {deliverable.dueDate && (
            <div className="flex items-center gap-2 text-[11px] text-white/30">
              <Calendar size={12} />
              <span>Due {new Date(deliverable.dueDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
            </div>
          )}
        </motion.div>

        {/* Action Buttons — only visible to Startup */}
        {isStartup && !isApproved && (
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-3"
          >
            {/* Approve */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowConfirm(true)}
              className="w-full py-3.5 rounded-2xl bg-emerald-700/80 hover:bg-emerald-600 border border-emerald-500/40 text-white text-sm font-semibold transition-all shadow-[0_0_28px_rgba(16,185,129,0.25)] hover:shadow-[0_0_36px_rgba(16,185,129,0.4)]"
            >
              ✓ Approve Deliverable
            </motion.button>

            {/* Request Revision */}
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowRevision((v) => !v)}
              className="w-full py-3.5 rounded-2xl border border-rose-500/40 bg-rose-500/5 hover:bg-rose-500/10 text-rose-400 text-sm font-medium transition-all"
            >
              {showRevision ? "✕ Cancel" : "↩ Request Revision"}
            </motion.button>

            {/* Revision textarea — slides in */}
            <AnimatePresence>
              {showRevision && (
                <motion.div
                  key="revision-form"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="overflow-hidden"
                >
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-4 space-y-3">
                    <p className="text-[11px] text-white/35 uppercase tracking-widest">Revision Feedback</p>
                    <textarea
                      value={revisionText}
                      onChange={(e) => setRevisionText(e.target.value)}
                      placeholder="Describe what needs to change. Be specific — good feedback creates great work."
                      rows={5}
                      className="w-full bg-white/5 border border-white/8 rounded-xl px-4 py-3 text-white/80 text-sm placeholder-white/20 outline-none focus:border-rose-500/40 focus:bg-rose-500/5 resize-none transition-all leading-relaxed"
                    />
                    <motion.button
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleSubmitRevision}
                      disabled={!revisionText.trim() || revising}
                      className="w-full py-3 rounded-xl bg-rose-700/60 hover:bg-rose-700 border border-rose-500/30 text-white text-sm font-medium transition-all disabled:opacity-40"
                    >
                      {revising ? (
                        <span className="flex items-center justify-center gap-2">
                          <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Sending…
                        </span>
                      ) : "Send Feedback ↩"}
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Approved State */}
        {isApproved && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5 text-center"
          >
            <div className="flex justify-center text-emerald-400 mb-2">
              <CheckCircle2 size={28} />
            </div>
            <p className="text-emerald-400 font-semibold text-sm">Milestone Finalized</p>
            <p className="text-white/30 text-xs mt-1">This deliverable has been approved.</p>
          </motion.div>
        )}

        {/* Revision History */}
        {localRevisions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-2xl border border-white/8 bg-white/[0.02] p-5"
          >
            <p className="text-[10px] text-white/30 uppercase tracking-[0.2em] mb-3">
              Revision History ({localRevisions.length})
            </p>
            <div className="space-y-3">
              {localRevisions.map((rev, i) => (
                <motion.div
                  key={rev.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                  className={`p-3 rounded-xl border text-xs leading-relaxed ${
                    rev.isResolved
                      ? "border-white/5 bg-white/[0.02] text-white/30"
                      : "border-rose-500/20 bg-rose-500/5 text-white/60"
                  }`}
                >
                  <p>{rev.feedbackText}</p>
                  <p className="text-white/25 mt-1.5">
                    {new Date(rev.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
                    })}
                    {rev.isResolved && " · Resolved"}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </>
  );
}
