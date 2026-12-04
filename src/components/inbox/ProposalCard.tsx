"use client";
/**
 * components/inbox/ProposalCard.tsx — Vize · Creator Inbox Proposal Card
 * New design: Glassmorphic card · Charcoal canvas · Crimson CTA discipline.
 * ALL HOOK + SERVER ACTION LOGIC IS UNTOUCHED.
 */

import { useState, useTransition } from "react";
import { acceptProposal, declineProposal } from "@/app/actions/inbox";

export interface ProposalCardProps {
  connectionId:   string;
  brandName:      string;
  industry:       string;
  targetAudience: string;
  brief:          string;
  budgetTier?:    string | null;
  receivedAt:     string;
}

const mono: React.CSSProperties = {
  fontFamily: "var(--font-jakarta, ui-sans-serif)",
  fontSize: "9px", fontWeight: 700, letterSpacing: "0.24em",
  textTransform: "uppercase" as const,
};

const C = {
  surface:    "rgba(255,255,255,0.04)",
  surfaceHi:  "rgba(255,255,255,0.07)",
  border:     "rgba(255,255,255,0.08)",
  borderHi:   "rgba(255,255,255,0.14)",
  text:       "#f4f4f5",
  muted:      "#71717a",
  subtext:    "#a1a1aa",
  crimson:    "#D72638",
  crimsonDim: "rgba(215,38,56,0.12)",
  crimsonHov: "#b71c2c",
} as const;

function fmtDate(iso: string): string {
  const d = new Date(iso);
  return [d.getFullYear(), ".", String(d.getMonth() + 1).padStart(2, "0"), ".",
    String(d.getDate()).padStart(2, "0")].join("");
}

