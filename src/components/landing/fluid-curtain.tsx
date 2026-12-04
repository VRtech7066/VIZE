"use client";
/**
 * components/landing/fluid-curtain.tsx
 * ─────────────────────────────────────────────────────────────────
 * Interactive fluid-curtain — two panes expand/compress on hover.
 *
 * Architecture notes:
 *  • Width animation: Pure CSS `flex-basis` + `transition`. Framer Motion's
 *    `animate={{ width }}` fights flex layout. CSS wins.
 *  • Content reveals: Framer Motion `AnimatePresence` with ONLY opacity
 *    (no x/y transforms) so `overflow:hidden` on the card never clips.
 *  • Scale on heading: Framer Motion `animate={{ scale }}` with spring,
 *    using `transformOrigin: "left center"`.
 *
 * Colour 80/15/5 rule:
 *  80% Void    #0A0A0A (near-black + 1% bordeaux breath)
 *  15% Light   #FBE4E3 Soft Blush — text, borders
 *   5% Power   #D72638 Crimson / #98111E Ruby — accents ONLY on hover
 */

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";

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

const SPRING = { type: "spring" as const, stiffness: 60, damping: 20 };

const BRAND_DETAILS = [
  { text: "Direct Access.",           style: "plain"   },
  { text: "Cinematic Review Studio.", style: "crimson" },
  { text: "Zero Friction.",           style: "muted"   },
];

const CREATOR_DETAILS = [
  { text: "Look Expensive.",     style: "plain"   },
  { text: "Pitch Better.",       style: "crimson" },
  { text: "Deliver Seamlessly.", style: "muted"   },
];

const BRAND_FEATURES = [
  "Browse vetted creator rosters",
  "Upload briefs & track revisions",
  "One-click deliverable approval",
];

const CREATOR_FEATURES = [
  "Build a cinematic portfolio room",
  "Receive structured creative briefs",
  "Deliver & get approved in minutes",
];

type HoverSide = "brand" | "creator" | null;

// CSS flex-basis transition — solid across all browsers
const BASIS_TRANSITION = "flex-basis 0.72s cubic-bezier(0.32, 0.72, 0, 1)";

