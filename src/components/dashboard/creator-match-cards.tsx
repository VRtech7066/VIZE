"use client";
/**
 * components/dashboard/creator-match-cards.tsx
 * ─────────────────────────────────────────────────────────────────────
 * Client component — renders the sorted list of AlignmentBlueprints
 * as premium Soft Blush stationery cards on a Deep Bordeaux desk.
 *
 * Design rules (strict):
 *   No rounded corners. No shadows. No glassmorphism.
 *   Editorial: flat crimson left-border cards, sharp CTAs, SVG score ring.
 *
 * Props:
 *   blueprints  — array from GET /api/v1/engine/blueprints/{brandId}
 *   brandId     — needed to form proposal hrefs
 * ─────────────────────────────────────────────────────────────────────
 */

import { motion } from "framer-motion";
import Link from "next/link";
import type { BlueprintRow, DimensionBreakdown, ScoreBreakdown } from "@/types/blueprint";

// ── Score Ring ────────────────────────────────────────────────────────────────
function ScoreRing({ score, index }: { score: number; index: number }) {
  const r      = 44;
  const circ   = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;

  // Colour semantics: >75 crimson, 50–75 muted burgundy, <50 faded
  const arcColor =
    score >= 75 ? "#D72638"
    : score >= 50 ? "#8B1A28"
    : "rgba(63,13,18,0.30)";

  return (
    <div className="relative flex-shrink-0" style={{ width: 100, height: 100 }}>
      <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%", transform: "rotate(-90deg)" }}>
        {/* Track */}
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(63,13,18,0.10)" strokeWidth="5" />
        {/* Arc */}
        <motion.circle
          cx="50" cy="50" r={r}
          fill="none"
          stroke={arcColor}
          strokeWidth="5"
          strokeLinecap="square"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.4, ease: "easeOut", delay: 0.2 + index * 0.1 }}
        />
      </svg>
      {/* Score label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 + index * 0.1 }}
          style={{
            fontFamily: "var(--font-cormorant)",
            fontSize: "1.5rem",
            fontWeight: 600,
            color: "#3F0D12",
            lineHeight: 1,
          }}
        >
          {score}
        </motion.span>
        <span
          style={{
            fontFamily: "var(--font-jakarta)",
            fontSize: "8px",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "rgba(63,13,18,0.40)",
          }}
        >
          /100
        </span>
      </div>
    </div>
  );
}

// ── Score breakdown badge (crimson left-border) ───────────────────────────────
function BreakdownBadge({
  label,
  dim,
  delay,
}: {
  label: string;
  dim: DimensionBreakdown;
  delay: number;
}) {
  const pct = Math.round((dim.awarded / dim.max) * 100);
  const full = dim.awarded === dim.max;

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.35 }}
      style={{
        borderLeft: `2px solid ${full ? "#D72638" : "rgba(63,13,18,0.18)"}`,
        paddingLeft: "0.625rem",
        marginBottom: "0.5rem",
      }}
    >
      <div className="flex items-center justify-between gap-4">
        <p
          style={{
            fontFamily: "var(--font-jakarta)",
            fontSize: "9px",
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: full ? "#D72638" : "rgba(63,13,18,0.45)",
            fontWeight: 600,
          }}
        >
          {label}
        </p>
        <span
          style={{
            fontFamily: "var(--font-jakarta)",
            fontSize: "10px",
            fontWeight: 700,
            color: "#3F0D12",
          }}
        >
          {dim.awarded}<span style={{ color: "rgba(63,13,18,0.30)" }}>/{dim.max}</span>
        </span>
      </div>
      <p
        style={{
          fontFamily: "var(--font-jakarta)",
          fontSize: "10px",
          color: "rgba(63,13,18,0.52)",
          lineHeight: 1.55,
          marginTop: "0.2rem",
        }}
      >
        {dim.reasoning}
      </p>
    </motion.div>
  );
}

// ── Status pill ───────────────────────────────────────────────────────────────
function StatusPill({ status }: { status: string }) {
  const map: Record<string, { label: string; color: string }> = {
    PENDING:    { label: "Pending Review", color: "rgba(63,13,18,0.30)" },
    ALIGNED:    { label: "Aligned",        color: "#D72638" },
    REJECTED:   { label: "Rejected",       color: "rgba(63,13,18,0.20)" },
    CONTRACTED: { label: "Contracted",     color: "#3F0D12" },
  };
  const { label, color } = map[status] ?? { label: status, color: "rgba(63,13,18,0.30)" };

  return (
    <span
      style={{
        fontFamily: "var(--font-jakarta)",
        fontSize: "8px",
        letterSpacing: "0.22em",
        textTransform: "uppercase",
        fontWeight: 700,
        color,
        border: `1px solid ${color}`,
        padding: "2px 8px",
      }}
    >
      {label}
    </span>
  );
}

// ── Single creator match card ─────────────────────────────────────────────────
function CreatorMatchCard({
  blueprint,
  index,
  brandId,
}: {
  blueprint: BlueprintRow;
  index: number;
  brandId: string;
}) {
  const bd: ScoreBreakdown | null = blueprint.scoreBreakdown;
  const displayName = blueprint.creator_name ?? `Creator #${index + 1}`;
  const vibe = blueprint.aestheticVibe ?? blueprint.niche ?? "—";

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: index * 0.08 }}
      style={{
        backgroundColor: "#FBE4E3",
        borderTop: `2px solid ${blueprint.alignmentScore >= 75 ? "#D72638" : "rgba(63,13,18,0.15)"}`,
        padding: "2rem",
        marginBottom: "1.5rem",
      }}
    >
      {/* ── Card header ── */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="flex-1 min-w-0">
          {/* Creator name — italic Cormorant */}
          <h3
            style={{
              fontFamily: "var(--font-cormorant)",
              fontSize: "clamp(1.3rem, 2.5vw, 1.75rem)",
              fontWeight: 400,
              fontStyle: "italic",
              color: "#3F0D12",
              lineHeight: 1.15,
              marginBottom: "0.35rem",
            }}
          >
            {displayName}
          </h3>

          {/* Aesthetic vibe micro-label */}
          <p
            style={{
              fontFamily: "var(--font-jakarta)",
              fontSize: "9px",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "rgba(63,13,18,0.40)",
              marginBottom: "0.5rem",
            }}
          >
            {vibe}
            {blueprint.minimumRate && (
              <span style={{ color: "rgba(63,13,18,0.25)" }}>
                {" "}·{" "}{blueprint.minimumRate}
              </span>
            )}
          </p>

          <StatusPill status={blueprint.status} />
        </div>

        {/* Score ring — right side */}
        <ScoreRing score={blueprint.alignmentScore} index={index} />
      </div>

      {/* ── Score breakdown ── */}
      {bd && (
        <div
          style={{
            borderTop: "1px solid rgba(63,13,18,0.08)",
            paddingTop: "1.25rem",
            marginBottom: "1.5rem",
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-jakarta)",
              fontSize: "9px",
              letterSpacing: "0.25em",
              textTransform: "uppercase",
              color: "rgba(63,13,18,0.30)",
              marginBottom: "0.75rem",
            }}
          >
            Score Breakdown
          </p>
          <BreakdownBadge label="Aesthetic Match"      dim={bd.aesthetic} delay={0.3 + index * 0.1} />
          <BreakdownBadge label="Budget Compatibility" dim={bd.budget}    delay={0.4 + index * 0.1} />
          <BreakdownBadge label="Objective Alignment"  dim={bd.objective} delay={0.5 + index * 0.1} />
        </div>
      )}

      {/* ── Platform chips ── */}
      {blueprint.primaryPlatforms?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-6">
          {blueprint.primaryPlatforms.map((p) => (
            <span
              key={p}
              style={{
                fontFamily: "var(--font-jakarta)",
                fontSize: "8px",
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: "rgba(63,13,18,0.50)",
                border: "1px solid rgba(63,13,18,0.15)",
                padding: "3px 8px",
              }}
            >
              {p}
            </span>
          ))}
        </div>
      )}

      {/* ── CTA ── */}
      <div className="flex items-center justify-between">
        <Link
          href={`/dashboard/deal-room?creator=${blueprint.creatorId}&brand=${brandId}`}
          style={{
            display: "inline-block",
            backgroundColor: "#D72638",
            color: "#FBE4E3",
            fontFamily: "var(--font-jakarta)",
            fontSize: "10px",
            fontWeight: 600,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            textDecoration: "none",
            padding: "0.9rem 2.25rem",
            transition: "background-color 0.2s",
          }}
          onMouseEnter={(e) =>
            ((e.currentTarget as HTMLAnchorElement).style.backgroundColor = "#98111E")
          }
          onMouseLeave={(e) =>
            ((e.currentTarget as HTMLAnchorElement).style.backgroundColor = "#D72638")
          }
        >
          Open Deal Room →
        </Link>

        <span
          style={{
            fontFamily: "var(--font-jakarta)",
            fontSize: "8px",
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "rgba(63,13,18,0.22)",
          }}
        >
          Engine {blueprint.engineVersion ?? "v1"}
        </span>
      </div>
    </motion.article>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      style={{
        backgroundColor: "#FBE4E3",
        padding: "4rem 2.5rem",
        textAlign: "center",
        borderTop: "2px solid rgba(63,13,18,0.12)",
      }}
    >
      {/* Diamond accent */}
      <div
        style={{
          width: 7,
          height: 7,
          backgroundColor: "#D72638",
          transform: "rotate(45deg)",
          margin: "0 auto 2rem",
          opacity: 0.5,
        }}
      />
      <h3
        style={{
          fontFamily: "var(--font-cormorant)",
          fontSize: "clamp(1.2rem, 2.5vw, 1.6rem)",
          fontWeight: 300,
          fontStyle: "italic",
          color: "#3F0D12",
          marginBottom: "1rem",
          lineHeight: 1.3,
        }}
      >
        The engine is evaluating your dossier.
      </h3>
      <p
        style={{
          fontFamily: "var(--font-jakarta)",
          fontSize: "11px",
          letterSpacing: "0.08em",
          color: "rgba(63,13,18,0.45)",
          lineHeight: 1.7,
          maxWidth: 360,
          margin: "0 auto",
        }}
      >
        Our alignment engine cross-references your brand dossier against our
        creator pool. Matches will appear here as they are scored and confirmed.
        Please check back shortly.
      </p>
    </motion.div>
  );
}

