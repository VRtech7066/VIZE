import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
} from "remotion";

/**
 * Scene 4 — Media Review & Asset Studio (frames 510-720, 7s)
 *
 * Direct port of deal-room/[connectionId]/page.tsx — DRAFT_REVIEW state:
 *   - Video player (black bg, video element mock)
 *   - ReviewControls.tsx — DEFAULT state (two buttons) → DONE state (approval)
 *   - Full three-column layout context sidebar + ledger
 *
 * All styles copied verbatim from ReviewControls.tsx and page.tsx.
 */

const T = {
  bordeaux:  "#3F0D12",
  blush:     "#FBE4E3",
  crimson:   "#D72638",
  blush10:   "rgba(251,228,227,0.10)",
  blush12:   "rgba(251,228,227,0.12)",
  blush15:   "rgba(251,228,227,0.15)",
  blush20:   "rgba(251,228,227,0.20)",
  blush22:   "rgba(251,228,227,0.22)",
  blush28:   "rgba(251,228,227,0.28)",
  blush40:   "rgba(251,228,227,0.40)",
  blush50:   "rgba(251,228,227,0.50)",
  blush75:   "rgba(251,228,227,0.75)",
  crimson08: "rgba(215,38,56,0.08)",
  crimson20: "rgba(215,38,56,0.20)",
  crimson25: "rgba(215,38,56,0.25)",
} as const;

// Exact mono token from ReviewControls.tsx line 92-97
const mono: React.CSSProperties = {
  fontFamily:    "system-ui, ui-monospace, monospace",
  fontSize:      "10px",
  letterSpacing: "0.20em",
  textTransform: "uppercase" as const,
};

const monoSm: React.CSSProperties = {
  ...mono,
  fontSize:      "9px",
  letterSpacing: "0.26em",
};

function Diamond({ size = 6, color = T.blush15 }: { size?: number; color?: string }) {
  return (
    <div aria-hidden style={{
      width:     size,
      height:    size,
      border:    `1px solid ${color}`,
      transform: "rotate(45deg)",
      flexShrink: 0,
    }} />
  );
}

function SystemEventCard({ content, timestamp }: { content: string; timestamp: string }) {
  return (
    <div style={{
      display:         "flex",
      flexDirection:   "column",
      alignItems:      "center",
      gap:             "0.35rem",
      padding:         "0.75rem 1rem",
      marginBottom:    "1.5rem",
      backgroundColor: T.crimson08,
      border:          `1px solid ${T.crimson20}`,
      textAlign:       "center",
    }}>
      <span style={{ ...monoSm, color: T.crimson, fontSize: "8px", letterSpacing: "0.20em" }}>
        ✦ SYSTEM
      </span>
      <p style={{
        fontFamily: "Georgia, 'Times New Roman', ui-serif",
        fontSize:   "13px",
        fontStyle:  "italic",
        color:      T.blush75,
        lineHeight: 1.5,
        margin:     0,
      }}>
        {content}
      </p>
      <span style={{ ...monoSm, color: T.blush20, fontSize: "7px", letterSpacing: "0.14em" }}>
        {timestamp}
      </span>
    </div>
  );
}

function TextMessageRow({
  content, timestamp, senderLabel, isSelf,
}: { content: string; timestamp: string; senderLabel: string; isSelf: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: isSelf ? "flex-end" : "flex-start", marginBottom: "1.5rem" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem", marginBottom: "0.3rem" }}>
        <span style={{ ...monoSm, fontSize: "7px", letterSpacing: "0.14em", color: T.blush20 }}>[{timestamp}]</span>
        <span style={{ ...monoSm, fontSize: "8px", color: isSelf ? T.crimson : T.blush40 }}>— {senderLabel}:</span>
      </div>
      <p style={{
        fontFamily:   "system-ui",
        fontSize:     "12px",
        lineHeight:   1.65,
        color:        T.blush,
        paddingLeft:  isSelf ? 0 : "0.5rem",
        paddingRight: isSelf ? "0.5rem" : 0,
        maxWidth:     "85%",
        textAlign:    isSelf ? "right" : "left",
        margin:       0,
      }}>
        {content}
      </p>
    </div>
  );
}

