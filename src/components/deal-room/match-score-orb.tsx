"use client";
/**
 * components/deal-room/match-score-orb.tsx
 * 3D Bioluminescent Match Score Orb — Framer Motion + CSS 3D
 * No WebGL dependency — pure SVG + transforms for 60fps performance.
 */
import { motion, useAnimationFrame, useMotionValue, useTransform } from "framer-motion";
import { useRef } from "react";

interface MatchScoreOrbProps {
  score: number; // 0–100
}

export function MatchScoreOrb({ score }: MatchScoreOrbProps) {
  const orb = useRef<HTMLDivElement>(null);
  const t = useMotionValue(0);

  // Animate time value for shader-like pulsing
  useAnimationFrame((time) => t.set(time / 1000));

  // Color: >85 = emerald, 70-85 = amber, <70 = coral
  const color =
    score >= 85
      ? { primary: "#10b981", secondary: "#34d399", glow: "rgba(16,185,129,0.35)" }
      : score >= 70
      ? { primary: "#f59e0b", secondary: "#fbbf24", glow: "rgba(245,158,11,0.35)" }
      : { primary: "#f97316", secondary: "#fb923c", glow: "rgba(249,115,22,0.35)" };

  const r = 54;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;

  // Oscillating scale for bioluminescent breathing
  const scale = useTransform(t, (v) => 1 + 0.04 * Math.sin(v * 1.8));
  const glowScale = useTransform(t, (v) => 1 + 0.12 * Math.sin(v * 1.2));
  const innerPulse = useTransform(t, (v) => 1 + 0.06 * Math.sin(v * 2.5));

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-48 h-48 flex items-center justify-center">

        {/* ── Outer ambient glow pulse ── */}
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(circle, ${color.glow} 0%, transparent 70%)`,
            scale: glowScale,
          }}
        />

        {/* ── Mid diffusion layer ── */}
        <motion.div
          className="absolute inset-4 rounded-full blur-xl"
          style={{
            background: `radial-gradient(circle at 35% 35%, ${color.secondary}55, ${color.primary}22, transparent)`,
            scale,
          }}
        />

        {/* ── SVG score ring + orb ── */}
        <motion.svg
          viewBox="0 0 130 130"
          className="absolute inset-0 w-full h-full"
          style={{ scale }}
        >
          <defs>
            <radialGradient id={`orbGrad-${score}`} cx="38%" cy="32%" r="65%">
              <stop offset="0%" stopColor={color.secondary} stopOpacity="0.9" />
              <stop offset="55%" stopColor={color.primary} stopOpacity="0.5" />
              <stop offset="100%" stopColor={color.primary} stopOpacity="0.1" />
            </radialGradient>
            <radialGradient id={`specular-${score}`} cx="30%" cy="25%" r="35%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
            <filter id="orb-glow">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Track ring */}
          <circle
            cx="65" cy="65" r={r}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="6"
          />

          {/* Score arc */}
          <motion.circle
            cx="65" cy="65" r={r}
            fill="none"
            stroke={color.primary}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.8, ease: "easeOut", delay: 0.2 }}
            style={{ filter: `drop-shadow(0 0 8px ${color.primary})` }}
            transform="rotate(-90 65 65)"
          />

          {/* Glass sphere body */}
          <circle
            cx="65" cy="65" r="36"
            fill={`url(#orbGrad-${score})`}
            filter="url(#orb-glow)"
          />

          {/* Specular highlight (top-left shine = 3D illusion) */}
          <circle
            cx="65" cy="65" r="36"
            fill={`url(#specular-${score})`}
          />

          {/* Inner ring detail */}
          <circle
            cx="65" cy="65" r="26"
            fill="none"
            stroke={`${color.secondary}40`}
            strokeWidth="1"
          />
        </motion.svg>

        {/* ── Score label ── */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
          <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.9, type: "spring", stiffness: 200 }}
            className="text-3xl font-bold text-white tabular-nums"
          >
            {score}%
          </motion.span>
          <span className="text-[10px] text-white/40 uppercase tracking-[0.2em] mt-0.5">
            match
          </span>
        </div>
      </div>

      {/* ── Label ── */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="text-xs font-medium tracking-widest uppercase"
        style={{ color: color.primary }}
      >
        {score >= 85 ? "Exceptional Fit" : score >= 70 ? "Strong Alignment" : "Moderate Fit"}
      </motion.p>
    </div>
  );
}
