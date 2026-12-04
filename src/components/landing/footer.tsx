"use client";
/**
 * components/landing/footer.tsx — House of Honey Editorial Anchor
 * ────────────────────────────────────────────────────────────────
 * Palette (strict):
 *   #3F0D12 Deep Bordeaux  — solid outer void
 *   #FBE4E3 Soft Blush     — all text / rule
 *   #D72638 Crimson Silk   — CTAs, accents, hover snap
 *
 * Structure:
 *   1. Tool logo marquee ("Built for the Modern Workflow")
 *   2. Stat cards — animated CountUp
 *   3. Cinematic Final CTA — large editorial serif
 *   4. Primary footer grid — Brand mark ✕ Nav columns
 *   5. Sub-footer bar — Copyright ✕ Diamond watermark
 *
 * All text on Bordeaux void. No gradients. No glows. No borders
 * except the single ultra-thin blush divider rule.
 * ────────────────────────────────────────────────────────────────
 */

import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { VizeLogo } from "@/components/ui/vize-logo";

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

const SPRING = { type: "spring" as const, stiffness: 55, damping: 22 };

// ── Animated counter ───────────────────────────────────────────────────────────
function CountUp({ to, prefix = "", suffix = "" }: { to: number; prefix?: string; suffix?: string }) {
  const [val, setVal] = useState(0);
  const spanRef = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          let n = 0;
          const step = to / 55;
          const timer = setInterval(() => {
            n += step;
            if (n >= to) { setVal(to); clearInterval(timer); }
            else setVal(Math.floor(n));
          }, 16);
        }
      },
      { threshold: 0.5 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [to]);

  return <span ref={spanRef}>{prefix}{val}{suffix}</span>;
}

// ── Stat data ─────────────────────────────────────────────────────────────────
const STATS = [
  { value: 24,  suffix: "h",  label: "Average Deal Close" },
  { value: 0,   prefix: "₹", suffix: "", label: "Platform Fee (Now)" },
  { value: 4,   suffix: "K",  label: "Max Upload Resolution" },
  { value: 100, suffix: "%",  label: "Self-Hosted Privacy" },
];

