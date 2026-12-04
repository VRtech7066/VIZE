"use client";
/**
 * components/deal-room/ReviewControls.tsx — Vize · Review Studio Action Bar
 * ─────────────────────────────────────────────────────────────────────────────
 * Client component mounted at the bottom of the Deal Room's right panel.
 * Exclusively for the Brand — renders two state-transition actions:
 *
 *   "Approve & Release Funds"  → approveDraft(connectionId)
 *   "Request Revision"         → opens feedback textarea
 *                                → requestRevision(connectionId, feedback)
 *
 * State machine (local UI):
 *   DEFAULT   — two buttons side-by-side
 *   REVISING  — textarea + Cancel + Submit Revision
 *   PENDING   — all controls disabled, text → "Processing…"
 *   DONE      — success state, controls hidden, confirmation shown
 *
 * Design system (strict — matches deal-room/[id]/page.tsx):
 *   #3F0D12  Deep Bordeaux — background
 *   #FBE4E3  Soft Blush    — text, borders at /10–/15 opacity
 *   #D72638  Crimson Silk  — approve CTA fill
 *   No rounded corners. No shadows. No glassmorphism.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useState, useTransition, useRef } from "react";
import { approveDraft, requestRevision }   from "@/app/actions/review";

// ── Props ─────────────────────────────────────────────────────────────────────
interface ReviewControlsProps {
  connectionId: string;
  /** If provided, shown as a confirmation after success */
  onComplete?:  (status: "COMPLETED" | "REVISION_REQUESTED") => void;
}

