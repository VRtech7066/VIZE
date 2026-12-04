"use client";
/**
 * components/landing/stationery-grid.tsx — House of Honey · Module 2
 * ────────────────────────────────────────────────────────────────────
 * INVERTED PALETTE — creates a hard Soft Blush break below the
 * dark Bordeaux Manifesto, establishing the alternating color rhythm.
 *
 * Palette (strict — INVERTED vs. original):
 *   #FBE4E3 Soft Blush    — outer section container (the desk is light)
 *   #3F0D12 Deep Bordeaux — card surface + all card body text
 *   #D72638 Crimson Silk  — diamond accent, eyebrow label, footer signature
 *
 * Rules: No glows. No shadows. No rounded corners. No glassmorphism.
 *        Cards feel like heavy dark ink blocks pressed onto a light desk.
 *        Hover = subtle Y-axis lift only (no color change).
 * ────────────────────────────────────────────────────────────────────
 */

import { motion } from "framer-motion";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "600"],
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

const SPRING = { type: "spring" as const, stiffness: 50, damping: 20 };

// ── Card data ─────────────────────────────────────────────────────────────────
const CARDS = [
  {
    title: "Predictive Audiences",
    body: "Our engine maps overlapping demographics before a single conversation happens. Know exactly who a creator reaches — before you reach out.",
    delay: 0.04,
  },
  {
    title: "Aesthetic Mapping",
    body: "Visual identity alignment ensuring seamless integration between brand and creator. Your campaign feels native, not placed.",
    delay: 0.10,
  },
  {
    title: "Frictionless Contracting",
    body: "Zero-friction legal scaling. Move from match to executed contract in minutes — not weeks of back-and-forth.",
    delay: 0.16,
  },
];

// ── Card component — INVERTED ─────────────────────────────────────────────────
function StationeryCard({
  title,
  body,
  delay,
}: {
  title: string;
  body:  string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -40 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{ ...SPRING, delay }}
      viewport={{ once: true, margin: "-60px" }}
      whileHover={{ y: -8 }}
      style={{
        backgroundColor: "#3F0D12",
        borderRadius: 0,
        minHeight: "340px",
        cursor: "default",
        boxShadow: "none",
      }}
    >
      {/* Strict flex-col wrapper — all content flush-left, spaced by gap-y-6 */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          textAlign: "left",
          padding: "clamp(2rem, 3.5vw, 3rem)",
          width: "100%",
          height: "100%",
          gap: "1.5rem",
        }}
      >
        {/* Crimson diamond accent — flush left */}
        <div
          style={{
            width: "7px",
            height: "7px",
            backgroundColor: "#D72638",
            transform: "rotate(45deg)",
            flexShrink: 0,
          }}
        />

        {/* Card title — uppercase serif matching VIZE logo */}
        <h3
          style={{
            fontFamily: "var(--font-cormorant)",
            fontSize: "clamp(1rem, 1.8vw, 1.25rem)",
            fontWeight: 600,
            fontStyle: "normal",
            textTransform: "uppercase",
            letterSpacing: "0.18em",
            color: "#FBE4E3",
            lineHeight: 1.2,
          }}
        >
          {title}
        </h3>

        {/* Card body — Jakarta sans, Soft Blush at 65%, pushed to bottom */}
        <p
          style={{
            fontFamily: "var(--font-jakarta)",
            fontSize: "clamp(0.82rem, 1.2vw, 0.9rem)",
            fontWeight: 400,
            color: "rgba(251,228,227,0.65)",
            lineHeight: 1.75,
            marginTop: "auto",
          }}
        >
          {body}
        </p>
      </div>
    </motion.div>
  );
}

// ── Section ───────────────────────────────────────────────────────────────────
export function StationeryGrid() {
  return (
    <section
      className={`${cormorant.variable} ${jakarta.variable}`}
      style={{
        // ── INVERTED: outer container is now Soft Blush ──────────────
        backgroundColor: "#FBE4E3",
        width: "100%",
      }}
    >
      <div
        style={{
          maxWidth: "88rem",
          margin: "0 auto",
          paddingLeft:  "clamp(1.5rem, 4vw, 3rem)",
          paddingRight: "clamp(1.5rem, 4vw, 3rem)",
          paddingTop:    "clamp(6rem, 10vw, 8rem)",
          paddingBottom: "clamp(6rem, 10vw, 8rem)",
        }}
      >
        {/* ── Card grid — direct, no header above ──────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {CARDS.map((card) => (
            <StationeryCard key={card.title} {...card} />
          ))}
        </div>
      </div>
    </section>
  );
}
