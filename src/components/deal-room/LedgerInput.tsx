"use client";
/**
 * components/deal-room/LedgerInput.tsx — Vize · Ledger Chat Input
 * ─────────────────────────────────────────────────────────────────────────────
 * Thin client wrapper around the sendDealMessage Server Action.
 * Extracted from the main page so the parent can be a Server Component.
 *
 * Props:
 *   chatRoomId — ChatRoom.id (the "dealId" in sendDealMessage's API)
 *   senderId   — User.id of the authenticated user (passed down from server)
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useRef, useState, useTransition } from "react";
import { sendDealMessage }                  from "@/app/actions/chat";

interface LedgerInputProps {
  chatRoomId: string;
  senderId:   string;
}

export function LedgerInput({ chatRoomId, senderId }: LedgerInputProps) {
  const [input,   setInput]   = useState("");
  const [error,   setError]   = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleSend() {
    const trimmed = input.trim();
    if (!trimmed || isPending) return;
    setError(null);

    startTransition(async () => {
      const result = await sendDealMessage(chatRoomId, senderId, trimmed);
      if (result.success) {
        setInput("");
      } else {
        setError(result.message);
      }
    });
  }

  const canSend = input.trim().length > 0 && !isPending;

  return (
    <div
      style={{
        borderTop:   "1px solid rgba(255,255,255,0.08)",
        padding:     "1.25rem 1.5rem",
        flexShrink:  0,
        display:     "flex",
        flexDirection:"column",
        gap:         "0.5rem",
      }}
    >
      {/* Error */}
      {error && (
        <p
          style={{
            fontFamily:    "var(--font-jakarta, ui-sans-serif)",
            fontSize:      "9px",
            letterSpacing: "0.14em",
            color:         "#D72638",
          }}
        >
          {error}
        </p>
      )}

      <div style={{ display: "flex", alignItems: "flex-end", gap: "0.75rem" }}>
        <textarea
          ref={textareaRef}
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isPending}
          placeholder="Log a transmission…"
          aria-label="Message input"
          style={{
            flex:          1,
            background:    "transparent",
            border:        "none",
            outline:       "none",
            fontFamily:    "var(--font-jakarta, ui-sans-serif)",
            fontSize:      "12px",
            color:         "#f4f4f5",
            lineHeight:    1.6,
            resize:        "none",
            scrollbarWidth:"none",
            opacity:       isPending ? 0.5 : 1,
            transition:    "opacity 150ms",
          }}
          className="deal-room-ledger-input"
        />

        <button
          type="button"
          onClick={handleSend}
          disabled={!canSend}
          style={{
            fontFamily:    "var(--font-jakarta, ui-sans-serif)",
            fontSize:      "8px",
            fontWeight:    700,
            letterSpacing: "0.20em",
            textTransform: "uppercase",
            color:         canSend ? "#ffffff" : "rgba(244,244,245,0.25)",
            backgroundColor: canSend ? "#D72638" : "rgba(255,255,255,0.05)",
            border:        "none",
            padding:       "0.6rem 1rem",
            cursor:        canSend ? "pointer" : "not-allowed",
            transition:    "background-color 0.2s, color 0.2s",
            flexShrink:    0,
            alignSelf:     "flex-end",
          }}
        >
          {isPending ? "…" : "SEND"}
        </button>
      </div>

      {/* Inline placeholder style */}
      <style>{`
        .deal-room-ledger-input::placeholder {
          color: rgba(244,244,245,0.28);
          font-size: 12px;
          letter-spacing: 0.05em;
        }
      `}</style>
    </div>
  );
}
