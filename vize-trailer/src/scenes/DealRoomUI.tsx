import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
} from "remotion";

/**
 * Scene 2 — Inbound Deal Feed (frames 120-270)
 *
 * Direct port of src/components/inbox/ProposalCard.tsx +
 * src/app/dashboard/creator/page.tsx.
 *
 * Exact inline styles preserved from real components:
 *   - article: rgba(63,13,18,0.35) bg, 1px solid blush10, 1.75rem padding
 *   - Crimson diamond: 6×6 rotate(45deg)
 *   - h2: Cormorant Garamond italic 1.35rem blush75
 *   - Meta row: 11px Jakarta blush55
 *   - Brief: borderLeft 2px solid blush10, paddingLeft 0.875rem
 *   - Action buttons: ghost (blush15 border) + solid crimson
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
  blush55:   "rgba(251,228,227,0.55)",
  blush75:   "rgba(251,228,227,0.75)",
  crimson08: "rgba(215,38,56,0.08)",
  crimson20: "rgba(215,38,56,0.20)",
} as const;

const mono: React.CSSProperties = {
  fontFamily:    "system-ui, ui-sans-serif",
  fontSize:      "9px",
  fontWeight:    700,
  letterSpacing: "0.24em",
  textTransform: "uppercase" as const,
};

// ── ProposalCard — exact port of src/components/inbox/ProposalCard.tsx ──────

interface ProposalCardData {
  brandName:      string;
  industry:       string;
  targetAudience: string;
  brief:          string;
  receivedAt:     string;
}

const StaticProposalCard: React.FC<{
  data:  ProposalCardData;
  delay: number;
  frame: number;
  fps:   number;
}> = ({ data, delay, frame, fps }) => {
  const p = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { stiffness: 100, damping: 20, mass: 0.9 },
  });
  const opacity    = interpolate(p, [0, 1], [0, 1]);
  const translateY = interpolate(p, [0, 1], [24, 0]);

  return (
    <article
      style={{
        backgroundColor: "rgba(63,13,18,0.35)",
        border:          `1px solid ${T.blush10}`,
        padding:         "1.75rem",
        display:         "flex",
        flexDirection:   "column",
        gap:             "1.25rem",
        opacity,
        transform:       `translateY(${translateY}px)`,
      }}
    >
      {/* Header row — exact from ProposalCard.tsx lines 129-168 */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "1rem" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
          {/* Incoming label */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <div
              aria-hidden
              style={{
                width:           6,
                height:          6,
                backgroundColor: T.crimson,
                transform:       "rotate(45deg)",
                flexShrink:      0,
              }}
            />
            <span style={{ ...mono, color: T.crimson, fontSize: "8px" }}>
              Inbound Proposal
            </span>
          </div>
          {/* Brand name — Cormorant Garamond italic 1.35rem blush75 */}
          <h2
            style={{
              fontFamily:  "Georgia, 'Times New Roman', ui-serif",
              fontSize:    "1.35rem",
              fontWeight:  400,
              fontStyle:   "italic",
              color:       T.blush75,
              lineHeight:  1.2,
              margin:      0,
            }}
          >
            {data.brandName}
          </h2>
        </div>
        <span style={{ ...mono, color: T.blush20, fontSize: "8px", flexShrink: 0, paddingTop: "0.25rem" }}>
          {data.receivedAt}
        </span>
      </div>

      {/* Meta row */}
      <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" as const }}>
        {[["Industry", data.industry], ["Target Audience", data.targetAudience]].map(([label, val]) => (
          <div key={label} style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            <span style={{ ...mono, color: T.blush20, fontSize: "7px" }}>{label}</span>
            <span style={{
              fontFamily:    "system-ui, ui-sans-serif",
              fontSize:      "11px",
              color:         T.blush55,
              letterSpacing: "0.04em",
            }}>
              {val}
            </span>
          </div>
        ))}
      </div>

      {/* Brief — exact borderLeft style from ProposalCard.tsx lines 213-236 */}
      <div style={{ borderLeft: `2px solid ${T.blush10}`, paddingLeft: "0.875rem" }}>
        <p style={{ ...mono, color: T.blush20, fontSize: "7px", marginBottom: "0.375rem" }}>
          Campaign Brief
        </p>
        <p style={{
          fontFamily:  "system-ui, ui-sans-serif",
          fontSize:    "12px",
          lineHeight:  1.65,
          color:       T.blush40,
          letterSpacing:"0.02em",
        }}>
          {data.brief}
        </p>
      </div>

      {/* Divider */}
      <div style={{ height: "1px", backgroundColor: T.blush10 }} aria-hidden />

      {/* Action buttons — exact from ProposalCard.tsx lines 249-311 */}
      <div style={{ display: "flex", gap: "0.75rem" }}>
        <div style={{
          flex:            1,
          backgroundColor: "transparent",
          border:          `1px solid ${T.blush15}`,
          padding:         "0.625rem 0",
          display:         "flex",
          alignItems:      "center",
          justifyContent:  "center",
          ...mono,
          color:           T.blush28,
        }}>
          Decline
        </div>
        <div style={{
          flex:            2,
          backgroundColor: T.crimson,
          border:          `1px solid ${T.crimson}`,
          padding:         "0.625rem 0",
          display:         "flex",
          alignItems:      "center",
          justifyContent:  "center",
          ...mono,
          color:           T.blush,
        }}>
          Accept &amp; Open Deal Room
        </div>
      </div>
    </article>
  );
};