// ── Nav link data ──────────────────────────────────────────────────────────────
const NAV_GROUPS = [
  {
    heading: "Platform",
    links: [
      { label: "Creator Hub",   href: "/dashboard/creator" },
      { label: "Brand Studio",  href: "/dashboard/startup" },
      { label: "Deal Room",     href: "/dashboard/deal-room/overview" },
      { label: "Match Engine",  href: "/auth/signup" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About Vize",    href: `/under-development?feature=${encodeURIComponent("About Vize")}` },
      { label: "Manifesto",     href: `/under-development?feature=${encodeURIComponent("Manifesto")}` },
      { label: "Careers",       href: `/under-development?feature=${encodeURIComponent("Careers")}` },
      { label: "Contact",       href: "https://www.instagram.com/raghuvanshi__veer/" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Terms of Service", href: `/under-development?feature=${encodeURIComponent("Terms of Service")}` },
      { label: "Privacy Policy",   href: `/under-development?feature=${encodeURIComponent("Privacy Policy")}` },
      { label: "Cookie Policy",    href: `/under-development?feature=${encodeURIComponent("Cookie Policy")}` },
    ],
  },
];

// ── Nav link with crimson hover snap ──────────────────────────────────────────
function FooterLink({ href, label }: { href: string; label: string }) {
  const [hovered, setHovered] = useState(false);
  const isExternal = href.startsWith("http");
  return (
    <Link
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className="block text-[11px] font-semibold uppercase tracking-widest transition-colors duration-150"
      style={{ color: hovered ? "#D72638" : "rgba(251,228,227,0.50)", textDecoration: "none" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {label}
    </Link>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
export function Footer() {
  return (
    <div
      className={`${cormorant.variable} ${jakarta.variable}`}
      style={{ backgroundColor: "#3F292B", fontFamily: "var(--font-jakarta)" }}
    >

      {/* ══ SECTION 1 — PROOF LEDGER (Stat Cards + Narrative Header) ════════ */}
      <section className="pt-24 pb-16 px-6" style={{ backgroundColor: "#3F0D12" }}>
        <div className="max-w-5xl mx-auto">

          {/* ── Narrative header ──────────────────────────────────────────── */}
          <div className="flex flex-col items-center text-center mb-16">
            {/* Eyebrow */}
            <p
              className="text-[10px] tracking-[0.3em] uppercase font-bold mb-6"
              style={{
                color:         "#D72638",
                fontFamily:    "var(--font-jakarta)",
              }}
            >
              The Proof of Alignment
            </p>

            {/* Statement */}
            <h2
              className="font-light max-w-2xl mx-auto leading-relaxed"
              style={{
                fontFamily:   "var(--font-cormorant)",
                fontStyle:    "italic",
                fontSize:     "clamp(1.6rem, 3.5vw, 2.4rem)",
                color:        "#FBE4E3",
                letterSpacing: "0.01em",
                lineHeight:   1.45,
              }}
            >
              We eliminated the middlemen.
              <br />
              The resulting efficiency is mathematical.
            </h2>
          </div>

          {/* ── Stat grid ─────────────────────────────────────────────────── */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px" style={{ backgroundColor: "rgba(251,228,227,0.06)" }}>
            {STATS.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ ...SPRING, delay: i * 0.06 }}
                viewport={{ once: true, margin: "-40px" }}
                className="flex flex-col items-center justify-center text-center py-10 px-6"
                style={{ backgroundColor: "#3F0D12" }}
              >
                <p
                  className="leading-none mb-2"
                  style={{
                    fontFamily: "var(--font-cormorant)",
                    fontSize: "clamp(2.2rem, 5vw, 3rem)",
                    fontWeight: 300,
                    fontStyle: "italic",
                    color: "#FBE4E3",
                  }}
                >
                  <CountUp to={s.value} prefix={s.prefix ?? ""} suffix={s.suffix} />
                </p>
                <p
                  className="text-[10px] uppercase tracking-[0.20em]"
                  style={{ color: "rgba(251,228,227,0.28)" }}
                >
                  {s.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ SECTION 2 — GLASS CTA ═══════════════════════════════════ */}
      <section
        className="relative w-full py-32 md:py-48 flex flex-col items-center justify-center overflow-hidden"
        style={{ borderTop: "1px solid rgba(251,228,227,0.10)", borderBottom: "1px solid rgba(251,228,227,0.10)" }}
      >
        {/* Layer 0 — Base lounge image, 80% opacity */}
        <div
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          aria-hidden
          style={{
            backgroundImage: "url('/Hero-section1.png')",
            opacity: 0.80,
          }}
        />

        {/* Layer 1 — Neutral glass veil — no red tint */}
        <div
          className="absolute inset-0 z-[1]"
          aria-hidden
          style={{
            backdropFilter:       "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            backgroundColor:      "rgba(0,0,0,0.50)",
          }}
        />

        {/* Layer 2 — Foreground content */}
        <div className="relative z-10 flex flex-col items-center w-full max-w-4xl mx-auto px-4 text-center">
          <motion.p
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={SPRING}
            viewport={{ once: true }}
            className="text-[9px] font-medium uppercase tracking-[0.30em] mb-8"
            style={{ color: "rgba(251,228,227,0.22)" }}
          >
            Ready to begin?
          </motion.p>

          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ ...SPRING, delay: 0.06 }}
            viewport={{ once: true }}
          >
            <p
              className="font-light mb-3"
              style={{
                fontFamily: "var(--font-jakarta)",
                fontSize: "clamp(1rem, 2.5vw, 1.35rem)",
                color: "rgba(251,228,227,0.35)",
                letterSpacing: "0.02em",
              }}
            >
              Your first Deal Room is
            </p>
            <h2
              style={{
                fontFamily: "var(--font-cormorant)",
                fontSize: "clamp(4rem, 11vw, 8rem)",
                fontWeight: 300,
                fontStyle: "italic",
                color: "#FBE4E3",
                lineHeight: 0.92,
                letterSpacing: "-0.025em",
              }}
            >
              waiting.
            </h2>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ ...SPRING, delay: 0.14 }}
            viewport={{ once: true }}
            className="mt-8 mb-12"
            style={{
              color: "rgba(251,228,227,0.25)",
              fontSize: "clamp(0.8rem, 1.8vw, 0.95rem)",
              letterSpacing: "0.02em",
            }}
          >
            Join brands and creators already using Vize. No credit card required.
          </motion.p>

          {/* CTAs — editorial flat rectangles */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ ...SPRING, delay: 0.18 }}
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <Link href="/auth/signup?role=brand" id="footer-cta-brand">
              <motion.div
                whileHover={{ backgroundColor: "#D72638", borderColor: "#D72638" }}
                whileTap={{ scale: 0.98 }}
                className="cursor-pointer px-10 py-4 transition-colors duration-200"
                style={{
                  backgroundColor: "transparent",
                  border: "1px solid rgba(251,228,227,0.30)",
                }}
              >
                <span
                  className="text-[12px] font-semibold uppercase tracking-widest"
                  style={{ color: "#FBE4E3" }}
                >
                  I am a Brand →
                </span>
              </motion.div>
            </Link>

            <Link href="/auth/signup?role=creator" id="footer-cta-creator">
              <motion.div
                whileHover={{ backgroundColor: "#D72638", borderColor: "#D72638" }}
                whileTap={{ scale: 0.98 }}
                className="cursor-pointer px-10 py-4 transition-colors duration-200"
                style={{
                  backgroundColor: "transparent",
                  border: "1px solid rgba(251,228,227,0.30)",
                }}
              >
                <span
                  className="text-[12px] font-medium uppercase tracking-widest"
                  style={{ color: "rgba(251,228,227,0.70)" }}
                >
                  I am a Creator
                </span>
              </motion.div>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ══ SECTION 3 — PRIMARY FOOTER GRID ═════════════════════════════ */}
      <section className="px-6 pt-24 pb-16">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-16">

            {/* Left — Brand Mark */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={SPRING}
              viewport={{ once: true }}
              className="md:col-span-1"
            >
              {/* Geometric Vize brand mark + wordmark */}
              <Link href="/" style={{ textDecoration: "none", display: "inline-block" }}>
                <VizeLogo size={32} variant="blush" showWordmark />
              </Link>

              {/* Mission line */}
              <p
                className="mt-5 leading-relaxed"
                style={{
                  color: "rgba(251,228,227,0.30)",
                  fontSize: "12px",
                  letterSpacing: "0.04em",
                  lineHeight: 1.7,
                }}
              >
                The deal room where elite<br />
                creators meet ambitious brands.
              </p>

            </motion.div>

            {/* Right — Nav columns */}
            {NAV_GROUPS.map((group, gi) => (
              <motion.div
                key={group.heading}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ ...SPRING, delay: 0.05 + gi * 0.06 }}
                viewport={{ once: true }}
              >
                <p
                  className="text-[9px] uppercase tracking-[0.28em] mb-6"
                  style={{ color: "rgba(251,228,227,0.22)" }}
                >
                  {group.heading}
                </p>
                <div className="flex flex-col gap-4">
                  {group.links.map((link) => (
                    <FooterLink key={link.label} href={link.href} label={link.label} />
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ SECTION 4 — SUB-FOOTER BAR ═══════════════════════════════════ */}
      <div
        className="px-6 pt-8 pb-10"
        style={{ borderTop: "1px solid rgba(251,228,227,0.07)" }}
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">

          {/* Copyright */}
          <p
            className="text-[9px] uppercase tracking-[0.28em]"
            style={{ color: "rgba(251,228,227,0.22)" }}
          >
            © 2026 VIZE. ALL RIGHTS RESERVED.
          </p>

          {/* Signature */}
          <p
            className="text-sm md:text-base tracking-widest uppercase mt-4 md:mt-0"
            style={{
              fontFamily: "var(--font-cormorant)",
              color: "rgba(251,228,227,0.50)",
            }}
          >
            THE RAGHUVANSHI
          </p>

        </div>
      </div>
    </div>
  );
}