export const MediaReviewStudio: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Whip-pan entry from right
  const entryP = spring({ frame, fps, config: { stiffness: 220, damping: 28, mass: 0.75 } });
  const entryX = interpolate(entryP, [0, 1], [1400, 0]);

  // Slow cinematic push-in toward the ReviewControls buttons (frame 30-140)
  const zoomP = spring({ frame: Math.max(0, frame - 20), fps, config: { stiffness: 10, damping: 50, mass: 2.5 }, durationInFrames: 140 });
  const scale  = interpolate(zoomP, [0, 1], [1.0, 1.40]);
  const yFocus = interpolate(zoomP, [0, 1], [0, 160]); // push down to centre on bottom controls

  // Pull back after approve (frame 145)
  const pullP      = spring({ frame: Math.max(0, frame - 145), fps, config: { stiffness: 10, damping: 48, mass: 2.5 } });
  const scaleOut   = interpolate(pullP, [0, 1], [1.40, 1.0]);
  const yFocusOut  = interpolate(pullP, [0, 1], [160, 0]);

  const finalScale = frame >= 145 ? scaleOut  : scale;
  const finalY     = frame >= 145 ? yFocusOut : yFocus;

  // ReviewControls phase
  //   0-100   → DEFAULT (two buttons)
  //   100-130 → PROCESSING (approve clicked — simulated)
  //   130+    → DONE / COMPLETED banner
  const isApproving  = frame >= 100 && frame < 130;
  const isDone       = frame >= 130;

  // Button press scale at frame 100
  const btnPressP  = spring({ frame: Math.max(0, frame - 100), fps, config: { stiffness: 400, damping: 14 }, durationInFrames: 10 });
  const btnScale   = interpolate(btnPressP, [0, 0.5, 1], [1, 0.93, 1]);

  // Completed banner entrance
  const doneP   = spring({ frame: Math.max(0, frame - 130), fps, config: { stiffness: 120, damping: 20 } });
  const doneOp  = interpolate(doneP, [0, 1], [0, 1]);

  // Ledger message 3 — "Approved" event appears after frame 130
  const msg3P  = spring({ frame: Math.max(0, frame - 135), fps, config: { stiffness: 80, damping: 18 } });
  const msg3Op = interpolate(msg3P, [0, 1], [0, 1]);

  // Feature callout cards — stagger in at frame 160 (after pullback)
  const CALLOUTS = [
    "Auth-gated asset streaming",
    "Revision loop state machine",
    "Escrow-style fund release",
    "Disintermediation defense",
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: T.bordeaux, overflow: "hidden" }}>
      <div style={{
        position:        "absolute",
        inset:           0,
        transform:       `translateX(${entryX}px) scale(${finalScale}) translateY(${finalY}px)`,
        transformOrigin: "center 72%",
        display:         "flex",
        height:          "100%",
        width:           "100%",
        overflow:        "hidden",
      }}>
        {/* ── THREE-COLUMN DEAL ROOM — DRAFT_REVIEW STATE ── */}
        <div style={{
          height:     "100%",
          width:      "100%",
          display:    "flex",
          overflow:   "hidden",
          fontFamily: "system-ui",
        }}>

          {/* ── Col 1: Context Sidebar ── */}
          <aside style={{
            width:          "16rem",
            flexShrink:     0,
            borderRight:    `1px solid ${T.blush10}`,
            height:         "100%",
            display:        "flex",
            flexDirection:  "column",
            justifyContent: "space-between",
            padding:        "1.5rem",
          }}>
            <div>
              <p style={{ ...monoSm, color: T.blush28, marginBottom: "2rem", fontSize: "8px" }}>Vize Studio</p>
              <div style={{ marginBottom: "2rem" }}>
                <p style={{ ...monoSm, color: T.blush28, fontSize: "7px", marginBottom: "0.75rem" }}>Active Contract</p>
                <p style={{ fontFamily: "Georgia, serif", fontSize: "1.05rem", fontStyle: "italic", color: T.blush75, lineHeight: 1.35, marginBottom: "0.25rem" }}>
                  Obsidian Skincare
                </p>
                <p style={{ ...monoSm, fontSize: "8px", color: T.blush28, marginBottom: "0.25rem" }}>×</p>
                <p style={{ fontFamily: "Georgia, serif", fontSize: "1.05rem", fontStyle: "italic", color: T.blush75, lineHeight: 1.35 }}>
                  Creator #7AE2
                </p>
              </div>

              {/* Status badge — DRAFT_REVIEW */}
              <div style={{
                display:      "inline-flex",
                alignItems:   "center",
                gap:          "0.5rem",
                padding:      "0.375rem 0.625rem",
                border:       `1px solid ${T.blush10}`,
                marginBottom: "2rem",
              }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: T.blush, flexShrink: 0 }} />
                <span style={{ ...monoSm, fontSize: "7px", color: T.blush40, letterSpacing: "0.16em" }}>
                  {isDone ? "COMPLETED" : "DRAFT REVIEW"}
                </span>
              </div>

              <p style={{ ...monoSm, fontSize: "7px", color: T.blush20 }}>Viewing as: BRAND</p>
            </div>
            <p style={{ fontFamily: "system-ui", fontSize: "8px", color: T.blush15, wordBreak: "break-all" as const }}>ID: 3F2A8C1E</p>
          </aside>

          {/* ── Col 2: Review Studio Main ── */}
          <main style={{
            flex:          1,
            minWidth:      0,
            height:        "100%",
            overflow:      "hidden",
            display:       "flex",
            flexDirection: "column",
            borderRight:   `1px solid ${T.blush10}`,
          }}>
            {/* Panel header — page.tsx lines 659-676 */}
            <div style={{
              padding:        "1.25rem 1.5rem",
              borderBottom:   `1px solid ${T.blush10}`,
              flexShrink:     0,
              display:        "flex",
              alignItems:     "center",
              justifyContent: "space-between",
            }}>
              <p style={{ ...monoSm, color: T.blush28, fontSize: "8px" }}>Review Studio</p>
              <span style={{ ...monoSm, fontSize: "7px", color: T.blush15 }}>
                {isDone ? "✦ Approved" : "Draft ready for review"}
              </span>
            </div>

            {/* Video player — DraftReviewView lines 316-329 */}
            <div style={{ flex: 1, minHeight: 0, backgroundColor: "#000", position: "relative" }}>
              {/* Video mock — cinematic dark frame with aspect bars */}
              <div style={{
                width:   "100%",
                height:  "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#000",
                position: "relative",
              }}>
                {/* Letterbox bars */}
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "10%", backgroundColor: "#000" }} />
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "10%", backgroundColor: "#000" }} />
                {/* Frame content */}
                <div style={{
                  width:           "100%",
                  height:          "80%",
                  backgroundColor: "#0d0508",
                  display:         "flex",
                  alignItems:      "center",
                  justifyContent:  "center",
                  borderTop:       `1px solid ${T.blush10}`,
                  borderBottom:    `1px solid ${T.blush10}`,
                  flexDirection:   "column",
                  gap:             "1rem",
                }}>
                  {/* Play indicator */}
                  <div style={{
                    width:        52, height: 52,
                    border:       `1px solid ${T.blush15}`,
                    display:      "flex", alignItems: "center", justifyContent: "center",
                    position:     "relative",
                  }}>
                    <div style={{ width: 0, height: 0, borderTop: "11px solid transparent", borderBottom: "11px solid transparent", borderLeft: `17px solid ${T.blush28}`, marginLeft: 3 }} />
                  </div>
                  <p style={{ ...monoSm, color: T.blush20, fontSize: "8px" }}>Obsidian Skincare — 60s Draft v1</p>
                  {/* Scrubber */}
                  <div style={{ width: "55%", display: "flex", flexDirection: "column", gap: "0.375rem" }}>
                    <div style={{ height: "2px", backgroundColor: T.blush10, position: "relative" }}>
                      <div style={{
                        position:        "absolute",
                        left:            0,
                        top:             0,
                        height:          "100%",
                        width:           `${Math.min(100, (frame / 210) * 100)}%`,
                        backgroundColor: T.crimson,
                      }} />
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ ...monoSm, fontSize: "7px", color: T.blush15 }}>0:00</span>
                      <span style={{ ...monoSm, fontSize: "7px", color: T.blush15 }}>1:03</span>
                    </div>
                  </div>
                </div>

                {/* Asset ID overlay */}
                <div style={{
                  position:        "absolute",
                  top:             12,
                  right:           12,
                  backgroundColor: T.crimson08,
                  border:          `1px solid ${T.crimson20}`,
                  padding:         "0.25rem 0.5rem",
                  display:         "flex",
                  alignItems:      "center",
                  gap:             "0.375rem",
                }}>
                  <div aria-hidden style={{ width: 5, height: 5, backgroundColor: isDone ? T.crimson : T.blush15, transform: "rotate(45deg)" }} />
                  <span style={{ ...monoSm, fontSize: "7px", color: isDone ? T.crimson : T.blush20 }}>
                    {isDone ? "APPROVED" : "DRAFT REVIEW"}
                  </span>
                </div>
              </div>
            </div>

            {/* ── ReviewControls.tsx — exact port, lines 256-345 ── */}
            {!isDone ? (
              /* DEFAULT state */
              <div style={{
                padding:       "1.25rem 1.5rem",
                borderTop:     `1px solid ${T.blush10}`,
                display:       "flex",
                flexDirection: "column",
                gap:           "0.625rem",
                flexShrink:    0,
              }}>
                <p style={{ ...mono, color: T.blush22, marginBottom: "0.25rem" }}>Review decision</p>
                <div style={{ display: "flex", gap: "0.625rem" }}>
                  {/* Ghost: Request Revision */}
                  <div style={{
                    flex:            1,
                    backgroundColor: "transparent",
                    border:          `1px solid ${T.blush15}`,
                    padding:         "0.625rem 0",
                    display:         "flex",
                    alignItems:      "center",
                    justifyContent:  "center",
                    ...mono,
                    color:           T.blush50,
                    opacity:         isApproving ? 0.35 : 1,
                  }}>
                    Request Revision
                  </div>
                  {/* Solid crimson: Approve & Release */}
                  <div style={{
                    flex:            1,
                    backgroundColor: isApproving ? "rgba(215,38,56,0.35)" : T.crimson,
                    border:          `1px solid ${T.crimson}`,
                    padding:         "0.625rem 0",
                    display:         "flex",
                    alignItems:      "center",
                    justifyContent:  "center",
                    transform:       `scale(${btnScale})`,
                    ...mono,
                    color:           isApproving ? "rgba(251,228,227,0.45)" : T.blush,
                  }}>
                    {isApproving ? "Processing…" : "Approve & Release Funds"}
                  </div>
                </div>
              </div>
            ) : (
              /* DONE state — "Approved — Funds releasing" banner — exact from ReviewControls.tsx lines 100-123 */
              <div style={{ opacity: doneOp, padding: "1.25rem 1.5rem", borderTop: `1px solid ${T.blush10}`, flexShrink: 0 }}>
                <div style={{
                  display:         "flex",
                  alignItems:      "center",
                  gap:             "0.625rem",
                  padding:         "0.875rem 1rem",
                  backgroundColor: T.crimson08,
                  border:          `1px solid ${T.crimson25}`,
                }}>
                  <span aria-hidden style={{ width: "7px", height: "7px", backgroundColor: T.crimson, transform: "rotate(45deg)", flexShrink: 0, display: "block" }} />
                  <p style={{ ...mono, color: T.crimson, letterSpacing: "0.18em" }}>
                    Approved — Funds releasing
                  </p>
                </div>
              </div>
            )}
          </main>

          {/* ── Col 3: The Ledger ── */}
          <aside style={{
            width:          "24rem",
            flexShrink:     0,
            borderLeft:     `1px solid ${T.blush10}`,
            backgroundColor: T.bordeaux,
            display:        "flex",
            flexDirection:  "column",
            height:         "100%",
          }}>
            <div style={{
              padding:        "1.5rem",
              borderBottom:   `1px solid ${T.blush10}`,
              flexShrink:     0,
              display:        "flex",
              alignItems:     "center",
              justifyContent: "space-between",
            }}>
              <p style={{ ...monoSm, fontSize: "8px", color: T.blush40, letterSpacing: "0.30em" }}>The Ledger</p>
              <span style={{ ...monoSm, fontSize: "7px", color: T.blush20 }}>
                {isDone ? "4 transmissions" : "3 transmissions"}
              </span>
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: "1.5rem" }}>
              <SystemEventCard content="Proposal accepted. Deal Room is now open." timestamp="2026.07.21 14:22" />
              <TextMessageRow content="Please ensure the hook is under 3s for Reels." timestamp="2026.07.21 14:25" senderLabel="BRAND" isSelf={false} />
              <SystemEventCard content="Asset 3F2A8C1E committed to the secure vault." timestamp="2026.07.21 15:04" />
              {isDone && (
                <div style={{ opacity: msg3Op }}>
                  <SystemEventCard content="Draft approved. Funds are being released to the creator." timestamp="2026.07.21 15:18" />
                </div>
              )}
            </div>
            <div style={{ borderTop: `1px solid ${T.blush10}`, padding: "0.875rem 1.5rem", flexShrink: 0, display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <div style={{ flex: 1, border: `1px solid ${T.blush10}`, backgroundColor: "rgba(63,13,18,0.25)", padding: "0.5rem 0.75rem", fontFamily: "system-ui", fontSize: "11px", color: T.blush20 }}>
                Message…
              </div>
              <div style={{ width: 28, height: 28, border: `1px solid ${T.crimson}`, backgroundColor: T.crimson08, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <div style={{ width: 0, height: 0, borderTop: "5px solid transparent", borderBottom: "5px solid transparent", borderLeft: `7px solid ${T.crimson}`, marginLeft: 2 }} />
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* ── Feature callout cards — after pullback (frame 165+) ── */}
      {frame >= 165 && CALLOUTS.map((label, i) => {
        const calloutP = spring({ frame: Math.max(0, frame - (165 + i * 12)), fps, config: { stiffness: 130, damping: 20 } });
        const calloutOp = interpolate(calloutP, [0, 1], [0, 1]);
        const calloutY  = interpolate(calloutP, [0, 1], [12, 0]);
        return (
          <div key={label} style={{
            position:        "absolute",
            right:           40,
            bottom:          40 + i * 44,
            opacity:         calloutOp,
            transform:       `translateY(${calloutY}px)`,
            display:         "flex",
            alignItems:      "center",
            gap:             "0.625rem",
            padding:         "0.5rem 0.875rem",
            border:          `1px solid ${T.crimson20}`,
            backgroundColor: T.crimson08,
          }}>
            <div aria-hidden style={{ width: 5, height: 5, backgroundColor: T.crimson, transform: "rotate(45deg)" }} />
            <span style={{ ...monoSm, color: T.blush40, fontSize: "8px" }}>{label}</span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
