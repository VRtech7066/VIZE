import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
} from "remotion";

/**
 * Scene 5 — Brand Campaign Pipeline (frames 720-810, 3s)
 *
 * Direct port of src/app/dashboard/brand/page.tsx — the Kanban pipeline board.
 * Components ported exactly:
 *   - PipelineCard (article, 1.25rem padding, action-required accent bar)
 *   - ColumnHeader (flex, borderBottom blush10, diamond/filled indicator)
 *   - StatusBadge (inline-flex, diamond shape, mono label)
 *   - StatChip (value large, label mono uppercase)
 *   - Page h1: Cormorant italic "Campaign Pipeline"
 *
 * All colors, spacings, and border rules copied from brand/page.tsx lines 61-395.
 */

const T = {
  bordeaux:  "#3F0D12",
  blush:     "#FBE4E3",
  crimson:   "#D72638",
  blush08:   "rgba(251,228,227,0.08)",
  blush10:   "rgba(251,228,227,0.10)",
  blush15:   "rgba(251,228,227,0.15)",
  blush20:   "rgba(251,228,227,0.20)",
  blush28:   "rgba(251,228,227,0.28)",
  blush40:   "rgba(251,228,227,0.40)",
  blush55:   "rgba(251,228,227,0.55)",
  blush75:   "rgba(251,228,227,0.75)",
  crimson08: "rgba(215,38,56,0.08)",
  crimson20: "rgba(215,38,56,0.20)",
  crimson35: "rgba(215,38,56,0.35)",
} as const;

// Mono token from brand/page.tsx line 78-84
const mono: React.CSSProperties = {
  fontFamily:    "system-ui, ui-sans-serif",
  fontSize:      "9px",
  fontWeight:    700,
  letterSpacing: "0.24em",
  textTransform: "uppercase" as const,
};

// ── StatusBadge — exact from brand/page.tsx lines 180-209 ────────────────────

function StatusBadge({
  label, accent, actionRequired, isComplete,
}: { label: string; accent: string; actionRequired?: boolean; isComplete?: boolean }) {
  return (
    <div style={{
      display:         "inline-flex",
      alignItems:      "center",
      gap:             "0.375rem",
      padding:         "0.2rem 0.5rem",
      border:          `1px solid ${accent}`,
      backgroundColor: actionRequired ? T.crimson08 : "transparent",
    }}>
      <div style={{
        width:           4,
        height:          4,
        borderRadius:    isComplete ? "50%" : "0",
        backgroundColor: accent,
        transform:       isComplete ? "none" : "rotate(45deg)",
        flexShrink:      0,
      }} aria-hidden />
      <span style={{ ...mono, color: accent, fontSize: "7px", letterSpacing: "0.18em" }}>{label}</span>
    </div>
  );
}

// ── Diamond — from brand/page.tsx lines 164-177 ───────────────────────────────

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

// ── StatChip — exact from brand/page.tsx lines 668-704 ───────────────────────

function StatChip({ label, value, highlight = false }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.2rem" }}>
      <span style={{
        fontFamily:  "system-ui",
        fontSize:    "1.25rem",
        fontWeight:  600,
        color:       highlight ? T.crimson : T.blush55,
        lineHeight:  1,
      }}>
        {value}
      </span>
      <span style={{
        fontFamily:    "system-ui",
        fontSize:      "7px",
        fontWeight:    700,
        letterSpacing: "0.20em",
        textTransform: "uppercase" as const,
        color:         highlight ? T.crimson35 : T.blush20,
      }}>
        {label}
      </span>
    </div>
  );
}

// ── ColumnHeader — exact from brand/page.tsx lines 341-396 ───────────────────

