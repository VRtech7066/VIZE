import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
} from "remotion";

/**
 * Scene 1 — The Hook (frames 0-120)
 *
 * Exact Vize design tokens extracted from deal-room/[connectionId]/page.tsx:
 *   #3F0D12  Bordeaux — background
 *   #FBE4E3  Blush    — primary text
 *   #D72638  Crimson  — accents / highlights
 *   monoLabel: Jakarta 9px 700 tracking-[0.26em] uppercase
 *   Cormorant Garamond italic for editorial display
 *   NO rounded corners. NO glassmorphism. 1px solid borders only.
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

export const TheHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Subtle ambient crimson breathe — extracted from globals.css @keyframes drift pattern
  const ambientPulse = Math.sin((frame / fps) * Math.PI * 0.65) * 0.5 + 0.5;

  // Vize Studio eyebrow — enters first (frame 5)
  const eyebrowP = spring({ frame: Math.max(0, frame - 5), fps, config: { stiffness: 140, damping: 22 } });
  const eyebrowOpacity = interpolate(eyebrowP, [0, 1], [0, 1]);
  const eyebrowX       = interpolate(eyebrowP, [0, 1], [-20, 0]);

  // Crimson diamond indicator (matches SystemEventCard diamond in the real page)
  const diamondP = spring({ frame: Math.max(0, frame - 12), fps, config: { stiffness: 180, damping: 24 } });
  const diamondScale = interpolate(diamondP, [0, 1], [0, 1]);

  // Line 1: "Stop negotiating" — enters frame 18
  const line1 = spring({ frame: Math.max(0, frame - 18), fps, config: { stiffness: 130, damping: 20, mass: 0.85 } });
  const line1Opacity = interpolate(line1, [0, 1], [0, 1]);
  const line1Y       = interpolate(line1, [0, 1], [32, 0]);
  const line1Scale   = interpolate(line1, [0, 1], [0.90, 1]);

  // Line 2: "in the DMs." — enters frame 38, crimson
  const line2 = spring({ frame: Math.max(0, frame - 38), fps, config: { stiffness: 110, damping: 18, mass: 0.95 } });
  const line2Opacity = interpolate(line2, [0, 1], [0, 1]);
  const line2Y       = interpolate(line2, [0, 1], [32, 0]);

  // Growing 1px border rule (matches the 1px borders throughout the real UI)
  const ruleWidth = interpolate(line2, [0, 1], [0, 280]);

  // Subtext — Cormorant italic style matching the page's editorial copy (frame 60)
  const subP = spring({ frame: Math.max(0, frame - 60), fps, config: { stiffness: 90, damping: 20 } });
  const subOpacity = interpolate(subP, [0, 1], [0, 1]);
  const subY       = interpolate(subP, [0, 1], [14, 0]);

  // System event card (SYSTEM_EVENT style from TextMessageRow) — enters frame 85
  const sysP = spring({ frame: Math.max(0, frame - 85), fps, config: { stiffness: 80, damping: 18 } });
  const sysOpacity = interpolate(sysP, [0, 1], [0, 1]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: T.bordeaux,
        display:         "flex",
        flexDirection:   "column",
        alignItems:      "center",
        justifyContent:  "center",
        overflow:        "hidden",
      }}
    >
      {/* Ambient crimson radial — subtle, matches the #3F0D12 → dark gradient in real page */}
      <div style={{
        position:   "absolute",
        inset:      0,
        background: `radial-gradient(ellipse 800px 500px at 50% 46%, rgba(215,38,56,${0.08 + ambientPulse * 0.08}) 0%, transparent 65%)`,
        pointerEvents: "none",
      }} />

      {/* Architectural grid — same subtle opacity used in the real landing hero */}
      <div style={{
        position:   "absolute",
        inset:      0,
        backgroundImage:
          `linear-gradient(${T.blush10} 1px, transparent 1px),` +
          `linear-gradient(90deg, ${T.blush10} 1px, transparent 1px)`,
        backgroundSize: "80px 80px",
        opacity:        0.30,
        pointerEvents:  "none",
      }} />

      {/* ── Top-left studio mark — matches the "Vize Studio" mono label in the sidebar ── */}
      <div style={{
        position:  "absolute",
        top:       48,
        left:      60,
        opacity:   eyebrowOpacity,
        transform: `translateX(${eyebrowX}px)`,
      }}>
        <p style={{ ...mono, color: T.blush28, fontSize: "8px" }}>Vize Studio</p>
      </div>

      {/* ── Main text block ── */}
      <div style={{
        display:        "flex",
        flexDirection:  "column",
        alignItems:     "center",
        gap:            0,
        textAlign:      "center",
        position:       "relative",
      }}>

        {/* Crimson diamond — exact 6×6 rotate(45deg) from SystemEventCard */}
        <div style={{
          width:           diamondScale > 0.5 ? 8 : 0,
          height:          diamondScale > 0.5 ? 8 : 0,
          backgroundColor: T.crimson,
          transform:       `rotate(45deg) scale(${diamondScale})`,
          marginBottom:    20,
        }} aria-hidden />

        {/* Line 1 */}
        <div style={{
          opacity:        line1Opacity,
          transform:      `translateY(${line1Y}px) scale(${line1Scale})`,
          fontSize:       108,
          fontWeight:     700,
          fontFamily:     "Georgia, 'Times New Roman', ui-serif",
          fontStyle:      "italic",
          color:          T.blush,
          letterSpacing:  "-0.01em",
          lineHeight:     1.05,
          transformOrigin:"center",
        }}>
          Stop negotiating
        </div>

        {/* Line 2 — crimson, same Cormorant italic display font */}
        <div style={{
          opacity:       line2Opacity,
          transform:     `translateY(${line2Y}px)`,
          fontSize:      108,
          fontWeight:    700,
          fontFamily:    "Georgia, 'Times New Roman', ui-serif",
          fontStyle:     "italic",
          color:         T.crimson,
          letterSpacing: "-0.01em",
          lineHeight:    1.05,
        }}>
          in the DMs.
        </div>

        {/* 1px rule — matches the borderBottom: `1px solid ${T.blush10}` dividers in page */}
        <div style={{
          width:           ruleWidth,
          height:          1,
          backgroundColor: T.blush10,
          marginTop:       24,
        }} aria-hidden />

        {/* Subtext — Cormorant italic style matching PendingView editorial copy */}
        <div style={{
          opacity:       subOpacity,
          transform:     `translateY(${subY}px)`,
          marginTop:     20,
          fontFamily:    "Georgia, 'Times New Roman', ui-serif",
          fontSize:      "22px",
          fontStyle:     "italic",
          fontWeight:    400,
          color:         T.blush40,
          letterSpacing: "0.01em",
        }}>
          A system built for creator deals.
        </div>
      </div>

      {/* ── SYSTEM_EVENT card — direct port of SystemEventCard from page.tsx ── */}
      <div style={{
        position:  "absolute",
        bottom:    50,
        left:      "50%",
        transform: `translateX(-50%)`,
        opacity:   sysOpacity,
        width:     480,
        display:         "flex",
        flexDirection:   "column",
        alignItems:      "center",
        gap:             "0.35rem",
        padding:         "0.75rem 1rem",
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
        }}>
          Proposal accepted. Deal Room is now open.
        </p>
        <span style={{ ...mono, color: T.blush20, fontSize: "7px", letterSpacing: "0.14em" }}>
          2026.07.21 14:22
        </span>
      </div>
    </AbsoluteFill>
  );
};