// ── Sidebar — from creator/page.tsx StatRow + layout ─────────────────────────

const SidebarStatRow: React.FC<{ label: string; value: string; highlight?: boolean }> = ({
  label, value, highlight = false,
}) => (
  <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
    <span style={{ ...mono, color: T.blush20, fontSize: "7px" }}>{label}</span>
    <span style={{
      fontFamily:  "system-ui, ui-sans-serif",
      fontSize:    "12px",
      letterSpacing:"0.03em",
      color:       highlight ? T.crimson : T.blush55,
      fontWeight:  highlight ? 600 : 400,
    }}>
      {value}
    </span>
  </div>
);

// ── Proposals data ─────────────────────────────────────────────────────────────

const PROPOSALS: ProposalCardData[] = [
  {
    brandName:      "Obsidian Skincare",
    industry:       "Beauty & Wellness",
    targetAudience: "Women 22–34",
    brief:          "We're launching our Midnight Serum line and want an authentic 60s integration showcasing the evening routine. Dark, editorial, aspirational.",
    receivedAt:     "2026.07.21",
  },
  {
    brandName:      "Terrain Outerwear",
    industry:       "Activewear",
    targetAudience: "Outdoor enthusiasts 25–40",
    brief:          "Dedicated product video with usage rights for digital. Focus on the Cascade Shell waterproof jacket in natural environments.",
    receivedAt:     "2026.07.19",
  },
];

// ── Main scene ────────────────────────────────────────────────────────────────