function ColumnHeader({
  label, count, accent, actionRequired,
}: { label: string; count: number; accent: string; actionRequired: boolean }) {
  return (
    <div style={{
      display:        "flex",
      alignItems:     "center",
      justifyContent: "space-between",
      marginBottom:   "1rem",
      paddingBottom:  "0.75rem",
      borderBottom:   `1px solid ${T.blush10}`,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
        {actionRequired ? (
          <div aria-hidden style={{ width: 6, height: 6, backgroundColor: T.crimson, transform: "rotate(45deg)", flexShrink: 0 }} />
        ) : (
          <Diamond color={accent} />
        )}
        <span style={{ ...mono, color: accent, fontSize: "8px" }}>{label}</span>
      </div>
      <span style={{
        ...mono,
        fontSize:        "7px",
        color:           count > 0 ? accent : T.blush15,
        backgroundColor: count > 0 && actionRequired ? T.crimson08 : "transparent",
        border:          count > 0 && actionRequired ? `1px solid ${T.crimson20}` : "none",
        padding:         "0.15rem 0.375rem",
      }}>
        {count}
      </span>
    </div>
  );
}

// ── PipelineCard — exact from brand/page.tsx lines 212-337 ───────────────────

interface CardData {
  displayName:    string;
  niche:          string;
  engagementRate: number;
  platforms:      string[];
  updatedAt:      string;
  status:         string;
  statusLabel:    string;
  actionRequired: boolean;
  accent:         string;
  isComplete?:    boolean;
}

function PipelineCard({
  card, delay, frame, fps,
}: { card: CardData; delay: number; frame: number; fps: number }) {
  const p = spring({ frame: Math.max(0, frame - delay), fps, config: { stiffness: 100, damping: 20 } });
  const opacity    = interpolate(p, [0, 1], [0, 1]);
  const translateY = interpolate(p, [0, 1], [20, 0]);

  return (
    <article style={{
      border:          `1px solid ${card.actionRequired ? T.crimson20 : T.blush10}`,
      backgroundColor: card.actionRequired ? T.crimson08 : T.blush08,
      padding:         "1.25rem",
      display:         "flex",
      flexDirection:   "column",
      gap:             "0.875rem",
      position:        "relative",
      opacity,
      transform:       `translateY(${translateY}px)`,
    }}>
      {/* Action-required accent bar — exact from page.tsx lines 234-246 */}
      {card.actionRequired && (
        <div aria-hidden style={{
          position:        "absolute",
          top:             0, left: 0, right: 0,
          height:          "2px",
          backgroundColor: T.crimson,
        }} />
      )}

      {/* Card header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.75rem" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem", minWidth: 0 }}>
          <h3 style={{
            fontFamily:   "Georgia, 'Times New Roman', ui-serif",
            fontSize:     "1.05rem",
            fontStyle:    "italic",
            fontWeight:   400,
            color:        T.blush75,
            margin:       0,
            lineHeight:   1.25,
            overflow:     "hidden",
            textOverflow: "ellipsis",
            whiteSpace:   "nowrap",
          }}>
            {card.displayName}
          </h3>
          <span style={{ ...mono, color: T.blush28, fontSize: "7px" }}>{card.niche}</span>
        </div>
        <StatusBadge
          label={card.statusLabel}
          accent={card.accent}
          actionRequired={card.actionRequired}
          isComplete={card.isComplete}
        />
      </div>

      {/* Meta row */}
      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" as const }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.15rem" }}>
          <span style={{ ...mono, color: T.blush20, fontSize: "7px" }}>Engagement</span>
          <span style={{ fontFamily: "system-ui", fontSize: "11px", color: T.blush55 }}>
            {card.engagementRate.toFixed(1)}%
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.15rem" }}>
          <span style={{ ...mono, color: T.blush20, fontSize: "7px" }}>Platforms</span>
          <span style={{ fontFamily: "system-ui", fontSize: "11px", color: T.blush55 }}>
            {card.platforms.join(" · ")}
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.15rem" }}>
          <span style={{ ...mono, color: T.blush20, fontSize: "7px" }}>Updated</span>
          <span style={{ fontFamily: "system-ui", fontSize: "11px", color: T.blush40 }}>
            {card.updatedAt}
          </span>
        </div>
      </div>

      {/* Divider */}
      <div style={{ height: "1px", backgroundColor: card.actionRequired ? T.crimson20 : T.blush10 }} aria-hidden />

      {/* CTA — exact from page.tsx lines 317-335 */}
      <div style={{
        display:         "flex",
        alignItems:      "center",
        justifyContent:  "center",
        gap:             "0.5rem",
        padding:         "0.55rem 0",
        backgroundColor: card.actionRequired ? T.crimson : "transparent",
        border:          `1px solid ${card.actionRequired ? T.crimson : T.blush15}`,
        ...mono,
        color:           card.actionRequired ? T.blush : T.blush40,
        fontSize:        "8px",
      }}>
        {card.actionRequired ? "Review Draft ✦" : "Go to Deal Room →"}
      </div>
    </article>
  );
}

// ── Column data ───────────────────────────────────────────────────────────────

const COLUMNS = [
  {
    id:             "pending",
    label:          "Awaiting Response",
    accent:         T.blush20,
    actionRequired: false,
    cards: [
      { displayName: "Creator #4F8A", niche: "Gaming", engagementRate: 9.1, platforms: ["YouTube"], updatedAt: "2026.07.20", status: "PENDING", statusLabel: "Pending", actionRequired: false, accent: T.blush20, isComplete: false },
    ],
  },
  {
    id:             "production",
    label:          "In Production",
    accent:         T.blush40,
    actionRequired: false,
    cards: [
      { displayName: "Mira Patel", niche: "Dev / Tech", engagementRate: 11.4, platforms: ["Instagram", "YouTube"], updatedAt: "2026.07.21", status: "ACCEPTED", statusLabel: "Accepted", actionRequired: false, accent: T.blush40, isComplete: false },
      { displayName: "Lux Editorial", niche: "Fashion", engagementRate: 6.6, platforms: ["Instagram"], updatedAt: "2026.07.19", status: "REVISION_REQUESTED", statusLabel: "Revision Sent", actionRequired: false, accent: T.blush40, isComplete: false },
    ],
  },
  {
    id:             "review",
    label:          "Ready for Review",
    accent:         T.crimson,
    actionRequired: true,
    cards: [
      { displayName: "Creator #7AE2", niche: "Lifestyle", engagementRate: 7.2, platforms: ["Instagram"], updatedAt: "2026.07.21", status: "DRAFT_REVIEW", statusLabel: "Draft Ready", actionRequired: true, accent: T.crimson, isComplete: false },
    ],
  },
  {
    id:             "completed",
    label:          "Final Assets",
    accent:         T.blush20,
    actionRequired: false,
    cards: [
      { displayName: "Tech Daily", niche: "Technology", engagementRate: 9.8, platforms: ["YouTube"], updatedAt: "2026.07.18", status: "COMPLETED", statusLabel: "Completed", actionRequired: false, accent: T.blush20, isComplete: true },
    ],
  },
];

