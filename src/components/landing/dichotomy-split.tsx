"use client";
/**
 * components/landing/dichotomy-split.tsx — House of Honey · Module 3
 * ───────────────────────────────────────────────────────────────────
 * "The Dichotomy Split — Brands vs. Creators"
 *
 * Palette (strict):
 *   #3F0D12 Deep Bordeaux — left hemisphere BG + right hemisphere text
 *   #FBE4E3 Soft Blush    — right hemisphere BG + left hemisphere text
 *   #D72638 Crimson Silk  — eyebrows, CTA buttons
 *
 * Layout:
 *   Full-width flex row on desktop, column on mobile.
 *   Pure Tailwind flex-basis transition for the hover expansion.
 *   No Framer Motion on the layout — avoids layout thrashing.
 *   Framer Motion used ONLY for the initial whileInView scroll reveal.
 *
 * Interaction:
 *   • Hovering a hemisphere slightly expands it (flex-[1.1]).
 *   • CTA button is hidden (opacity-0 translate-y-4) and reveals
 *     on group-hover (opacity-100 translate-y-0).
 *
 * Rules: No glassmorphism. No borders. No shadows. Sharp corners only.
 * ───────────────────────────────────────────────────────────────────
 */

import Link from "next/link";
import { motion } from "framer-motion";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400"],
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

const SPRING_IN = { type: "spring" as const, stiffness: 48, damping: 20 };

// ── Hemisphere data ───────────────────────────────────────────────────────────
const HEMISPHERES = [
  {
    id: "brands",
    side: "left" as const,
    bg: "#3F0D12",
    eyebrowColor: "#D72638",
    headingColor: "#FBE4E3",
    bodyColor: "rgba(251,228,227,0.62)",
    ctaHref: "/onboarding?role=brand",
    eyebrow: "For Brands",
    heading: "Find your\naesthetic match.",
    body: "Connect with creators whose visual language, audience, and values align with your campaign — before the first message is sent.",
    cta: "Start as a Brand →",
    delay: 0,
  },
  {
    id: "creators",
    side: "right" as const,
    bg: "#FBE4E3",
    eyebrowColor: "#D72638",
    headingColor: "#3F0D12",
    bodyColor: "rgba(63,13,18,0.55)",
    ctaHref: "/onboarding?role=creator",
    eyebrow: "For Creators",
    heading: "Monetize your\nexact vibe.",
    body: "Work with brands that genuinely fit your aesthetic. No mismatched briefs. No lowball offers. Just partnerships that feel like collaborations.",
    cta: "Start as a Creator →",
    delay: 0.08,
  },
] as const;

// ── Hemisphere component ──────────────────────────────────────────────────────
function Hemisphere({
  id,
  bg,
  eyebrowColor,
  headingColor,
  bodyColor,
  ctaHref,
  eyebrow,
  heading,
  body,
  cta,
  delay,
}: (typeof HEMISPHERES)[number]) {
  return (
    /**
     * outer div — the flex child that expands on hover.
     * Pure Tailwind: flex-1 baseline → flex-[1.1] on hover.
     * transition-[flex] duration-700 ease-in-out drives the smooth
     * expansion WITHOUT triggering Framer layout recalculations.
     */
    <div
      className={`
        group relative flex-1
        transition-[flex] duration-700 ease-in-out
        hover:flex-[1.1]
        flex flex-col items-center justify-center
        min-h-[70vh]
        overflow-hidden
      `}
      style={{ backgroundColor: bg }}
    >
      {/* ── Scroll-in reveal (Framer, once only) ────────────────── */}
      <motion.div
        initial={{ opacity: 0, x: id === "brands" ? -50 : 50 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ ...SPRING_IN, delay }}
        viewport={{ once: true, margin: "-80px" }}
        className="flex flex-col items-center justify-center text-center"
        style={{
          padding: "clamp(3.5rem, 8vw, 6rem)",
          maxWidth: "480px",
        }}
      >
        {/* Eyebrow */}
        <p
          style={{
            fontFamily: "var(--font-jakarta)",
            fontSize: "10px",
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            fontWeight: 700,
            color: eyebrowColor,
            marginBottom: "1.5rem",
          }}
        >
          {eyebrow}
        </p>

        {/* Main heading — Cormorant italic, pre-controlled line breaks */}
        <h2
          style={{
            fontFamily: "var(--font-cormorant)",
            fontSize: "clamp(2.6rem, 5vw, 4rem)",
            fontWeight: 300,
            fontStyle: "italic",
            color: headingColor,
            letterSpacing: "0.01em",
            lineHeight: 1.1,
            marginBottom: "1.5rem",
            whiteSpace: "pre-line",
          }}
        >
          {heading}
        </h2>

        {/* Body copy */}
        <p
          style={{
            fontFamily: "var(--font-jakarta)",
            fontSize: "clamp(0.8rem, 1.2vw, 0.88rem)",
            fontWeight: 400,
            color: bodyColor,
            lineHeight: 1.75,
            marginBottom: "2.75rem",
            maxWidth: "340px",
          }}
        >
          {body}
        </p>

        {/* ── CTA — hidden by default, reveals on group-hover ──── */}
        <Link href={ctaHref} tabIndex={0}>
          <div
            className={`
              opacity-0 translate-y-4
              group-hover:opacity-100 group-hover:translate-y-0
              transition-all duration-500 ease-out
              px-10 py-5
              cursor-pointer
              select-none
            `}
            style={{
              backgroundColor: "#D72638",
              borderRadius: 0,
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-jakarta)",
                fontSize: "11px",
                fontWeight: 600,
                letterSpacing: "0.20em",
                textTransform: "uppercase",
                color: "#FBE4E3",
              }}
            >
              {cta}
            </span>
          </div>
        </Link>
      </motion.div>

      {/* ── Subtle vertical center rule — appears on hover ──────── */}
      <div
        className="
          absolute inset-y-0 right-0 w-px
          opacity-0 group-hover:opacity-100
          transition-opacity duration-700 ease-in-out
        "
        style={{ backgroundColor: "rgba(215,38,56,0.18)" }}
      />
    </div>
  );
}

// ── Section ───────────────────────────────────────────────────────────────────
export function DichotomySplit() {
  return (
    <section
      className={`${cormorant.variable} ${jakarta.variable} w-full`}
      aria-label="Brands and Creators"
    >
      {/* Full-width flex row on md+, column on mobile */}
      <div className="flex flex-col md:flex-row w-full">
        {HEMISPHERES.map((h) => (
          <Hemisphere key={h.id} {...h} />
        ))}
      </div>
    </section>
  );
}