export const DealRoomUI: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Page header entrance
  const headerP = spring({ frame, fps, config: { stiffness: 90, damping: 18 } });
  const headerOpacity = interpolate(headerP, [0, 1], [0, 1]);
  const headerY       = interpolate(headerP, [0, 1], [20, 0]);

  // Cinematic push-in dolly zoom — exactly 1.0 → 1.18, centred on proposal list
  const zoomP = spring({ frame, fps, config: { stiffness: 12, damping: 48, mass: 2 }, durationInFrames: 150 });
  const scale = interpolate(zoomP, [0, 1], [1.0, 1.18]);
  const yShift = interpolate(zoomP, [0, 1], [0, -30]);

  // Pending count badge pulse
  const glowPulse = Math.sin((frame / fps) * Math.PI * 0.8) * 0.5 + 0.5;

  // Banner — from creator/page.tsx bottom copy — enters frame 100
  const bannerP = spring({ frame: Math.max(0, frame - 100), fps, config: { stiffness: 80, damping: 18 } });
  const bannerOpacity = interpolate(bannerP, [0, 1], [0, 1]);
  const bannerY       = interpolate(bannerP, [0, 1], [16, 0]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: T.bordeaux,
        overflow:        "hidden",
      }}
    >
      {/* Ambient glow */}
      <div style={{
        position:   "absolute",
        inset:      0,
        background: `radial-gradient(ellipse 900px 500px at 50% 44%, rgba(215,38,56,${0.07 + glowPulse * 0.05}) 0%, transparent 65%)`,
        pointerEvents:"none",
      }} />

      {/* Camera zoom wrapper */}
      <div
        style={{
          position:        "absolute",
          inset:           0,
          transform:       `scale(${scale}) translateY(${yShift}px)`,
          transformOrigin: "center 40%",
        }}
      >
        {/* ── Two-column grid: proposals + sidebar — mirrors creator/page.tsx layout ── */}
        <div style={{
          display:   "grid",
          gridTemplateColumns: "1fr 20rem",
          gap:       "2rem",
          padding:   "2.5rem",
          maxWidth:  "80rem",
          margin:    "0 auto",
          height:    "100%",
        }}>

          {/* ── Left: proposal list ── */}
          <section>
            {/* Page header — mirrors creator/page.tsx h1 */}
            <div style={{
              opacity:       headerOpacity,
              transform:     `translateY(${headerY}px)`,
              display:       "flex",
              alignItems:    "flex-end",
              justifyContent:"space-between",
              marginBottom:  "2.5rem",
            }}>
              <div>
                <p style={{ ...mono, color: T.blush20, fontSize: "8px", marginBottom: "0.5rem" }}>
                  Creator Hub
                </p>
                <h1 style={{
                  fontFamily:  "Georgia, 'Times New Roman', ui-serif",
                  fontSize:    "2.5rem",
                  fontWeight:  400,
                  fontStyle:   "italic",
                  color:       T.blush,
                  lineHeight:  1.15,
                  margin:      0,
                }}>
                  Inbound Proposals
                </h1>
              </div>

              {/* Pending badge */}
              <div style={{
                display:         "flex",
                alignItems:      "center",
                gap:             "0.625rem",
                padding:         "0.5rem 1rem",
                border:          `1px solid ${T.crimson}`,
                backgroundColor: `rgba(215,38,56,${0.08 + glowPulse * 0.04})`,
              }}>
                <div style={{
                  width:           6,
                  height:          6,
                  borderRadius:    "50%",
                  backgroundColor: T.crimson,
                  flexShrink:      0,
                }} />
                <span style={{ ...mono, color: T.crimson }}>
                  2 pending
                </span>
              </div>
            </div>

            {/* Divider */}
            <div style={{ height: "1px", backgroundColor: T.blush10, marginBottom: "2rem" }} aria-hidden />

            {/* Proposal cards */}
            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              {PROPOSALS.map((p, i) => (
                <StaticProposalCard
                  key={p.brandName}
                  data={p}
                  delay={i * 18}
                  frame={frame}
                  fps={fps}
                />
              ))}
            </div>
          </section>

          {/* ── Right: sticky sidebar — mirrors creator/page.tsx aside ── */}
          <aside style={{ height: "fit-content" }}>
            <div style={{
              border:          `1px solid ${T.blush10}`,
              backgroundColor: "rgba(63,13,18,0.25)",
              padding:         "1.5rem",
              display:         "flex",
              flexDirection:   "column",
              gap:             "1.25rem",
            }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <p style={{ ...mono, color: T.blush28, fontSize: "8px" }}>Your Profile</p>
                {/* Verified badge */}
                <div style={{
                  display:         "flex",
                  alignItems:      "center",
                  gap:             "0.375rem",
                  backgroundColor: T.crimson08,
                  border:          `1px solid ${T.crimson}`,
                  padding:         "0.25rem 0.5rem",
                }}>
                  <div aria-hidden style={{ width: 5, height: 5, backgroundColor: T.crimson, transform: "rotate(45deg)" }} />
                  <span style={{ ...mono, color: T.crimson, fontSize: "7px" }}>Verified</span>
                </div>
              </div>
              <SidebarStatRow label="Niche"       value="Lifestyle & Beauty" />
              <SidebarStatRow label="Followers"   value="284K" />
              <SidebarStatRow label="Engagement"  value="7.2%"  highlight />
              <SidebarStatRow label="Min Rate"    value="₹50K" highlight />
              <SidebarStatRow label="Platforms"   value="Instagram · YouTube" />
              <div style={{ height: "1px", backgroundColor: T.blush10 }} aria-hidden />
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <div aria-hidden style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: T.crimson, flexShrink: 0 }} />
                <span style={{ ...mono, color: T.blush28, fontSize: "7px" }}>
                  Profile live &amp; searchable
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* ── Bottom kinetic text overlay — "All your deal flow." ── */}
      <div style={{
        position:        "absolute",
        bottom:          48,
        left:            0,
        right:           0,
        opacity:         bannerOpacity,
        transform:       `translateY(${bannerY}px)`,
        display:         "flex",
        flexDirection:   "column",
        alignItems:      "center",
        gap:             "0.5rem",
        textAlign:       "center",
        padding:         "1rem 2rem",
        backgroundColor: T.crimson08,
        borderTop:       `1px solid ${T.crimson20}`,
      }}>
        <span style={{ ...mono, color: T.crimson, fontSize: "8px" }}>✦ System</span>
        <p style={{
          fontFamily:  "Georgia, 'Times New Roman', ui-serif",
          fontSize:    "20px",
          fontStyle:   "italic",
          color:       T.blush75,
          lineHeight:  1.4,
        }}>
          All your deal flow, centralized. Zero DM negotiation.
        </p>
      </div>
    </AbsoluteFill>
  );
};