export function ProposalCard({
  connectionId, brandName, industry, targetAudience, brief, budgetTier, receivedAt,
}: ProposalCardProps) {
  const [isPending, startTransition]   = useTransition();
  const [dismissed, setDismissed]      = useState(false);
  const [error, setError]              = useState<string | null>(null);
  const [activeAction, setActiveAction]= useState<"accept" | "decline" | null>(null);

  if (dismissed) return null;

  function handleAccept() {
    setError(null); setActiveAction("accept");
    startTransition(async () => {
      const result = await acceptProposal(connectionId);
      if (result && !result.success) { setError(result.message); setActiveAction(null); }
    });
  }
  function handleDecline() {
    setError(null); setActiveAction("decline");
    startTransition(async () => {
      const result = await declineProposal(connectionId);
      if (result.success) setDismissed(true);
      else { setError(result.message); setActiveAction(null); }
    });
  }

  const isAccepting = isPending && activeAction === "accept";
  const isDeclining = isPending && activeAction === "decline";

  return (
    <article
      style={{
        backgroundColor:      C.surface,
        backdropFilter:       "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        border:               `1px solid ${C.border}`,
        borderRadius:         "12px",
        padding:              "1.75rem",
        display:              "flex",
        flexDirection:        "column",
        gap:                  "1.25rem",
        opacity:              isPending ? 0.70 : 1,
        transition:           "opacity 200ms, border-color 200ms, box-shadow 200ms",
        boxShadow:            "0 2px 16px rgba(0,0,0,0.30)",
        animation:            "fadeUp 0.35s ease both",
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.borderColor = C.borderHi;
        el.style.boxShadow   = "0 4px 32px rgba(0,0,0,0.45)";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.borderColor = C.border;
        el.style.boxShadow   = "0 2px 16px rgba(0,0,0,0.30)";
      }}
    >
      {/* ── Header row ── */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "1rem" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
          {/* Inbound label */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <div aria-hidden style={{ width: 6, height: 6, borderRadius: "50%",
              backgroundColor: C.crimson, flexShrink: 0,
              animation: "crimsonPulse 2.5s ease-in-out infinite" }} />
            <span style={{ ...mono, color: C.crimson, fontSize: "8px" }}>Inbound Proposal</span>
          </div>
          {/* Brand name */}
          <h2 style={{ fontFamily: "var(--font-cormorant, ui-serif)", fontSize: "1.4rem",
            fontWeight: 400, fontStyle: "italic", color: C.text, lineHeight: 1.2, margin: 0 }}>
            {brandName}
          </h2>
        </div>
        {/* Date */}
        <span style={{ ...mono, color: C.muted, fontSize: "8px", flexShrink: 0, paddingTop: "0.2rem" }}>
          {fmtDate(receivedAt)}
        </span>
      </div>

      {/* ── Meta: industry + audience + budget ── */}
      <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
        <MetaChip label="Industry"       value={industry} />
        <MetaChip label="Target Audience" value={targetAudience} />
        {budgetTier && <MetaChip label="Budget" value={budgetTier} highlight />}
      </div>

      {/* ── Campaign brief ── */}
      <div style={{ borderLeft: `2px solid rgba(215,38,56,0.25)`, paddingLeft: "0.875rem" }}>
        <p style={{ ...mono, color: C.muted, fontSize: "7px", marginBottom: "0.4rem" }}>
          Campaign Brief
        </p>
        <p style={{ fontFamily: "var(--font-jakarta, ui-sans-serif)", fontSize: "13px",
          lineHeight: 1.7, color: C.subtext, letterSpacing: "0.01em",
          display: "-webkit-box", WebkitLineClamp: 4,
          WebkitBoxOrient: "vertical" as const, overflow: "hidden" }}>
          {brief}
        </p>
      </div>

      {/* ── Divider ── */}
      <div style={{ height: "1px", backgroundColor: C.border }} aria-hidden />

      {/* ── Error ── */}
      {error && (
        <p style={{ ...mono, color: C.crimson, fontSize: "8px", letterSpacing: "0.12em" }}>
          {error}
        </p>
      )}

      {/* ── Action buttons ── */}
      <div style={{ display: "flex", gap: "0.75rem" }}>

        {/* Decline — ghost */}
        <button
          id={`decline-${connectionId}`}
          onClick={handleDecline}
          disabled={isPending}
          style={{
            flex: 1, backgroundColor: "transparent",
            border: `1px solid ${isDeclining ? C.borderHi : C.border}`,
            borderRadius: "8px", padding: "0.625rem 0",
            cursor: isPending ? "not-allowed" : "pointer",
            ...mono, color: isDeclining ? C.subtext : C.muted,
            transition: "all 180ms ease",
          }}
          onMouseEnter={(e) => { if (!isPending) { const el = e.currentTarget as HTMLElement; el.style.borderColor = C.borderHi; el.style.color = C.subtext; el.style.backgroundColor = C.surface; } }}
          onMouseLeave={(e) => { if (!isPending) { const el = e.currentTarget as HTMLElement; el.style.borderColor = C.border; el.style.color = C.muted; el.style.backgroundColor = "transparent"; } }}
        >
          {isDeclining ? "Declining…" : "Decline"}
        </button>

        {/* Accept — crimson solid */}
        <button
          id={`accept-${connectionId}`}
          onClick={handleAccept}
          disabled={isPending}
          style={{
            flex: 2,
            background: isAccepting
              ? "rgba(215,38,56,0.45)"
              : `linear-gradient(135deg, ${C.crimson} 0%, #b71c2c 100%)`,
            border:       `1px solid ${C.crimson}`,
            borderRadius: "8px",
            padding:      "0.625rem 0",
            cursor:       isPending ? "not-allowed" : "pointer",
            ...mono,
            color:        isAccepting ? "rgba(244,244,245,0.50)" : "#fff",
            transition:   "all 180ms ease",
            boxShadow:    isAccepting ? "none" : "0 2px 12px rgba(215,38,56,0.25)",
          }}
          onMouseEnter={(e) => { if (!isPending) { const el = e.currentTarget as HTMLElement; el.style.boxShadow = "0 4px 20px rgba(215,38,56,0.40)"; el.style.transform = "translateY(-1px)"; } }}
          onMouseLeave={(e) => { if (!isPending) { const el = e.currentTarget as HTMLElement; el.style.boxShadow = "0 2px 12px rgba(215,38,56,0.25)"; el.style.transform = "translateY(0)"; } }}
        >
          {isAccepting ? "Opening Deal Room…" : "Accept & Open Deal Room"}
        </button>
      </div>
    </article>
  );
}

// ── MetaChip ─────────────────────────────────────────────────────────────────
function MetaChip({ label, value, highlight = false }:
  { label: string; value: string; highlight?: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
      <span style={{ ...mono, color: C.muted, fontSize: "7px" }}>{label}</span>
      <span style={{ fontFamily: "var(--font-jakarta, ui-sans-serif)", fontSize: "12px",
        color: highlight ? C.crimson : C.subtext,
        fontWeight: highlight ? 600 : 400, letterSpacing: "0.03em" }}>
        {value}
      </span>
    </div>
  );
}
