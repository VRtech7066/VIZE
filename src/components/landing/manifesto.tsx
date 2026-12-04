"use client";
/**
 * components/landing/manifesto.tsx — House of Honey · Tertiary Module 1
 * ───────────────────────────────────────────────────────────────────────
 * "The Void & The Thesis"
 *
 * Palette (strict):
 *   #3F0D12 Deep Bordeaux — solid outer void
 *   #FBE4E3 Soft Blush    — all text
 *   #D72638 Crimson Silk  — single diamond accent
 *
 * Structure (top → bottom):
 *   · Crimson diamond (centered, pinned above text)
 *   · Main manifesto text — Cormorant serif, massive
 *   · Sub-signature — Plus Jakarta Sans, ghost uppercase
 *
 * Rules: No gradients. No borders. No glassmorphism.
 *        All motion horizontal from left (page-wide rule).
 * ───────────────────────────────────────────────────────────────────────
 */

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
  weight: ["400", "500"],
  variable: "--font-jakarta",
  display: "swap",
});

const SPRING = { type: "spring" as const, stiffness: 52, damping: 20 };

export function Manifesto() {
  return (
    <section
      className={`${cormorant.variable} ${jakarta.variable}`}
      style={{
        backgroundColor: "#3F0D12",
        width: "100%",
      }}
    >
      <div
        className="flex flex-col items-center justify-center text-center"
        style={{
          paddingTop: "clamp(6rem, 12vw, 10rem)",
          paddingBottom: "clamp(4rem, 8vw, 6rem)",
          paddingLeft: "1.5rem",
          paddingRight: "1.5rem",
        }}
      >

        {/* ── Main manifesto text ────────────────────────────────── */}
        <motion.h2
          initial={{ opacity: 0, x: -60 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ ...SPRING, delay: 0.06 }}
          viewport={{ once: true }}
          style={{
            fontFamily: "var(--font-cormorant)",
            fontSize: "clamp(2.4rem, 6vw, 5rem)",
            fontWeight: 300,
            fontStyle: "italic",
            color: "#FBE4E3",
            lineHeight: 1.18,
            letterSpacing: "-0.015em",
            maxWidth: "920px",
          }}
        >
          Evaluating alignment in seconds,<br />
          not weeks. The new standard<br />
          for the creative economy.
        </motion.h2>
      </div>
    </section>
  );
}
