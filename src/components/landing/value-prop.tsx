"use client";
/**
 * components/landing/value-prop.tsx — Phase 6 v4 (Bordeaux Redesign)
 * ─────────────────────────────────────────────────────────────────
 * Design: Scrollytelling split-screen — Bordeaux palette
 *
 * Animation rules (STRICT):
 *   • Left-column elements: x: "-100vw" → x: 0   (sweep from LEFT)
 *   • Right-column elements: x: "100vw"  → x: 0  (sweep from RIGHT)
 *   • Spring: stiffness: 60, damping: 25
 *   • Trigger: whileInView, once: true, margin: "-80px"
 *   • ZERO vertical slides
 * ─────────────────────────────────────────────────────────────────
 */

import { motion } from "framer-motion";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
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

// ── Feature data ──────────────────────────────────────────────────
const BRAND_FEATURES = [
  {
    label: "Direct Access",
    desc: "Browse vetted creators with real engagement data, niche verification, and AI match scores. No cold outreach.",
  },
  {
    label: "Cinematic Review Studio",
    desc: "Preview 4K submissions in a purpose-built theater mode. Annotate, approve, or request revisions in one command center.",
  },
  {
    label: "Zero Friction",
    desc: "No agency fees, no middlemen, no month-long negotiations. Brief to delivery in one seamless environment.",
  },
];

const CREATOR_FEATURES = [
  {
    label: "Look Expensive",
    desc: "Your work is presented in a glassmorphic studio — not a Google Drive link. Every deliverable looks like a premium pitch.",
  },
  {
    label: "Pitch Better",
    desc: "AI-generated match scores explain exactly why you're the right creator. Let the data make your case.",
  },
  {
    label: "Deliver Seamlessly",
    desc: "Upload 4K video, RAW files, and PSDs from your Deal Room. Track status, collect feedback, ship faster.",
  },
];

// ── Feature row ───────────────────────────────────────────────────
function FeatureRow({
  label,
  desc,
  side,
}: {
  label: string;
  desc: string;
  side: "left" | "right";
}) {
  return (
    <motion.div
      initial={{ x: side === "left" ? "-100vw" : "100vw", opacity: 0 }}
      whileInView={{ x: 0, opacity: 1 }}
      transition={SPRING}
      viewport={{ once: true, margin: "-60px" }}
      className="group flex items-start gap-4 py-5"
      style={{ borderBottom: "1px solid rgba(251,228,227,0.05)" }}
    >
      {/* Accent bar */}
      <div
        className="flex-shrink-0 w-0.5 self-stretch rounded-full opacity-25 group-hover:opacity-100 transition-opacity duration-500"
        style={{ background: "#D72638" }}
      />
      <div className="flex-1 min-w-0">
        <div className="mb-1.5">
          <span
            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-[0.12em] uppercase"
            style={{
              background: "rgba(215,38,56,0.08)",
              border: "1px solid rgba(215,38,56,0.22)",
              color: "#D72638",
              fontFamily: "var(--font-jakarta)",
            }}
          >
            {label}
          </span>
        </div>
        <p
          className="text-[13.5px] leading-relaxed"
          style={{
            color: "rgba(251,228,227,0.38)",
            fontFamily: "var(--font-jakarta)",
          }}
        >
          {desc}
        </p>
      </div>
    </motion.div>
  );
}

