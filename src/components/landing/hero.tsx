"use client";
/**
 * components/landing/hero.tsx — Tactile Maximalism · BLOCK 1
 * ─────────────────────────────────────────────────────────────────
 * Pure Deep Bordeaux (#3F0D12) void — seamlessly bleeds into Manifesto.
 *
 * Texture system (strictly invisible, not decorative):
 *   1. AnalogFilmGrain  — full-screen SVG fractalNoise, 3% opacity,
 *                         mix-blend-overlay. Gives screen the weight
 *                         of 35mm film / heavy paper.
 *   2. LightLeak        — single left-edge sheer blush gradient, skewed
 *                         -12deg, 8s slow pulse. Simulates lens bleed.
 *   3. WatermarkVize    — massive "VIZE" at 4% opacity, parallax scroll.
 *
 * Geometry rules: ZERO borders, ZERO shapes, ZERO 3D transforms.
 * Color rules:    ZERO gradients on the base. bg-[#3F0D12] is absolute.
 * Animation:      ALL content sweeps HORIZONTALLY from left.
 * ─────────────────────────────────────────────────────────────────
 */

import Link from "next/link";
import { motion } from "framer-motion";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-jakarta",
  display: "swap",
});

// ── Spring config ─────────────────────────────────────────────────
const SPRING = { type: "spring" as const, stiffness: 60, damping: 25 };

// ── Horizontal sweep variants ─────────────────────────────────────
const sweepLeft = {
  hidden: { x: -80, opacity: 0 },
  show: { x: 0, opacity: 1, transition: { ...SPRING } },
};

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.12, delayChildren: 0.15 },
  },
};


// ── Layer 1: Analog Film Grain ────────────────────────────────────
// Full-screen SVG fractalNoise at 3% opacity + mix-blend-overlay.
// The overlay blend mode means it subtly brightens mid-tones only —
// you see texture on the Bordeaux without any color shift.
function AnalogFilmGrain() {
  const GRAIN_SVG = encodeURIComponent(
    `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <filter id="noiseFilter">
        <feTurbulence type="fractalNoise" baseFrequency="0.8"
          numOctaves="3" stitchTiles="stitch"/>
      </filter>
      <rect width="100%" height="100%" filter="url(#noiseFilter)"/>
    </svg>`
  );

  return (
    <div
      className="absolute inset-0 pointer-events-none"
      aria-hidden
      style={{
        zIndex:           0,
        opacity:          0.03,
        mixBlendMode:     "overlay",
        backgroundImage:  `url("data:image/svg+xml,${GRAIN_SVG}")`,
        backgroundSize:   "200px 200px",
        backgroundRepeat: "repeat",
      }}
    />
  );
}

// ── Layer 2: Cinematic Light Leak ─────────────────────────────────
// A single sheer Soft Blush gradient bleeding from the left edge,
// skewed -12deg to simulate light spilling across a camera lens.
// 3% opacity + 8s pulse so it is felt, never consciously seen.
function LightLeak() {
  return (
    <div
      className="absolute pointer-events-none"
      aria-hidden
      style={{
        zIndex:          0,
        top:             0,
        left:            "-25%",
        width:           "50%",
        height:          "150%",
        background:      "linear-gradient(to right, rgba(251,228,227,0.03), transparent)",
        transform:       "skewX(-12deg)",
        animation:       "pulse 8s ease-in-out infinite",
      }}
    />
  );
}


