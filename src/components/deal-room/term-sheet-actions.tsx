"use client";
/**
 * components/deal-room/term-sheet-actions.tsx
 * ─────────────────────────────────────────────────────────────────────
 * CLIENT COMPONENT — handles the signature row interactivity.
 *
 * States:
 *   idle        — default view, both buttons active
 *   confirming  — "INITIALIZE PARTNERSHIP" pressed, shows confirmation ink
 *   declined    — "DECLINE MATCH" pressed, shows decline state
 *   processing  — server call in flight ("SEALING CONTRACT...")
 *
 * Design rules: No rounded corners. No shadows. No glow. Pure ink on paper.
 * ─────────────────────────────────────────────────────────────────────
 */

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type ActionState = "idle" | "confirming" | "declined" | "processing";

export function TermSheetActions({
  brandId,
  creatorId,
  alignmentScore,
}: {
  brandId:       string;
  creatorId:     string;
  alignmentScore: number | null;
}) {
  const [state, setState] = useState<ActionState>("idle");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleInitialize() {
    if (state === "idle") {
      setState("confirming");
      return;
    }
    if (state === "confirming") {
      setState("processing");
      startTransition(async () => {
        try {
          // Update the AlignmentBlueprint status to ALIGNED via a Next.js API route
          const res = await fetch("/api/blueprints/align", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ brandId, creatorId }),
          });
          if (res.ok) {
            // Route to the live Deal Room chat ([id] route)
            const data = await res.json();
            router.push(`/dashboard/deal-room/${data.roomId ?? "new"}`);
          } else {
            setState("idle");
          }
        } catch {
          setState("idle");
        }
      });
    }
  }

  function handleDecline() {
    setState("declined");
  }

  // ── Declined state ───────────────────────────────────────────────────────────
  if (state === "declined") {
    return (
      <div
        style={{
          borderTop: "1px solid rgba(63,13,18,0.15)",
          paddingTop: "2.5rem",
          textAlign: "center",
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-cormorant)",
            fontSize: "1.2rem",
            fontStyle: "italic",
            color: "rgba(63,13,18,0.40)",
            marginBottom: "1.25rem",
            letterSpacing: "0.02em",
          }}
        >
          Match declined.
        </p>
        <button
          onClick={() => setState("idle")}
          style={{
            fontFamily: "var(--font-jakarta)",
            fontSize: "9px",
            letterSpacing: "0.25em",
            textTransform: "uppercase",
            color: "rgba(63,13,18,0.40)",
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: 0,
            transition: "color 0.2s",
          }}
          onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "#3F0D12")}
          onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "rgba(63,13,18,0.40)")}
        >
          ← Reconsider
        </button>
      </div>
    );
  }

  // ── Confirmation state ───────────────────────────────────────────────────────
  const isConfirming = state === "confirming";
  const isProcessing = state === "processing" || isPending;

  return (
    <div
      style={{
        borderTop: "1px solid rgba(63,13,18,0.15)",
        paddingTop: "2.5rem",
      }}
    >
      {/* Confirmation notice — fades in when confirming */}
      {isConfirming && (
        <p
          style={{
            fontFamily: "var(--font-jakarta)",
            fontSize: "9px",
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "#D72638",
            marginBottom: "1.25rem",
            animation: "fadeIn 0.3s ease-out",
          }}
        >
          ✦ This action is irreversible. Press again to seal the contract.
        </p>
      )}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
          flexWrap: "wrap",
        }}
      >
        {/* Decline — ghost */}
        <button
          type="button"
          onClick={handleDecline}
          disabled={isProcessing}
          style={{
            fontFamily: "var(--font-jakarta)",
            fontSize: "9px",
            fontWeight: 600,
            letterSpacing: "0.25em",
            textTransform: "uppercase",
            color: isProcessing ? "rgba(63,13,18,0.25)" : "#3F0D12",
            background: "none",
            border: `1px solid ${isProcessing ? "rgba(63,13,18,0.10)" : "rgba(63,13,18,0.20)"}`,
            padding: "1rem 2rem",
            cursor: isProcessing ? "not-allowed" : "pointer",
            transition: "border-color 0.2s, color 0.2s",
          }}
          onMouseEnter={(e) => {
            if (!isProcessing) {
              const el = e.currentTarget;
              el.style.borderColor = "#3F0D12";
            }
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget;
            el.style.borderColor = "rgba(63,13,18,0.20)";
          }}
        >
          DECLINE MATCH
        </button>

        {/* Initialize — heavy block */}
        <button
          type="button"
          onClick={handleInitialize}
          disabled={isProcessing}
          style={{
            fontFamily: "var(--font-jakarta)",
            fontSize: "9px",
            fontWeight: 700,
            letterSpacing: "0.25em",
            textTransform: "uppercase",
            color: "#FBE4E3",
            backgroundColor: isConfirming ? "#D72638" : "#3F0D12",
            border: "none",
            padding: "1rem 3rem",
            cursor: isProcessing ? "not-allowed" : "pointer",
            opacity: isProcessing ? 0.6 : 1,
            transition: "background-color 0.25s, opacity 0.2s",
          }}
          onMouseEnter={(e) => {
            if (!isProcessing)
              (e.currentTarget as HTMLElement).style.backgroundColor =
                isConfirming ? "#98111E" : "#1a0007";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.backgroundColor =
              isConfirming ? "#D72638" : "#3F0D12";
          }}
        >
          {isProcessing
            ? "SEALING CONTRACT…"
            : isConfirming
            ? "CONFIRM PARTNERSHIP"
            : "INITIALIZE PARTNERSHIP"}
        </button>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-4px); }
          to   { opacity: 1; transform: translateY(0);    }
        }
      `}</style>
    </div>
  );
}
