/**
 * components/dashboard/match-blueprint.tsx
 * Renders the structured JSON output from the Matchmaker AI Engine.
 * House-of-Honey editorial design: blush cards, bordeaux text, crimson accents.
 * Zero neon, zero glassmorphism, zero drop-shadows.
 */
"use client";

import { motion } from "framer-motion";

interface CampaignBlueprint {
  hook:         string;
  deliverables: string[];
  must_dos:     string[];
  never_dos:    string[];
}

interface MatchResult {
  strategic_match_score:        number;
  alignment_thesis:             string;
  market_and_trend_strategy:    string;
  financial_viability:          string;
  actionable_campaign_blueprint: CampaignBlueprint;
}

// ── Editorial Score Ring — clean SVG, bordeaux/crimson ────────────────────────
function ScoreRing({ score }: { score: number }) {
  const r    = 52;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative w-36 h-36">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
          {/* Track */}
          <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(63,13,18,0.10)" strokeWidth="6" />
          {/* Filled arc — crimson */}
          <motion.circle
            cx="60" cy="60" r={r}
            fill="none"
            stroke="#D72638"
            strokeWidth="6"
            strokeLinecap="square"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
          />
        </svg>
        {/* Score text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-3xl font-bold"
            style={{ color: "#3F0D12", fontFamily: "var(--font-cormorant)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            {score}%
          </motion.span>
          <span
            className="text-[9px] uppercase tracking-[0.22em]"
            style={{ color: "rgba(63,13,18,0.40)" }}
          >
            match
          </span>
        </div>
      </div>
    </div>
  );
}

// ── Staggered word reveal — bordeaux on blush ────────────────────────────────
function WordReveal({ text, delay = 0 }: { text: string; delay?: number }) {
  const words = text.split(" ");
  return (
    <p className="text-sm leading-relaxed" style={{ color: "rgba(63,13,18,0.70)" }}>
      {words.map((word, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: delay + i * 0.03, duration: 0.28 }}
          className="inline-block mr-1"
        >
          {word}
        </motion.span>
      ))}
    </p>
  );
}

// ── Editorial Info Card — blush on bordeaux void ─────────────────────────────
function EditorialCard({
  title,
  children,
  delay = 0,
}: {
  title: string;
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      style={{
        backgroundColor: "#FBE4E3",
        padding: "1.5rem",
        borderLeft: "2px solid #D72638",
      }}
    >
      <div className="flex items-center gap-2 mb-3">
        <div style={{ width: 4, height: 4, backgroundColor: "#D72638", transform: "rotate(45deg)" }} />
        <p
          className="text-[9px] uppercase tracking-[0.25em]"
          style={{ color: "rgba(63,13,18,0.45)" }}
        >
          {title}
        </p>
      </div>
      {children}
    </motion.div>
  );
}

// ── Editorial Badge — must-do (blush + crimson) / never-do (bordeaux) ─────────
function EditorialBadge({
  text,
  variant,
  delay,
}: {
  text: string;
  variant: "green" | "red";
  delay: number;
}) {
  const isGood = variant === "green";
  return (
    <motion.span
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.35 }}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-wide font-medium"
      style={{
        border: `1px solid ${isGood ? "rgba(63,13,18,0.25)" : "rgba(215,38,56,0.40)"}`,
        backgroundColor: isGood ? "transparent" : "rgba(215,38,56,0.08)",
        color: isGood ? "#3F0D12" : "#D72638",
      }}
    >
      <span style={{ fontWeight: 700 }}>{isGood ? "✓" : "✕"}</span>
      {text}
    </motion.span>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export function MatchBlueprint({ result }: { result: MatchResult }) {
  if (!result) return null;
  const bp = result.actionable_campaign_blueprint;

  return (
    <div className="space-y-6">

      {/* Score header — sits on the bordeaux void */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center gap-3 py-6"
        style={{
          backgroundColor: "#FBE4E3",
          borderTop: "2px solid #D72638",
        }}
      >
        <ScoreRing score={result.strategic_match_score} />
        <motion.h2
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          style={{
            fontFamily: "var(--font-cormorant)",
            fontSize: "1.25rem",
            fontWeight: 400,
            color: "#3F0D12",
            letterSpacing: "0.04em",
          }}
        >
          <em>Strategic Match Analysis</em>
        </motion.h2>
      </motion.div>

      {/* Core Hook */}
      <EditorialCard title="The Core Hook" delay={0.2}>
        <p className="text-sm font-medium" style={{ color: "#3F0D12" }}>{bp.hook}</p>
      </EditorialCard>

      {/* 2-column analysis grid */}
      <div className="grid md:grid-cols-2 gap-4">
        <EditorialCard title="Alignment Thesis" delay={0.3}>
          <WordReveal text={result.alignment_thesis} delay={0.5} />
        </EditorialCard>
        <EditorialCard title="Market & Trend Strategy" delay={0.4}>
          <WordReveal text={result.market_and_trend_strategy} delay={0.7} />
        </EditorialCard>
        <EditorialCard title="Financial Viability" delay={0.5}>
          <WordReveal text={result.financial_viability} delay={0.9} />
        </EditorialCard>
        <EditorialCard title="Content Deliverables" delay={0.6}>
          <ul className="space-y-2">
            {bp.deliverables.map((d, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 + i * 0.08 }}
                className="text-sm flex items-start gap-2"
                style={{ color: "rgba(63,13,18,0.70)" }}
              >
                <span style={{ color: "#D72638", marginTop: 2, flexShrink: 0 }}>▸</span>
                {d}
              </motion.li>
            ))}
          </ul>
        </EditorialCard>
      </div>

      {/* Authenticity Guardrails */}
      <EditorialCard title="Authenticity Guardrails" delay={0.7}>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {bp.must_dos.map((d, i) => (
              <EditorialBadge key={i} text={d} variant="green" delay={0.9 + i * 0.08} />
            ))}
          </div>
          <div
            style={{ height: 1, backgroundColor: "rgba(63,13,18,0.10)", margin: "4px 0" }}
          />
          <div className="flex flex-wrap gap-2">
            {bp.never_dos.map((d, i) => (
              <EditorialBadge key={i} text={d} variant="red" delay={1.1 + i * 0.08} />
            ))}
          </div>
        </div>
      </EditorialCard>
    </div>
  );
}
