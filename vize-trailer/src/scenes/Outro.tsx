import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
} from "remotion";

/**
 * Scene 6 — Outro & Brand Sign-Off (frames 810-900, 3s)
 *
 * Design language stays locked to the Bordeaux/Blush/Crimson system:
 *   - Black fade-in (not Bordeaux — brand sign-offs go to true black)
 *   - "Vize" in Cormorant Garamond italic (the same font as the deal room h2)
 *   - 1px solid borders only (no glassmorphism)
 *   - Mono labels, rotating diamond indicators
 *   - Tagline matches the voice of ProposalCard system copy
 */

const T = {
  bordeaux:  "#3F0D12",
  blush:     "#FBE4E3",
  crimson:   "#D72638",
  blush10:   "rgba(251,228,227,0.10)",
  blush15:   "rgba(251,228,227,0.15)",
  blush20:   "rgba(251,228,227,0.20)",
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

export const Outro: React.FC<{ logo: string }> = ({ logo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Black fade-in — 0-18 frames
  const blackIn = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" });

  // Logo spring — starts frame 20 (Cormorant italic, matching deal-room h1/h2)
  const logoP     = spring({ frame: Math.max(0, frame - 20), fps, config: { stiffness: 65, damping: 20, mass: 1.1 }, durationInFrames: 50 });
  const logoScale = interpolate(logoP, [0, 1], [0.58, 1.0]);
  const logoOp    = interpolate(logoP, [0, 0.2, 1], [0, 1, 1]);

  // Ambient aura — slow breathe after logo settles (frame 50)
  const auraPulse = Math.sin(Math.max(0, (frame - 50) / fps) * Math.PI * 1.3) * 0.5 + 0.5;

  // Growing 1px rule — matches deal-room 1px border language
  const ruleW = interpolate(logoP, [0, 1], [0, 220]);

  // Tagline — frame 58
  const tagP   = spring({ frame: Math.max(0, frame - 58), fps, config: { stiffness: 90, damping: 20 } });
  const tagOp  = interpolate(tagP, [0, 1], [0, 1]);
  const tagY   = interpolate(tagP, [0, 1], [14, 0]);

  // SYSTEM_EVENT card format for the bottom — frame 72
  const sysP   = spring({ frame: Math.max(0, frame - 72), fps, config: { stiffness: 80, damping: 18 } });
  const sysOp  = interpolate(sysP, [0, 1], [0, 1]);
  const sysY   = interpolate(sysP, [0, 1], [10, 0]);

  // Rotating diamond ring — 4 diamonds at corners (matching brand/page.tsx concentric diamonds)
  const diamondRing = [0, 90, 180, 270].map((angle) => {
    const rad = (angle * Math.PI) / 180;
    const r = interpolate(logoP, [0, 1], [0, 180]);
    return { x: Math.cos(rad) * r, y: Math.sin(rad) * r };
  });

  // Final fade — last 12 frames
  const holdFade = interpolate(frame, [78, 90], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      {/* Black overlay fades in */}
      <div style={{ position: "absolute", inset: 0, backgroundColor: "#000", opacity: blackIn }} />

      {/* Ambient crimson aura — same radial pattern as hook scene */}
      <div style={{
        position:      "absolute",
        top:           "50%",
        left:          "50%",
        transform:     "translate(-50%, -50%)",
        width:         640,
        height:        320,
        background:    `radial-gradient(ellipse at center, rgba(215,38,56,${0.12 + auraPulse * 0.14}) 0%, rgba(63,13,18,${0.08 + auraPulse * 0.06}) 50%, transparent 72%)`,
        pointerEvents: "none",
        opacity:       logoOp,
      }} />

      {/* Diamond ring — 4 diamonds orbiting the logo */}
      {diamondRing.map(({ x, y }, i) => (
        <div key={i} aria-hidden style={{
          position:        "absolute",
          top:             "50%",
          left:            "50%",
          transform:       `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(45deg)`,
          width:           6,
          height:          6,
          border:          `1px solid ${T.crimson20}`,
          opacity:         logoOp * 0.7,
        }} />
      ))}

      {/* Main content */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, opacity: holdFade, position: "relative", zIndex: 1 }}>

        {/* ── Logo — Cormorant Garamond italic, exact weight from deal-room h1 ── */}
        <div style={{
          opacity:        logoOp,
          transform:      `scale(${logoScale})`,
          transformOrigin:"center center",
          display:        "flex",
          flexDirection:  "column",
          alignItems:     "center",
          gap:            12,
        }}>
          <div style={{
            fontFamily:  "Georgia, 'Times New Roman', ui-serif",
            fontSize:    140,
            fontWeight:  400,
            fontStyle:   "italic",
            color:       T.blush,
            letterSpacing:"0.02em",
            lineHeight:  1.0,
          }}>
            {logo}
          </div>

          {/* 1px rule — matches the deal-room's borderBottom: `1px solid ${T.blush10}` */}
          <div style={{ width: ruleW, height: 1, backgroundColor: T.crimson, opacity: 0.7 }} aria-hidden />
        </div>

        {/* ── Tagline — Cormorant italic + SYSTEM_EVENT crimson highlight ── */}
        <div style={{ opacity: tagOp, transform: `translateY(${tagY}px)`, textAlign: "center" }}>
          <span style={{
            fontFamily:  "Georgia, 'Times New Roman', ui-serif",
            fontSize:    28,
            fontStyle:   "italic",
            fontWeight:  400,
            color:       T.blush40,
          }}>
            Work fast,{" "}
          </span>
          <span style={{
            fontFamily:  "Georgia, 'Times New Roman', ui-serif",
            fontSize:    28,
            fontStyle:   "italic",
            fontWeight:  400,
            color:       T.crimson,
          }}>
            deal direct.
          </span>
        </div>

        {/* ── SYSTEM_EVENT card — exact markup from page.tsx ── */}
        <div style={{
          opacity:         sysOp,
          transform:       `translateY(${sysY}px)`,
          marginTop:       8,
          display:         "flex",
          flexDirection:   "column",
          alignItems:      "center",
          gap:             "0.35rem",
          padding:         "0.75rem 1.75rem",
          backgroundColor: T.crimson08,
          border:          `1px solid ${T.crimson20}`,
          textAlign:       "center",
        }}>
          <span style={{ ...mono, color: T.crimson, fontSize: "8px", letterSpacing: "0.20em" }}>
            ✦ SYSTEM
          </span>
          <p style={{
            fontFamily:  "system-ui",
            fontSize:    "14px",
            letterSpacing:"0.06em",
            color:       T.blush40,
            margin:      0,
          }}>
            vize.ai
          </p>
        </div>

      </div>
    </AbsoluteFill>
  );
};