// ── Component ─────────────────────────────────────────────────────────────────
export function ReviewControls({ connectionId, onComplete }: ReviewControlsProps) {
  const [isPending,  startTransition] = useTransition();
  const [isRevising, setIsRevising]   = useState(false);
  const [feedback,   setFeedback]     = useState("");
  const [error,      setError]        = useState<string | null>(null);
  const [done,       setDone]         = useState<"COMPLETED" | "REVISION_REQUESTED" | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // ── Handlers ────────────────────────────────────────────────────────────────

  function handleRevisionToggle() {
    setIsRevising(true);
    setError(null);
    // Auto-focus textarea on next tick
    setTimeout(() => textareaRef.current?.focus(), 50);
  }

  function handleCancel() {
    setIsRevising(false);
    setFeedback("");
    setError(null);
  }

  function handleApprove() {
    setError(null);
    startTransition(async () => {
      const result = await approveDraft(connectionId);
      if (result.success) {
        setDone("COMPLETED");
        onComplete?.("COMPLETED");
      } else {
        setError(result.message);
      }
    });
  }

  function handleSubmitRevision() {
    if (!feedback.trim()) {
      setError("Please describe the changes needed before submitting.");
      textareaRef.current?.focus();
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await requestRevision(connectionId, feedback);
      if (result.success) {
        setDone("REVISION_REQUESTED");
        onComplete?.("REVISION_REQUESTED");
      } else {
        setError(result.message);
      }
    });
  }

  // ── Shared style tokens ─────────────────────────────────────────────────────
  const mono: React.CSSProperties = {
    fontFamily:    "var(--font-jakarta, ui-monospace, monospace)",
    fontSize:      "10px",
    letterSpacing: "0.20em",
    textTransform: "uppercase",
  };

  // ── DONE state ──────────────────────────────────────────────────────────────
  if (done === "COMPLETED") {
    return (
      <div style={{ padding: "1.25rem 1.5rem", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <div
          style={{
            display:        "flex",
            alignItems:     "center",
            gap:            "0.625rem",
            padding:        "0.875rem 1rem",
            backgroundColor:"rgba(215,38,56,0.08)",
            border:         "1px solid rgba(215,38,56,0.25)",
          }}
        >
          {/* Crimson approval diamond */}
          <span
            aria-hidden
            style={{ width: "7px", height: "7px", backgroundColor: "#D72638", transform: "rotate(45deg)", flexShrink: 0 }}
          />
          <p style={{ ...mono, color: "#D72638", letterSpacing: "0.18em" }}>
            Approved — Funds releasing
          </p>
        </div>
      </div>
    );
  }

  if (done === "REVISION_REQUESTED") {
    return (
      <div style={{ padding: "1.25rem 1.5rem", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <div
          style={{
            display:        "flex",
            alignItems:     "center",
            gap:            "0.625rem",
            padding:        "0.875rem 1rem",
            backgroundColor:"rgba(255,255,255,0.04)",
            border:         "1px solid rgba(255,255,255,0.10)",
          }}
        >
          <span
            aria-hidden
            style={{ width: "7px", height: "7px", backgroundColor: "#a1a1aa", transform: "rotate(45deg)", flexShrink: 0 }}
          />
          <p style={{ ...mono, color: "#a1a1aa" }}>
            Revision sent — awaiting new draft
          </p>
        </div>
      </div>
    );
  }

  // ── REVISING state — feedback textarea ─────────────────────────────────────
  if (isRevising) {
    return (
      <div
        style={{
          padding:   "1.25rem 1.5rem",
          borderTop: "1px solid rgba(255,255,255,0.08)",
          display:   "flex",
          flexDirection: "column",
          gap:       "0.75rem",
        }}
      >
        {/* Label */}
        <p style={{ ...mono, color: "#71717a", marginBottom: "0.125rem" }}>
          Revision notes
        </p>

        {/* Feedback textarea */}
        <textarea
          ref={textareaRef}
          id="review-feedback"
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          disabled={isPending}
          placeholder="Describe the specific changes needed…"
          rows={4}
          style={{
            width:           "100%",
            backgroundColor: "rgba(255,255,255,0.04)",
            border:          "1px solid rgba(255,255,255,0.12)",
            borderRadius:    0,
            color:           "#f4f4f5",
            fontFamily:      "var(--font-jakarta, ui-sans-serif)",
            fontSize:        "12px",
            lineHeight:      1.65,
            padding:         "0.75rem",
            resize:          "vertical",
            outline:         "none",
            opacity:         isPending ? 0.5 : 1,
            transition:      "border-color 150ms, opacity 150ms",
          }}
          onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.28)")}
          onBlur={(e)  => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)")}
        />

        {/* Error */}
        {error && (
          <p style={{ ...mono, color: "#D72638", letterSpacing: "0.12em", fontSize: "9px" }}>
            {error}
          </p>
        )}

        {/* Row: Cancel link + Submit button */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <button
            onClick={handleCancel}
            disabled={isPending}
            style={{
              background:  "none",
              border:      "none",
              cursor:      isPending ? "not-allowed" : "pointer",
              padding:     0,
              ...mono,
              color:       "rgba(251,228,227,0.30)",
              opacity:     isPending ? 0.4 : 1,
              transition:  "color 150ms",
            }}
            onMouseEnter={(e) => !isPending && ((e.currentTarget as HTMLElement).style.color = "rgba(251,228,227,0.65)")}
            onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = "rgba(251,228,227,0.30)")}
          >
            Cancel
          </button>

          <button
            id="submit-revision-btn"
            onClick={handleSubmitRevision}
            disabled={isPending}
            style={{
              backgroundColor: isPending ? "rgba(215,38,56,0.35)" : "rgba(215,38,56,0.12)",
              border:          "1px solid rgba(215,38,56,0.35)",
              borderRadius:    0,
              cursor:          isPending ? "not-allowed" : "pointer",
              padding:         "0.5rem 1rem",
              ...mono,
              color:           isPending ? "rgba(215,38,56,0.60)" : "#D72638",
              transition:      "background-color 150ms, color 150ms",
            }}
            onMouseEnter={(e) => {
              if (!isPending) {
                (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(215,38,56,0.22)";
              }
            }}
            onMouseLeave={(e) => {
              if (!isPending) {
                (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(215,38,56,0.12)";
              }
            }}
          >
            {isPending ? "Processing…" : "Submit Revision"}
          </button>
        </div>
      </div>
    );
  }

  // ── DEFAULT state — two action buttons ─────────────────────────────────────
  return (
    <div
      style={{
        padding:       "1.25rem 1.5rem",
        borderTop:     "1px solid rgba(255,255,255,0.08)",
        display:       "flex",
        flexDirection: "column",
        gap:           "0.625rem",
      }}
    >
      {/* Error banner (from a failed action) */}
      {error && (
        <p style={{ ...mono, color: "#D72638", letterSpacing: "0.12em", fontSize: "9px", marginBottom: "0.25rem" }}>
          {error}
        </p>
      )}

      {/* Label */}
      <p style={{ ...mono, color: "#71717a", marginBottom: "0.25rem" }}>
        Review decision
      </p>

      <div style={{ display: "flex", gap: "0.625rem" }}>

        {/* ── Ghost: Request Revision ─────────────────────────────────── */}
        <button
          id="request-revision-btn"
          onClick={handleRevisionToggle}
          disabled={isPending}
          style={{
            flex:            1,
            backgroundColor: "transparent",
            border:          "1px solid rgba(255,255,255,0.14)",
            borderRadius:    0,
            cursor:          isPending ? "not-allowed" : "pointer",
            padding:         "0.625rem 0",
            ...mono,
            color:           isPending ? "#52525b" : "#a1a1aa",
            transition:      "border-color 150ms, color 150ms",
          }}
          onMouseEnter={(e) => {
            if (!isPending) {
              (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.30)";
              (e.currentTarget as HTMLElement).style.color       = "#f4f4f5";
            }
          }}
          onMouseLeave={(e) => {
            if (!isPending) {
              (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.14)";
              (e.currentTarget as HTMLElement).style.color       = "#a1a1aa";
            }
          }}
        >
          {isPending ? "Processing…" : "Request Revision"}
        </button>

        {/* ── Solid crimson: Approve & Release ───────────────────────── */}
        <button
          id="approve-draft-btn"
          onClick={handleApprove}
          disabled={isPending}
          style={{
            flex:            1,
            backgroundColor: isPending ? "rgba(215,38,56,0.35)" : "#D72638",
            border:          "1px solid #D72638",
            borderRadius:    0,
            cursor:          isPending ? "not-allowed" : "pointer",
            padding:         "0.625rem 0",
            ...mono,
            color:           isPending ? "rgba(251,228,227,0.45)" : "#FBE4E3",
            transition:      "background-color 150ms",
          }}
          onMouseEnter={(e) => {
            if (!isPending) {
              (e.currentTarget as HTMLElement).style.backgroundColor = "#98111E";
            }
          }}
          onMouseLeave={(e) => {
            if (!isPending) {
              (e.currentTarget as HTMLElement).style.backgroundColor = "#D72638";
            }
          }}
        >
          {isPending ? "Processing…" : "Approve & Release Funds"}
        </button>

      </div>
    </div>
  );
}