export function ValueProp() {
  return (
    <section
      className={`${cormorant.variable} ${jakarta.variable} relative py-32 px-5 overflow-hidden`}
      style={{ background: "#0d0204" }}
    >
      {/* Grain */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: "200px 200px",
        }}
      />

      {/* Ambient glows */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div
          className="absolute"
          style={{
            top: "50%",
            left: "-15%",
            width: "50vw",
            height: "60vh",
            transform: "translateY(-50%)",
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse, rgba(63,13,18,0.55) 0%, transparent 70%)",
            filter: "blur(80px)",
          }}
        />
        <div
          className="absolute"
          style={{
            top: "50%",
            right: "-15%",
            width: "50vw",
            height: "60vh",
            transform: "translateY(-50%)",
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse, rgba(152,17,30,0.22) 0%, transparent 70%)",
            filter: "blur(80px)",
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Section header — sweeps from LEFT */}
        <div className="text-center mb-20">
          <motion.span
            initial={{ x: -80, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            transition={SPRING}
            viewport={{ once: true, margin: "-80px" }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#FBE4E3]/[0.08] bg-[#FBE4E3]/[0.03] backdrop-blur-xl text-[#FBE4E3]/35 text-[11px] font-medium tracking-[0.22em] uppercase mb-7"
            style={{ fontFamily: "var(--font-jakarta)" }}
          >
            Built for both sides
          </motion.span>

          <motion.h2
            initial={{ x: -80, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            transition={{ ...SPRING, delay: 0.05 }}
            viewport={{ once: true, margin: "-80px" }}
            className="font-light leading-tight"
            style={{
              fontFamily: "var(--font-jakarta)",
              fontSize: "clamp(2.2rem, 5.5vw, 4rem)",
              letterSpacing: "-0.03em",
              color: "rgba(251,228,227,0.75)",
            }}
          >
            Two worlds.{" "}
            <span
              className="font-bold italic"
              style={{
                fontFamily: "var(--font-cormorant)",
                background:
                  "linear-gradient(135deg, #FBE4E3 0%, #D72638 60%, #FBE4E3 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              One platform.
            </span>
          </motion.h2>
        </div>

        {/* ── Split-screen panel ──────────────────────────────────── */}
        <div
          className="relative rounded-3xl"
          style={{
            border: "1px solid rgba(251,228,227,0.06)",
            background: "rgba(251,228,227,0.01)",
            backdropFilter: "blur(40px)",
            boxShadow:
              "inset 0 1px 0 rgba(251,228,227,0.04), 0 32px 80px rgba(0,0,0,0.45)",
          }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* ── FOR BRANDS — LEFT, sweeps from LEFT ─────────── */}
            <div className="relative p-10 lg:p-14">
              <div
                className="pointer-events-none absolute -top-20 -left-20 w-64 h-64 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(215,38,56,0.14) 0%, transparent 70%)",
                  filter: "blur(50px)",
                }}
              />

              <div className="relative z-10">
                {/* Brand label — sweeps from LEFT */}
                <motion.div
                  initial={{ x: -80, opacity: 0 }}
                  whileInView={{ x: 0, opacity: 1 }}
                  transition={SPRING}
                  viewport={{ once: true, margin: "-60px" }}
                  className="flex items-center gap-3 mb-8"
                >
                  <div
                    className="w-7 h-7 rounded-xl flex items-center justify-center"
                    style={{
                      background: "rgba(215,38,56,0.12)",
                      border: "1px solid rgba(215,38,56,0.28)",
                    }}
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"
                        stroke="rgba(215,38,56,0.9)"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <span
                    className="text-[11px] font-semibold tracking-[0.22em] uppercase"
                    style={{
                      color: "rgba(215,38,56,0.8)",
                      fontFamily: "var(--font-jakarta)",
                    }}
                  >
                    For Brands
                  </span>
                </motion.div>

                {/* Headline — sweeps from LEFT */}
                <motion.div
                  initial={{ x: -80, opacity: 0 }}
                  whileInView={{ x: 0, opacity: 1 }}
                  transition={{ ...SPRING, delay: 0.07 }}
                  viewport={{ once: true, margin: "-60px" }}
                  className="mb-10"
                >
                  <h3
                    className="font-bold leading-tight"
                    style={{
                      fontFamily: "var(--font-jakarta)",
                      fontSize: "clamp(1.5rem, 3vw, 2.2rem)",
                      letterSpacing: "-0.025em",
                      color: "rgba(251,228,227,0.90)",
                    }}
                  >
                    Direct Access.
                  </h3>
                  <h3
                    className="font-bold italic leading-tight"
                    style={{
                      fontFamily: "var(--font-cormorant)",
                      fontSize: "clamp(1.7rem, 3.5vw, 2.6rem)",
                      letterSpacing: "-0.02em",
                      background:
                        "linear-gradient(135deg, #FBE4E3 0%, #D72638 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }}
                  >
                    Cinematic Review Studio.
                  </h3>
                  <h3
                    className="font-light leading-tight"
                    style={{
                      fontFamily: "var(--font-jakarta)",
                      fontSize: "clamp(1.5rem, 3vw, 2.2rem)",
                      color: "rgba(251,228,227,0.35)",
                    }}
                  >
                    Zero Friction.
                  </h3>
                </motion.div>

                {/* Feature rows — each sweeps from LEFT */}
                {BRAND_FEATURES.map((f) => (
                  <FeatureRow key={f.label} label={f.label} desc={f.desc} side="left" />
                ))}
              </div>
            </div>

            {/* ── RAZOR DIVIDER ─────────────────────────────────── */}
            <div
              className="lg:absolute lg:inset-y-0 lg:left-1/2 lg:w-px w-full h-px lg:h-auto"
              style={{
                background:
                  "linear-gradient(to bottom, transparent, rgba(251,228,227,0.06) 20%, rgba(251,228,227,0.06) 80%, transparent)",
              }}
            />

            {/* ── FOR CREATORS — RIGHT, sweeps from RIGHT ──────── */}
            <div className="relative p-10 lg:p-14">
              <div
                className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(152,17,30,0.18) 0%, transparent 70%)",
                  filter: "blur(50px)",
                }}
              />

              <div className="relative z-10">
                {/* Creator label — sweeps from RIGHT */}
                <motion.div
                  initial={{ x: 80, opacity: 0 }}
                  whileInView={{ x: 0, opacity: 1 }}
                  transition={SPRING}
                  viewport={{ once: true, margin: "-60px" }}
                  className="flex items-center gap-3 mb-8"
                >
                  <div
                    className="w-7 h-7 rounded-xl flex items-center justify-center"
                    style={{
                      background: "rgba(251,228,227,0.06)",
                      border: "1px solid rgba(251,228,227,0.14)",
                    }}
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                      <polygon
                        points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
                        stroke="rgba(251,228,227,0.70)"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <span
                    className="text-[11px] font-semibold tracking-[0.22em] uppercase"
                    style={{
                      color: "rgba(251,228,227,0.55)",
                      fontFamily: "var(--font-jakarta)",
                    }}
                  >
                    For Creators
                  </span>
                </motion.div>

                {/* Headline — sweeps from RIGHT */}
                <motion.div
                  initial={{ x: 80, opacity: 0 }}
                  whileInView={{ x: 0, opacity: 1 }}
                  transition={{ ...SPRING, delay: 0.07 }}
                  viewport={{ once: true, margin: "-60px" }}
                  className="mb-10"
                >
                  <h3
                    className="font-bold leading-tight"
                    style={{
                      fontFamily: "var(--font-jakarta)",
                      fontSize: "clamp(1.5rem, 3vw, 2.2rem)",
                      color: "rgba(251,228,227,0.90)",
                    }}
                  >
                    Look Expensive.
                  </h3>
                  <h3
                    className="font-bold italic leading-tight"
                    style={{
                      fontFamily: "var(--font-cormorant)",
                      fontSize: "clamp(1.7rem, 3.5vw, 2.6rem)",
                      letterSpacing: "-0.02em",
                      background:
                        "linear-gradient(135deg, #FBE4E3 0%, #98111E 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }}
                  >
                    Pitch Better.
                  </h3>
                  <h3
                    className="font-light leading-tight"
                    style={{
                      fontFamily: "var(--font-jakarta)",
                      fontSize: "clamp(1.5rem, 3vw, 2.2rem)",
                      color: "rgba(251,228,227,0.35)",
                    }}
                  >
                    Deliver Seamlessly.
                  </h3>
                </motion.div>

                {/* Feature rows — each sweeps from RIGHT */}
                {CREATOR_FEATURES.map((f) => (
                  <FeatureRow key={f.label} label={f.label} desc={f.desc} side="right" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