export function FluidCurtain() {
  const [hovered, setHovered] = useState<HoverSide>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const midpoint = rect.width / 2;
    setHovered(relX < midpoint ? "brand" : "creator");
  };

  const brandBasis  = hovered === "brand"   ? "70%" : hovered === "creator" ? "30%" : "50%";
  const creatorBasis = hovered === "creator" ? "70%" : hovered === "brand"   ? "30%" : "50%";

  const brandExpanded    = hovered === "brand";
  const brandCompressed  = hovered === "creator";
  const creatorExpanded  = hovered === "creator";
  const creatorCompressed = hovered === "brand";

  return (
    <section
      className={`${cormorant.variable} ${jakarta.variable}`}
      style={{
        position: "relative",
        width: "100%",
        padding: "6rem 1.25rem",
        // BLOCK 3 MANDATE: Solid Deep Bordeaux
        background: "#3F0D12",
      }}
    >
      {/* ── Eyebrow ──────────────────────────────────────────────── */}
      <motion.p
        initial={{ opacity: 0, x: -32 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={SPRING}
        viewport={{ once: true, margin: "-60px" }}
        style={{
          textAlign: "center",
          fontFamily: "var(--font-jakarta)",
          fontSize: "10px",
          fontWeight: 500,
          letterSpacing: "0.28em",
          textTransform: "uppercase",
          color: "rgba(251,228,227,0.20)",
          marginBottom: "3rem",
        }}
      >
        Built for both sides of the deal
      </motion.p>

      {/* ── Card ─────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ ...SPRING, delay: 0.05 }}
        viewport={{ once: true, margin: "-40px" }}
        style={{ maxWidth: "72rem", margin: "0 auto" }}
      >
        {/* Plain div for reliable ref + event binding */}
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHovered(null)}
          style={{
            position: "relative",
            height: "540px",
            display: "flex",
            borderRadius: "1rem",
            overflow: "hidden",
            border: "1px solid rgba(251,228,227,0.06)",
            background:
              "radial-gradient(ellipse 160% 120% at 50% 0%, rgba(63,13,18,0.20) 0%, #0A0A0A 58%)",
            boxShadow:
              "0 0 0 1px rgba(251,228,227,0.03), 0 32px 72px rgba(0,0,0,0.7)",
            cursor: "pointer",
          }}
        >
        {/* ══ BRAND PANE ══════════════════════════════════════════ */}
        <div
          id="fluid-curtain-brand"
          style={{
            flexBasis: brandBasis,
            flexShrink: 0,
            flexGrow: 0,
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "2.5rem",
            cursor: "pointer",
            overflow: "hidden",
            transition: BASIS_TRANSITION,
          }}
        >
          {/* Glow — only when expanded */}
          <AnimatePresence>
            {brandExpanded && (
              <motion.div
                key="brand-glow"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                style={{
                  pointerEvents: "none",
                  position: "absolute",
                  inset: 0,
                  background:
                    "radial-gradient(ellipse 90% 70% at 15% 50%, rgba(152,17,30,0.13) 0%, transparent 70%)",
                }}
              />
            )}
          </AnimatePresence>

          {/* ── Top content ── */}
          <div>
            {/* Label chip */}
            <motion.div
              animate={{ opacity: brandCompressed ? 0.28 : 1 }}
              transition={SPRING}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.625rem",
                marginBottom: "1.5rem",
              }}
            >
              {/* Icon box */}
              <div style={{
                width: 28, height: 28,
                borderRadius: 8,
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
                border: `1px solid ${brandExpanded ? "rgba(215,38,56,0.38)" : "rgba(251,228,227,0.08)"}`,
                background: brandExpanded ? "rgba(215,38,56,0.07)" : "rgba(251,228,227,0.02)",
                transition: "border-color 0.4s, background 0.4s",
              }}>
                <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                  <rect x="1.5" y="5.5" width="11" height="7" rx="0.8"
                    stroke={brandExpanded ? "#D72638" : "rgba(251,228,227,0.40)"} strokeWidth="1.2"
                    style={{ transition: "stroke 0.4s" }} />
                  <path d="M4 12.5V9h2.5v3.5M7.5 12.5V9H10v3.5"
                    stroke={brandExpanded ? "#D72638" : "rgba(251,228,227,0.40)"} strokeWidth="1.1"
                    style={{ transition: "stroke 0.4s" }} />
                  <path d="M4 5.5V3.5A1.5 1.5 0 0 1 5.5 2h3A1.5 1.5 0 0 1 10 3.5V5.5"
                    stroke={brandExpanded ? "#D72638" : "rgba(251,228,227,0.40)"} strokeWidth="1.2"
                    style={{ transition: "stroke 0.4s" }} />
                </svg>
              </div>
              <span style={{
                fontFamily: "var(--font-jakarta)",
                fontSize: "10px", fontWeight: 500,
                letterSpacing: "0.20em",
                textTransform: "uppercase",
                color: brandExpanded ? "#D72638" : "rgba(251,228,227,0.30)",
                transition: "color 0.4s",
                whiteSpace: "nowrap",
              }}>For Brands</span>
            </motion.div>

            {/* Main heading — scales on hover */}
            <motion.h3
              animate={{
                scale: brandExpanded ? 1.0 : brandCompressed ? 0.75 : 0.87,
                opacity: brandCompressed ? 0.40 : 1,
              }}
              transition={SPRING}
              style={{
                fontFamily: "var(--font-cormorant)",
                fontStyle: "italic",
                fontWeight: 700,
                fontSize: "clamp(2rem, 3.6vw, 3rem)",
                lineHeight: 1.0,
                letterSpacing: "-0.02em",
                color: "#FBE4E3",
                transformOrigin: "left center",
                marginBottom: "0.25rem",
                whiteSpace: "nowrap",
              }}
            >
              For Brands
            </motion.h3>

            {/* Detail lines — ONLY opacity, no transforms (overflow-safe) */}
            <AnimatePresence>
              {brandExpanded && (
                <motion.div
                  key="brand-details"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, delay: 0.1 }}
                  style={{
                    marginTop: "1.5rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.55rem",
                  }}
                >
                  {BRAND_DETAILS.map((line, i) => (
                    <motion.p
                      key={line.text}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.28, delay: 0.12 + i * 0.06 }}
                      style={{
                        fontFamily:
                          line.style === "crimson"
                            ? "var(--font-cormorant)"
                            : "var(--font-jakarta)",
                        fontStyle: line.style === "crimson" ? "italic" : "normal",
                        fontWeight: line.style === "crimson" ? 600 : 300,
                        fontSize:
                          line.style === "crimson"
                            ? "clamp(1.2rem, 2vw, 1.6rem)"
                            : "clamp(0.875rem, 1.3vw, 1rem)",
                        lineHeight: 1.2,
                        color:
                          line.style === "crimson"
                            ? "#D72638"
                            : line.style === "muted"
                            ? "rgba(251,228,227,0.30)"
                            : "#FBE4E3",
                      }}
                    >
                      {line.text}
                    </motion.p>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Bottom — features + CTA ── */}
          <AnimatePresence>
            {brandExpanded && (
              <motion.div
                key="brand-bottom"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.30, delay: 0.18 }}
              >
                <ul style={{
                  listStyle: "none", padding: 0, margin: "0 0 0.75rem 0",
                  display: "flex", flexDirection: "column", gap: "0.45rem",
                }}>
                  {BRAND_FEATURES.map((label, i) => (
                    <motion.li
                      key={label}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.25, delay: 0.20 + i * 0.05 }}
                      style={{
                        display: "flex", alignItems: "flex-start", gap: "0.5rem",
                        fontFamily: "var(--font-jakarta)",
                        fontSize: "11.5px",
                        color: "rgba(251,228,227,0.38)",
                        lineHeight: 1.45,
                      }}
                    >
                      <span style={{ color: "#D72638", fontSize: "10px", marginTop: "3px", flexShrink: 0 }}>→</span>
                      {label}
                    </motion.li>
                  ))}
                </ul>

                {/* ── CTA Button — z-50 punches through animation layer ── */}
                <div className="relative z-50 pointer-events-auto mt-8">
                  <Link href="/auth/signup?role=brand">
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.25, delay: 0.38 }}
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        display: "inline-flex", alignItems: "center", gap: "0.35rem",
                        fontFamily: "var(--font-jakarta)",
                        fontSize: "11px", fontWeight: 600,
                        color: "#D72638",
                        cursor: "pointer",
                        letterSpacing: "0.02em",
                      }}
                    >
                      Start as a Brand →
                    </motion.span>
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Idle hint */}
          <AnimatePresence>
            {!hovered && (
              <motion.p
                key="brand-idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                style={{
                  position: "absolute",
                  bottom: "2rem", left: "2.5rem",
                  fontFamily: "var(--font-jakarta)",
                  fontSize: "9px",
                  letterSpacing: "0.25em",
                  textTransform: "uppercase",
                  color: "rgba(251,228,227,0.09)",
                }}
              >
                hover to explore
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* ── Divider ──────────────────────────────────────────────── */}
        <div style={{
          width: hovered ? "1.5px" : "1px",
          alignSelf: "stretch",
          flexShrink: 0,
          backgroundColor: hovered
            ? "rgba(215,38,56,0.18)"
            : "rgba(251,228,227,0.05)",
          transition: "background-color 0.4s, width 0.4s",
        }} />

        {/* ══ CREATOR PANE ════════════════════════════════════════ */}
        <div
          id="fluid-curtain-creator"
          style={{
            flexBasis: creatorBasis,
            flexShrink: 0,
            flexGrow: 0,
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "2.5rem",
            cursor: "pointer",
            overflow: "hidden",
            transition: BASIS_TRANSITION,
          }}
        >
          {/* Glow */}
          <AnimatePresence>
            {creatorExpanded && (
              <motion.div
                key="creator-glow"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                style={{
                  pointerEvents: "none",
                  position: "absolute",
                  inset: 0,
                  background:
                    "radial-gradient(ellipse 90% 70% at 85% 50%, rgba(152,17,30,0.13) 0%, transparent 70%)",
                }}
              />
            )}
          </AnimatePresence>

          {/* ── Top content ── */}
          <div>
            {/* Label chip */}
            <motion.div
              animate={{ opacity: creatorCompressed ? 0.28 : 1 }}
              transition={SPRING}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.625rem",
                marginBottom: "1.5rem",
              }}
            >
              <div style={{
                width: 28, height: 28,
                borderRadius: 8,
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
                border: `1px solid ${creatorExpanded ? "rgba(215,38,56,0.38)" : "rgba(251,228,227,0.08)"}`,
                background: creatorExpanded ? "rgba(215,38,56,0.07)" : "rgba(251,228,227,0.02)",
                transition: "border-color 0.4s, background 0.4s",
              }}>
                <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                  <path
                    d="M7 1.5L8.6 5.1L12.5 5.6L9.75 8.2L10.5 12L7 10.1L3.5 12L4.25 8.2L1.5 5.6L5.4 5.1Z"
                    stroke={creatorExpanded ? "#D72638" : "rgba(251,228,227,0.40)"}
                    strokeWidth="1.1"
                    strokeLinejoin="round"
                    style={{ transition: "stroke 0.4s" }}
                  />
                </svg>
              </div>
              <span style={{
                fontFamily: "var(--font-jakarta)",
                fontSize: "10px", fontWeight: 500,
                letterSpacing: "0.20em",
                textTransform: "uppercase",
                color: creatorExpanded ? "#D72638" : "rgba(251,228,227,0.30)",
                transition: "color 0.4s",
                whiteSpace: "nowrap",
              }}>For Creators</span>
            </motion.div>

            {/* Main heading */}
            <motion.h3
              animate={{
                scale: creatorExpanded ? 1.0 : creatorCompressed ? 0.75 : 0.87,
                opacity: creatorCompressed ? 0.40 : 1,
              }}
              transition={SPRING}
              style={{
                fontFamily: "var(--font-cormorant)",
                fontStyle: "italic",
                fontWeight: 700,
                fontSize: "clamp(2rem, 3.6vw, 3rem)",
                lineHeight: 1.0,
                letterSpacing: "-0.02em",
                color: "#FBE4E3",
                transformOrigin: "left center",
                marginBottom: "0.25rem",
                whiteSpace: "nowrap",
              }}
            >
              For Creators
            </motion.h3>

            {/* Detail lines — opacity only */}
            <AnimatePresence>
              {creatorExpanded && (
                <motion.div
                  key="creator-details"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, delay: 0.1 }}
                  style={{
                    marginTop: "1.5rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.55rem",
                  }}
                >
                  {CREATOR_DETAILS.map((line, i) => (
                    <motion.p
                      key={line.text}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.28, delay: 0.12 + i * 0.06 }}
                      style={{
                        fontFamily:
                          line.style === "crimson"
                            ? "var(--font-cormorant)"
                            : "var(--font-jakarta)",
                        fontStyle: line.style === "crimson" ? "italic" : "normal",
                        fontWeight: line.style === "crimson" ? 600 : 300,
                        fontSize:
                          line.style === "crimson"
                            ? "clamp(1.2rem, 2vw, 1.6rem)"
                            : "clamp(0.875rem, 1.3vw, 1rem)",
                        lineHeight: 1.2,
                        color:
                          line.style === "crimson"
                            ? "#D72638"
                            : line.style === "muted"
                            ? "rgba(251,228,227,0.30)"
                            : "#FBE4E3",
                      }}
                    >
                      {line.text}
                    </motion.p>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Bottom — features + CTA ── */}
          <AnimatePresence>
            {creatorExpanded && (
              <motion.div
                key="creator-bottom"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.30, delay: 0.18 }}
              >
                <ul style={{
                  listStyle: "none", padding: 0, margin: "0 0 0.75rem 0",
                  display: "flex", flexDirection: "column", gap: "0.45rem",
                }}>
                  {CREATOR_FEATURES.map((label, i) => (
                    <motion.li
                      key={label}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.25, delay: 0.20 + i * 0.05 }}
                      style={{
                        display: "flex", alignItems: "flex-start", gap: "0.5rem",
                        fontFamily: "var(--font-jakarta)",
                        fontSize: "11.5px",
                        color: "rgba(251,228,227,0.38)",
                        lineHeight: 1.45,
                      }}
                    >
                      <span style={{ color: "#D72638", fontSize: "10px", marginTop: "3px", flexShrink: 0 }}>→</span>
                      {label}
                    </motion.li>
                  ))}
                </ul>

                {/* ── CTA Button — z-50 punches through animation layer ── */}
                <div className="relative z-50 pointer-events-auto mt-8">
                  <Link href="/auth/signup?role=creator">
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.25, delay: 0.38 }}
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        display: "inline-flex", alignItems: "center", gap: "0.35rem",
                        fontFamily: "var(--font-jakarta)",
                        fontSize: "11px", fontWeight: 600,
                        color: "#D72638",
                        cursor: "pointer",
                        letterSpacing: "0.02em",
                      }}
                    >
                      Start as a Creator →
                    </motion.span>
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        </div>
      </motion.div>
    </section>
  );
}
