import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
} from "remotion";

/**
 * Scene 3 — Live Deal Room Creation (frames 270-510)
 *
 * Direct port of deal-room/[connectionId]/page.tsx THREE-COLUMN LAYOUT:
 *   Col 1: Context sidebar (aside — 16rem)
 *   Col 2: Main review studio (flex:1)
 *   Col 3: The Ledger event log (aside — 24rem)
 *
 * State shown: ACCEPTED → Creator uploads draft (CreatorDropzone)
 * Cinematic: Slow push-in focus on the "Accept & Open Deal Room" button
 *            in Col 2, then pulls back to reveal full layout.
 */

const T = {
  bordeaux:  "#3F0D12",
  blush:     "#FBE4E3",
  crimson:   "#D72638",
  blush10:   "rgba(251,228,227,0.10)",
  blush15:   "rgba(251,228,227,0.15)",
  blush20:   "rgba(251,228,227,0.20)",
  blush28:   "rgba(251,228,227,0.28)",
  blush40:   "rgba(251,228,227,0.40)",
  blush50:   "rgba(251,228,227,0.50)",
  blush75:   "rgba(251,228,227,0.75)",
  crimson08: "rgba(215,38,56,0.08)",
  crimson20: "rgba(215,38,56,0.20)",
} as const;

const mono: React.CSSProperties = {
  fontFamily:    "system-ui, ui-sans-serif",
  fontSize:      "9px",
  fontWeight:    700,
  letterSpacing: "0.26em",
  textTransform: "uppercase" as const,
};

function Diamond() {
  return (
    <div
      aria-hidden
      style={{
        width:  6,
        height: 6,
        border: `1px solid ${T.blush20}`,
        transform: "rotate(45deg)",
        flexShrink: 0,
      }}
    />
  );
}

// Simulated typing — useTyped
function useTyped(fullText: string, startFrame: number, speed: number, frame: number): string {
  const localFrame = Math.max(0, frame - startFrame);
  const charCount  = Math.floor(localFrame / speed);
  return fullText.slice(0, Math.min(charCount, fullText.length));
}

// CursorBlink — matches the pulsing indicator in the real UI
const CursorBlink: React.FC<{ frame: number }> = ({ frame }) => {
  const visible = Math.floor(frame / 22) % 2 === 0;
  return (
    <span style={{
      display:         "inline-block",
      width:           1,
      height:          "1.1em",
      backgroundColor: T.crimson,
      verticalAlign:   "text-bottom",
      opacity:         visible ? 1 : 0,
    }} />
  );
};

// SpinnerRing — exact port of CreatorDropzone.tsx SpinnerRing sub-component
const SpinnerRing: React.FC<{ frame: number }> = ({ frame }) => {
  // Rotate via frame counter (Remotion doesn't use CSS animations — frame-based)
  const rotation = (frame * 12) % 360;
  return (
    <div style={{
      width:        40,
      height:       40,
      borderRadius: "50%",
      border:       `2px solid rgba(251,228,227,0.10)`,
      borderTop:    `2px solid ${T.crimson}`,
      transform:    `rotate(${rotation}deg)`,
      flexShrink:   0,
    }} aria-hidden />
  );
};

// UpArrowIcon — exact port of CreatorDropzone.tsx UpArrowIcon sub-component
const UpArrowIcon: React.FC<{ color: string }> = ({ color }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
    <div style={{
      width:        0,
      height:       0,
      borderLeft:   "10px solid transparent",
      borderRight:  "10px solid transparent",
      borderBottom: `12px solid ${color}`,
    }} />
    <div style={{ width: 2, height: 14, backgroundColor: color }} />
  </div>
);