// ── Section header ────────────────────────────────────────────────────────────
function SectionHeader({ count }: { count: number }) {
  return (
    <div className="flex items-center justify-between mb-8">
      <div>
        <p
          style={{
            fontFamily: "var(--font-jakarta)",
            fontSize: "9px",
            letterSpacing: "0.3em",
            textTransform: "uppercase",
            color: "rgba(251,228,227,0.35)",
            marginBottom: "0.35rem",
          }}
        >
          Alignment Engine
        </p>
        <h2
          style={{
            fontFamily: "var(--font-cormorant)",
            fontSize: "clamp(1.4rem, 2.5vw, 1.9rem)",
            fontWeight: 400,
            fontStyle: "italic",
            color: "#FBE4E3",
            lineHeight: 1.15,
          }}
        >
          Your Creator Matches
        </h2>
      </div>
      {count > 0 && (
        <span
          style={{
            fontFamily: "var(--font-jakarta)",
            fontSize: "9px",
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "rgba(251,228,227,0.30)",
          }}
        >
          {count} match{count !== 1 ? "es" : ""} above threshold
        </span>
      )}
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────
export function CreatorMatchCards({
  blueprints,
  brandId,
}: {
  blueprints: BlueprintRow[];
  brandId: string;
}) {
  return (
    <div>
      <SectionHeader count={blueprints.length} />
      {blueprints.length === 0 ? (
        <EmptyState />
      ) : (
        blueprints.map((bp, i) => (
          <CreatorMatchCard
            key={bp.id}
            blueprint={bp}
            index={i}
            brandId={brandId}
          />
        ))
      )}
    </div>
  );
}