export const BrandDashboard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Cinematic pull back / slow reveal — start zoomed in, scale out to full dashboard
  const revealP = spring({ frame, fps, config: { stiffness: 10, damping: 48, mass: 2.5 }, durationInFrames: 90 });
  const scale = interpolate(revealP, [0, 1], [1.28, 1.0]);
  const yShift = interpolate(revealP, [0, 1], [80, 0]);

  // Page header
  const headerP   = spring({ frame, fps, config: { stiffness: 90, damping: 18 } });
  const headerOp  = interpolate(headerP, [0, 1], [0, 1]);
  const headerY   = interpolate(headerP, [0, 1], [20, 0]);

  // Ambient pulse
  const glowPulse = Math.sin((frame / fps) * Math.PI * 0.7) * 0.5 + 0.5;

  return (
    <AbsoluteFill style={{ backgroundColor: T.bordeaux, overflow: "hidden" }}>
      <div style={{
        position:   "absolute",
        inset:      0,
        background: `radial-gradient(ellipse 800px 400px at 50% 30%, rgba(215,38,56,${0.06 + glowPulse * 0.05}) 0%, transparent 60%)`,
        pointerEvents: "none",
      }} />

      {/* Zoom/reveal wrapper */}
      <div style={{
        position:        "absolute",
        inset:           0,
        transform:       `scale(${scale}) translateY(${yShift}px)`,
        transformOrigin: "center 30%",
        padding:         "2.5rem 3rem",
        overflow:        "hidden",
        maxWidth:        "90rem",
        margin:          "0 auto",
        width:           "100%",
      }}>
        {/* ── Page header — exact from brand/page.tsx lines 516-549 ── */}
        <div style={{
          display:        "flex",
          alignItems:     "flex-end",
          justifyContent: "space-between",
          marginBottom:   "2.5rem",
          opacity:        headerOp,
          transform:      `translateY(${headerY}px)`,
        }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <p style={{ ...mono, color: T.blush20, fontSize: "8px" }}>Brand Studio</p>
            <h1 style={{
              fontFamily:  "Georgia, 'Times New Roman', ui-serif",
              fontSize:    "2.5rem",
              fontWeight:  400,
              fontStyle:   "italic",
              color:       T.blush,
              lineHeight:  1.15,
              margin:      0,
            }}>
              Campaign Pipeline
            </h1>
          </div>

          {/* StatChips row — exact from page.tsx lines 537-548 */}
          <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
            <StatChip label="Active"     value={3} />
            <StatChip label="For Review" value={1} highlight />
            <StatChip label="Completed"  value={1} />
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: "1px", backgroundColor: T.blush10, marginBottom: "2rem" }} aria-hidden />

        {/* ── Kanban 4-column grid — exact from page.tsx lines 632-660 ── */}
        <div style={{
          display:             "grid",
          gridTemplateColumns: "1fr 1fr 1fr 1fr",
          gap:                 "1.5rem",
        }}>
          {COLUMNS.map((col, ci) => (
            <section key={col.id}>
              <ColumnHeader
                label={col.label}
                count={col.cards.length}
                accent={col.accent}
                actionRequired={col.actionRequired}
              />
              <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
                {col.cards.map((card, ki) => (
                  <PipelineCard
                    key={card.displayName}
                    card={card}
                    delay={ci * 10 + ki * 8}
                    frame={frame}
                    fps={fps}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Kinetic text overlay — bottom */}
        {frame >= 55 && (() => {
          const textP = spring({ frame: Math.max(0, frame - 55), fps, config: { stiffness: 80, damping: 18 } });
          const textOp = interpolate(textP, [0, 1], [0, 1]);
          const textY  = interpolate(textP, [0, 1], [12, 0]);
          return (
            <div style={{
              position:  "absolute",
              bottom:    32,
              left:      0, right: 0,
              opacity:   textOp,
              transform: `translateY(${textY}px)`,
              textAlign: "center",
            }}>
              <p style={{
                fontFamily:  "Georgia, 'Times New Roman', ui-serif",
                fontSize:    "22px",
                fontStyle:   "italic",
                color:       T.blush40,
              }}>
                Scale{" "}
                <span style={{ color: T.crimson, fontStyle: "italic" }}>on purpose.</span>
              </p>
            </div>
          );
        })()}
      </div>
    </AbsoluteFill>
  );
};