// SystemEventCard — direct port from page.tsx
const SystemEventCard: React.FC<{ content: string; timestamp: string }> = ({ content, timestamp }) => (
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
    <span style={{ ...mono, color: T.crimson, fontSize: "8px", letterSpacing: "0.20em" }}>
      ✦ SYSTEM
    </span>
    <p style={{
      fontFamily:  "Georgia, 'Times New Roman', ui-serif",
      fontSize:    "13px",
      fontStyle:   "italic",
      color:       T.blush75,
      lineHeight:  1.5,
      margin:      0,
    }}>
      {content}
    </p>
    <span style={{ ...mono, color: T.blush20, fontSize: "7px", letterSpacing: "0.14em" }}>
      {timestamp}
    </span>
  </div>
);

// TextMessageRow — direct port from page.tsx
const TextMessageRow: React.FC<{
  content:     string;
  timestamp:   string;
  senderLabel: string;
  isSelf:      boolean;
}> = ({ content, timestamp, senderLabel, isSelf }) => (
  <div style={{
    display:       "flex",
    flexDirection: "column",
    alignItems:    isSelf ? "flex-end" : "flex-start",
    marginBottom:  "1.5rem",
  }}>
    <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem", marginBottom: "0.3rem" }}>
      <span style={{ ...mono, fontSize: "7px", letterSpacing: "0.14em", color: T.blush20 }}>
        [{timestamp}]
      </span>
      <span style={{ ...mono, fontSize: "8px", color: isSelf ? T.crimson : T.blush40 }}>
        — {senderLabel}:
      </span>
    </div>
    <p style={{
      fontFamily:   "system-ui, ui-sans-serif",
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

export const StudioShowcase: React.FC<{ ctaLabel: string }> = ({ ctaLabel }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ── Entrance: whip-pan from right ─────────────────────────────────────────
  const entryP = spring({ frame, fps, config: { stiffness: 200, damping: 26, mass: 0.8 } });
  const entryX = interpolate(entryP, [0, 1], [-1200, 0]);

  // ── Slow push-in zoom toward CreatorDropzone (frame 30-180) ───────────────
  const zoomP = spring({ frame: Math.max(0, frame - 20), fps, config: { stiffness: 12, damping: 50, mass: 2.2 }, durationInFrames: 160 });
  const scale = interpolate(zoomP, [0, 1], [1.0, 1.35]);
  const yFocus = interpolate(zoomP, [0, 1], [0, -120]); // pull up to centre on dropzone

  // ── Pull back at frame 180 ─────────────────────────────────────────────────
  const pullP = spring({ frame: Math.max(0, frame - 180), fps, config: { stiffness: 12, damping: 45, mass: 2.5 } });
  const scaleOut  = interpolate(pullP, [0, 1], [scale, 1.0]);
  const yFocusOut = interpolate(pullP, [0, 1], [yFocus, 0]);

  const finalScale = frame >= 180 ? scaleOut  : scale;
  const finalY     = frame >= 180 ? yFocusOut : yFocus;

  // ── Dropzone animation states ──────────────────────────────────────────────
  // Phase 1 (0-80): resting state
  // Phase 2 (80-160): uploading (spinner)
  // Phase 3 (160+): success (crimson diamond + "Draft committed")
  const isDragging  = frame >= 50  && frame < 80;
  const isUploading = frame >= 80  && frame < 160;
  const uploadDone  = frame >= 160;

  // ── Typed campaign name in the pre-upload label ────────────────────────────
  const campaignName = useTyped(
    "Obsidian Skincare — 60s Integration",
    10, 3, frame,
  );

  // ── Ledger messages — stagger in ──────────────────────────────────────────
  const msg1P = spring({ frame: Math.max(0, frame - 0),  fps, config: { stiffness: 90, damping: 18 } });
  const msg2P = spring({ frame: Math.max(0, frame - 30), fps, config: { stiffness: 90, damping: 18 } });
  const msg3P = spring({ frame: Math.max(0, frame - 85), fps, config: { stiffness: 90, damping: 18 } });

  // Completed banner pulse at frame 160
  const bannerPulse = Math.sin(Math.max(0, (frame - 160) / fps) * Math.PI * 1.2) * 0.5 + 0.5;

  // Dropzone border/bg — exact logic from CreatorDropzone.tsx lines 263-275
  const borderStyle: React.CSSProperties = isDragging
    ? { border: `1px solid ${T.crimson}` }
    : uploadDone
    ? { border: "1px solid rgba(215,38,56,0.30)" }
    : { border: `1px dashed ${T.blush20}` };

  const bgStyle: React.CSSProperties = isDragging
    ? { backgroundColor: "rgba(0,0,0,0.55)" }
    : { backgroundColor: "rgba(63,13,18,0.30)" };

  return (
    <AbsoluteFill
      style={{ backgroundColor: T.bordeaux, overflow: "hidden" }}
    >
      {/* Camera wrapper */}
      <div
        style={{
          position:        "absolute",
          inset:           0,
          transform:       `translateX(${entryX}px) scale(${finalScale}) translateY(${finalY}px)`,
          transformOrigin: "center 55%",
          display:         "flex",
          height:          "100%",
          width:           "100%",
          overflow:        "hidden",
        }}
      >
        {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
            THREE-COLUMN DEAL ROOM LAYOUT — exact from page.tsx lines 549-780
            ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
        <div style={{
          height:          "100%",
          width:           "100%",
          backgroundColor: T.bordeaux,
          display:         "flex",
          overflow:        "hidden",
          fontFamily:      "system-ui, ui-sans-serif",
        }}>

          {/* ── Column 1: Context Sidebar (16rem) — exact from page.tsx lines 562-645 ── */}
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
              {/* Studio mark */}
              <p style={{ ...mono, color: T.blush28, marginBottom: "2rem", fontSize: "8px" }}>
                Vize Studio
              </p>

              {/* Active Contract parties */}
              <div style={{ marginBottom: "2rem" }}>
                <p style={{ ...mono, color: T.blush28, fontSize: "7px", marginBottom: "0.75rem" }}>
                  Active Contract
                </p>
                <p style={{
                  fontFamily:   "Georgia, 'Times New Roman', ui-serif",
                  fontSize:     "1.05rem",
                  fontStyle:    "italic",
                  color:        T.blush75,
                  lineHeight:   1.35,
                  marginBottom: "0.25rem",
                }}>
                  Obsidian Skincare
                </p>
                <p style={{ ...mono, fontSize: "8px", color: T.blush28, marginBottom: "0.25rem" }}>×</p>
                <p style={{
                  fontFamily:  "Georgia, 'Times New Roman', ui-serif",
                  fontSize:    "1.05rem",
                  fontStyle:   "italic",
                  color:       T.blush75,
                  lineHeight:  1.35,
                }}>
                  Creator #7AE2
                </p>
              </div>

              {/* Status badge — exact from page.tsx lines 611-633 */}
              <div style={{
                display:         "inline-flex",
                alignItems:      "center",
                gap:             "0.5rem",
                padding:         "0.375rem 0.625rem",
                border:          `1px solid ${T.blush10}`,
                marginBottom:    "2rem",
              }}>
                <div style={{
                  width:           6,
                  height:          6,
                  borderRadius:    "50%",
                  backgroundColor: T.crimson,
                  flexShrink:      0,
                }} />
                <span style={{ ...mono, fontSize: "7px", color: T.blush40, letterSpacing: "0.16em" }}>
                  {uploadDone ? "DRAFT REVIEW" : "ACCEPTED"}
                </span>
              </div>

              <p style={{ ...mono, fontSize: "7px", color: T.blush20 }}>
                Viewing as: CREATOR
              </p>
            </div>

            <p style={{ fontFamily: "system-ui", fontSize: "8px", color: T.blush15, wordBreak: "break-all" as const }}>
              ID: 3F2A8C1E
            </p>
          </aside>

          {/* ── Column 2: Review Studio (flex:1) — exact from page.tsx lines 647-682 ── */}
          <main style={{
            flex:          1,
            minWidth:      0,
            height:        "100%",
            overflow:      "hidden",
            display:       "flex",
            flexDirection: "column",
            borderRight:   `1px solid ${T.blush10}`,
          }}>
            {/* Panel header */}
            <div style={{
              padding:        "1.25rem 1.5rem",
              borderBottom:   `1px solid ${T.blush10}`,
              flexShrink:     0,
              display:        "flex",
              alignItems:     "center",
              justifyContent: "space-between",
            }}>
              <p style={{ ...mono, color: T.blush28, fontSize: "8px" }}>Review Studio</p>
              <span style={{ ...mono, fontSize: "7px", color: T.blush15 }}>
                {uploadDone ? "Draft ready for review" : "Upload draft asset"}
              </span>
            </div>

            {/* Upload label — campaign name typed above dropzone */}
            <div style={{ padding: "1.5rem 1.5rem 0.75rem" }}>
              <p style={{ ...mono, color: T.blush28, fontSize: "7px", marginBottom: "0.5rem" }}>Upload draft</p>
              {frame < 80 && (
                <p style={{
                  fontFamily:  "Georgia, 'Times New Roman', ui-serif",
                  fontSize:    "15px",
                  fontStyle:   "italic",
                  color:       T.blush75,
                  lineHeight:  1.3,
                }}>
                  {campaignName}
                  {campaignName.length < 35 && <CursorBlink frame={frame} />}
                </p>
              )}
            </div>

            {/* ── CreatorDropzone — exact port of CreatorDropzone.tsx ── */}
            <div style={{ flex: 1, minHeight: 0, padding: "0 1.5rem 1.5rem" }}>
              <div style={{
                position:  "relative",
                width:     "100%",
                paddingTop:"56.25%",
                cursor:    "pointer",
                userSelect:"none",
                ...borderStyle,
                ...bgStyle,
              }}>
                <div style={{
                  position:       "absolute",
                  inset:          0,
                  display:        "flex",
                  flexDirection:  "column",
                  alignItems:     "center",
                  justifyContent: "center",
                  gap:            "1.25rem",
                  padding:        "2rem",
                }}>
                  {/* UPLOADING STATE */}
                  {isUploading && (
                    <>
                      <SpinnerRing frame={frame} />
                      <p style={{ ...mono, color: T.blush50, fontSize: "9px" }}>
                        Encoding asset…
                      </p>
                    </>
                  )}

                  {/* SUCCESS STATE */}
                  {uploadDone && !isUploading && (
                    <>
                      <div
                        aria-hidden
                        style={{
                          width:           12,
                          height:          12,
                          backgroundColor: T.crimson,
                          transform:       "rotate(45deg)",
                        }}
                      />
                      <div style={{ textAlign: "center" }}>
                        <p style={{ ...mono, color: T.crimson, marginBottom: "0.5rem" }}>
                          Draft committed
                        </p>
                        <p style={{
                          fontFamily:    "system-ui",
                          fontSize:      "10px",
                          color:         T.blush50,
                          letterSpacing: "0.08em",
                        }}>
                          Asset ID: 3F2A8C1E
                        </p>
                      </div>
                    </>
                  )}

                  {/* DEFAULT / DRAGGING STATE */}
                  {!isUploading && !uploadDone && (
                    <>
                      {isDragging && (
                        <div
                          aria-hidden
                          style={{
                            position:     "absolute",
                            inset:        0,
                            border:       `1px solid ${T.crimson}`,
                            pointerEvents:"none",
                            opacity:      0.6,
                          }}
                        />
                      )}
                      <UpArrowIcon color={isDragging ? T.crimson : T.blush20} />
                      <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: "0.625rem" }}>
                        <p style={{ ...mono, color: isDragging ? T.blush : T.blush40, fontSize: "10px" }}>
                          {isDragging ? "Release to upload" : "Drag & drop high-res draft"}
                        </p>
                        <p style={{ fontFamily: "system-ui", fontSize: "10px", letterSpacing: "0.10em", color: T.blush20 }}>
                          MP4 or MOV&nbsp;&nbsp;·&nbsp;&nbsp;Max 500 MB
                        </p>
                        <div aria-hidden style={{ width: "2rem", height: "1px", backgroundColor: T.blush10, margin: "0 auto" }} />
                        <p style={{ fontFamily: "system-ui", fontSize: "9px", letterSpacing: "0.16em", textTransform: "uppercase", color: T.blush15 }}>
                          or click to browse
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* COMPLETED — crimson acceptance banner — exact from page.tsx lines 384-405 */}
            {uploadDone && (
              <div style={{
                padding:         "1.1rem 1.5rem",
                backgroundColor: T.crimson,
                display:         "flex",
                alignItems:      "center",
                gap:             "0.75rem",
                flexShrink:      0,
                opacity:         0.9 + bannerPulse * 0.1,
              }}>
                <div aria-hidden style={{
                  width:           8,
                  height:          8,
                  backgroundColor: T.blush,
                  transform:       "rotate(45deg)",
                  flexShrink:      0,
                }} />
                <p style={{ ...mono, color: T.blush, fontSize: "10px", letterSpacing: "0.30em" }}>
                  Draft submitted&nbsp;&nbsp;·&nbsp;&nbsp;Awaiting brand review
                </p>
              </div>
            )}
          </main>

          {/* ── Column 3: The Ledger (24rem) — exact from page.tsx lines 684-778 ── */}
          <aside style={{
            width:          "24rem",
            flexShrink:     0,
            borderLeft:     `1px solid ${T.blush10}`,
            backgroundColor: T.bordeaux,
            display:        "flex",
            flexDirection:  "column",
            height:         "100%",
          }}>
            {/* Header */}
            <div style={{
              padding:        "1.5rem",
              borderBottom:   `1px solid ${T.blush10}`,
              flexShrink:     0,
              display:        "flex",
              alignItems:     "center",
              justifyContent: "space-between",
            }}>
              <p style={{ ...mono, fontSize: "8px", color: T.blush40, letterSpacing: "0.30em" }}>
                The Ledger
              </p>
              <span style={{ ...mono, fontSize: "7px", color: T.blush20 }}>
                3 transmissions
              </span>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: "auto", padding: "1.5rem" }}>
              <div style={{ opacity: interpolate(msg1P, [0, 1], [0, 1]) }}>
                <SystemEventCard
                  content="Proposal accepted. Deal Room is now open."
                  timestamp="2026.07.21 14:22"
                />
              </div>
              <div style={{ opacity: interpolate(msg2P, [0, 1], [0, 1]) }}>
                <TextMessageRow
                  content="Please ensure the opening hook is under 3 seconds for Reels delivery."
                  timestamp="2026.07.21 14:25"
                  senderLabel="BRAND"
                  isSelf={false}
                />
              </div>
              <div style={{ opacity: interpolate(msg3P, [0, 1], [0, 1]) }}>
                {uploadDone && (
                  <SystemEventCard
                    content="Asset 3F2A8C1E committed to the secure vault."
                    timestamp="2026.07.21 15:04"
                  />
                )}
              </div>
            </div>

            {/* Chat input — from LedgerInput.tsx visual */}
            <div style={{
              borderTop:     `1px solid ${T.blush10}`,
              padding:       "0.875rem 1.5rem",
              flexShrink:    0,
              display:       "flex",
              alignItems:    "center",
              gap:           "0.75rem",
            }}>
              <div style={{
                flex:            1,
                border:          `1px solid ${T.blush10}`,
                backgroundColor: "rgba(63,13,18,0.25)",
                padding:         "0.5rem 0.75rem",
                fontFamily:      "system-ui",
                fontSize:        "11px",
                color:           T.blush20,
              }}>
                Message…
              </div>
              <div style={{
                width:           28,
                height:          28,
                border:          `1px solid ${T.crimson}`,
                backgroundColor: T.crimson08,
                display:         "flex",
                alignItems:      "center",
                justifyContent:  "center",
                flexShrink:      0,
              }}>
                <div style={{
                  width:       0,
                  height:      0,
                  borderTop:   "5px solid transparent",
                  borderBottom:"5px solid transparent",
                  borderLeft:  `7px solid ${T.crimson}`,
                  marginLeft:  2,
                }} />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </AbsoluteFill>
  );
};