// ── Hero ──────────────────────────────────────────────────────────
export function Hero() {
  return (
    <section
      className={`${cormorant.variable} ${jakarta.variable} relative w-full flex flex-col items-center justify-center overflow-hidden`}
      style={{
        minHeight:           "100dvh",
        paddingTop:          "120px",
        paddingBottom:       "100px",
        // Image as CSS background — lives entirely beneath all children,
        // no z-index competition with content whatsoever.
        backgroundImage:     "url('/luxury-office.jpg')",
        backgroundSize:      "cover",
        backgroundPosition:  "center center",
        backgroundRepeat:    "no-repeat",
      }}
    >
      {/* Minimal neutral-dark scrim — no red tint, just enough to keep
          Soft Blush text legible over the bright luxury office photo */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden
        style={{
          zIndex:          0,
          backgroundColor: "rgba(10, 4, 6, 0.38)",
        }}
      />

      {/* 1. Analog film grain — 3% overlay blend, 200×200px tiled */}
      <AnalogFilmGrain />

      {/* 2. Cinematic light leak — left-edge sheer blush, 8s pulse */}
      <LightLeak />

      {/* ── Content — z-10 above grain and light leak ──────────── */}
      <motion.div
        className="relative z-10 flex flex-col items-center text-center px-5 max-w-5xl mx-auto"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {/* ── Headline ──────────────────────────────────────────── */}
        <motion.h1 variants={sweepLeft} className="mb-7">
          <span
            className="block font-bold italic leading-none"
            style={{
              fontFamily:   "var(--font-cormorant)",
              fontSize:     "clamp(4.5rem, 14vw, 12rem)",
              letterSpacing:"-0.035em",
              lineHeight:   0.9,
              color:        "#FBE4E3",
            }}
          >
            The Nexus.
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          variants={sweepLeft}
          className="leading-relaxed max-w-[520px] mb-12"
          style={{
            fontFamily: "var(--font-jakarta)",
            fontSize:   "clamp(0.875rem, 2vw, 1.0625rem)",
            color:      "rgba(251,228,227,0.40)",
          }}
        >
          A cinematic workspace where elite creators and ambitious brands
          close real deals.{" "}
          <span style={{ color: "rgba(251,228,227,0.65)" }}>
            No noise. No friction. No middlemen.
          </span>
        </motion.p>

        {/* ── Role-Split CTAs ──────────────────────────────────── */}
        <motion.div
          variants={sweepLeft}
          className="flex flex-col sm:flex-row items-center gap-3 mb-8"
        >
          <Link href="/auth/signup?role=brand" id="cta-brand-hero">
            <motion.div
              whileHover={{ scale: 1.045, backgroundColor: "#D72638", borderColor: "#D72638" }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="relative cursor-pointer overflow-hidden px-8 py-3.5"
              style={{
                backgroundColor: "transparent",
                border:          "1px solid rgba(251,228,227,0.22)",
                borderRadius:    0,
                fontFamily:      "var(--font-jakarta)",
              }}
            >
              <span className="relative z-10 text-[#FBE4E3] text-[14px] font-semibold tracking-[-0.01em] whitespace-nowrap">
                I am a Brand →
              </span>
            </motion.div>
          </Link>

          <Link href="/auth/signup?role=creator" id="cta-creator-hero">
            <motion.div
              whileHover={{ scale: 1.045, backgroundColor: "#D72638", borderColor: "#D72638" }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="cursor-pointer px-8 py-3.5"
              style={{
                backgroundColor: "transparent",
                border:          "1px solid rgba(251,228,227,0.22)",
                borderRadius:    0,
                fontFamily:      "var(--font-jakarta)",
              }}
            >
              <span className="text-[#FBE4E3] text-[14px] font-semibold tracking-[-0.01em] whitespace-nowrap">
                I am a Creator
              </span>
            </motion.div>
          </Link>
        </motion.div>

        {/* Trust line */}
        <motion.p
          variants={sweepLeft}
          className="text-[12px] tracking-[0.08em] font-medium"
          style={{
            color:      "rgba(251,228,227,0.80)",
            fontFamily: "var(--font-jakarta)",
          }}
        >
          Free to join · No credit card · Instant access
        </motion.p>
      </motion.div>

      {/* Scroll cue — crimson vertical line */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.5, duration: 1 }}
        className="absolute bottom-9 left-1/2 -translate-x-1/2"
        aria-hidden
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          className="w-px h-14 mx-auto"
          style={{
            background:
              "linear-gradient(to bottom, transparent, rgba(215,38,56,0.55), transparent)",
          }}
        />
      </motion.div>
    </section>
  );
}
