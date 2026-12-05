"use client";
/**
 * components/landing/dual-value-prop.tsx — Redesign v2
 * ─────────────────────────────────────────────────────────────
 * Bento-style asymmetric grid. Dashboard-grade glassmorphism.
 * Two large glass panels, each with a hero stat, feature rows
 * with glowing left-border accents, and animated count-up.
 * ─────────────────────────────────────────────────────────────
 */

import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { Playfair_Display, Inter } from "next/font/google";
import {
  Film,
  Gem,
  Handshake,
  Lock,
  MessageSquare,
  Package,
  Target,
  Zap,
  type LucideIcon,
} from "lucide-react";

const playfair = Playfair_Display({
  subsets: ["latin"], weight: ["700"], style: ["italic"],
  variable: "--font-playfair", display: "swap",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

// ── Animated number counter ───────────────────────────────────
function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = to / 60;
    const timer = setInterval(() => {
      start += step;
      if (start >= to) { setVal(to); clearInterval(timer); }
      else setVal(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, to]);
  return <span ref={ref}>{val}{suffix}</span>;
}

const BRAND_FEATURES: { Icon: LucideIcon; color: "violet" | "cyan"; title: string; desc: string }[] = [
  { Icon: Zap, color: "violet", title: "No Agency Fees", desc: "Work directly with creators. Zero middleman markup, zero hidden costs." },
  { Icon: Target, color: "violet", title: "Direct Access", desc: "Browse vetted profiles with real engagement data and niche verification." },
  { Icon: Film, color: "violet", title: "Cinematic Review Studio", desc: "Preview 4K submissions, annotate frames, and approve in one focused environment." },
  { Icon: Lock, color: "violet", title: "Protected Milestones", desc: "Funds release only when work is approved — fully escrow-protected." },
];

const CREATOR_FEATURES: { Icon: LucideIcon; color: "violet" | "cyan"; title: string; desc: string }[] = [
  { Icon: Gem, color: "cyan", title: "Look Expensive", desc: "Your work presented in a glassmorphic studio — not a Google Drive folder." },
  { Icon: Handshake, color: "cyan", title: "Pitch Better", desc: "AI match scores tell brands exactly why you're the right fit, instantly." },
  { Icon: Package, color: "cyan", title: "Deliver Seamlessly", desc: "Upload 4K video, 3D renders, RAW files — straight from the Deal Room." },
  { Icon: MessageSquare, color: "cyan", title: "Real-Time Negotiation", desc: "Close deals faster with live chat built for creative briefs." },
];

interface FeatureRowProps {
  Icon: LucideIcon;
  color: "violet" | "cyan";
  title: string;
  desc: string;
  delay: number;
  inView: boolean;
}

function FeatureRow({ Icon, color, title, desc, delay, inView }: FeatureRowProps) {
  const accent = color === "violet" ? "bg-violet-500" : "bg-cyan-400";
  const iconBg  = color === "violet" ? "bg-violet-500/10 text-violet-300" : "bg-cyan-500/10 text-cyan-300";
  return (
    <motion.div
      initial={{ opacity: 0, x: color === "violet" ? -12 : 12 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="flex items-start gap-3 group"
    >
      {/* Accent bar */}
      <div className={`w-0.5 self-stretch rounded-full ${accent} opacity-40 group-hover:opacity-80 transition-opacity flex-shrink-0`} />
      <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
        <Icon size={15} strokeWidth={1.75} />
      </div>
      <div>
        <p className="text-white/90 text-sm font-semibold leading-tight mb-0.5">{title}</p>
        <p className="text-white/35 text-xs leading-relaxed">{desc}</p>
      </div>
    </motion.div>
  );
}

export function DualValueProp() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section
      ref={ref}
      className={`${playfair.variable} ${inter.variable} relative py-32 px-6 overflow-hidden`}
    >
      {/* Noise texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.025]"
        style={{ backgroundImage: "url('/noise.svg')", backgroundSize: "200px 200px" }}
      />

      {/* Ambient glows */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-1/2 -left-32 w-[500px] h-[500px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)", filter: "blur(60px)" }} />
        <div className="absolute top-1/2 -right-32 w-[500px] h-[500px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(34,211,238,0.06) 0%, transparent 70%)", filter: "blur(60px)" }} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Section label */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-20"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] text-white/40 text-[11px] tracking-[0.18em] uppercase mb-6">
            Built for both sides of the creative economy
          </span>
          <h2
            className="text-5xl sm:text-6xl font-bold text-white leading-tight"
            style={{ fontFamily: "var(--font-inter)" }}
          >
            Two worlds.{" "}
            <span
              className="italic"
              style={{
                fontFamily: "var(--font-playfair)",
                background: "linear-gradient(135deg, #a78bfa, #22d3ee)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              One platform.
            </span>
          </h2>
        </motion.div>

        {/* Bento grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {/* ── Brand Panel ── */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative rounded-3xl overflow-hidden border border-violet-500/[0.12] bg-white/[0.02] backdrop-blur-xl p-8"
            style={{ boxShadow: "inset 0 1px 0 rgba(139,92,246,0.1), 0 0 60px rgba(139,92,246,0.04)" }}
          >
            {/* Noise on card */}
            <div className="absolute inset-0 opacity-[0.03]"
              style={{ backgroundImage: "url('/noise.svg')", backgroundSize: "200px" }} />
            {/* Corner glow */}
            <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)", filter: "blur(30px)" }} />

            <div className="relative z-10">
              {/* Label */}
              <p className="text-[10px] text-violet-400/60 uppercase tracking-[0.25em] mb-2">For Brands</p>

              {/* Hero stat */}
              <div className="mb-8">
                <p
                  className="text-6xl font-bold text-white leading-none mb-1 italic"
                  style={{ fontFamily: "var(--font-playfair)" }}
                >
                  ₹<CountUp to={140000} /><span className="text-3xl">+</span>
                </p>
                <p className="text-white/30 text-sm">saved per campaign vs. traditional agencies</p>
              </div>

              {/* Divider */}
              <div className="h-px bg-gradient-to-r from-violet-500/20 via-white/5 to-transparent mb-8" />

              {/* Features */}
              <div className="space-y-5">
                {BRAND_FEATURES.map((f, i) => (
                  <FeatureRow key={f.title} {...f} color="violet" delay={0.3 + i * 0.08} inView={inView} />
                ))}
              </div>

              {/* CTA chip */}
              <div className="mt-8 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-violet-500/20 bg-violet-500/[0.06] text-violet-300 text-xs font-medium">
                Move fast. Spend smart. →
              </div>
            </div>
          </motion.div>

          {/* ── Creator Panel ── */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.25, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative rounded-3xl overflow-hidden border border-cyan-500/[0.10] bg-white/[0.02] backdrop-blur-xl p-8"
            style={{ boxShadow: "inset 0 1px 0 rgba(34,211,238,0.08), 0 0 60px rgba(34,211,238,0.03)" }}
          >
            <div className="absolute inset-0 opacity-[0.03]"
              style={{ backgroundImage: "url('/noise.svg')", backgroundSize: "200px" }} />
            <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(34,211,238,0.08) 0%, transparent 70%)", filter: "blur(30px)" }} />

            <div className="relative z-10">
              <p className="text-[10px] text-cyan-400/60 uppercase tracking-[0.25em] mb-2">For Creators</p>

              <div className="mb-8">
                <p
                  className="text-6xl font-bold text-white leading-none mb-1 italic"
                  style={{ fontFamily: "var(--font-playfair)" }}
                >
                  <CountUp to={3} />×
                </p>
                <p className="text-white/30 text-sm">more deals closed vs. traditional marketplaces</p>
              </div>

              <div className="h-px bg-gradient-to-r from-cyan-500/20 via-white/5 to-transparent mb-8" />

              <div className="space-y-5">
                {CREATOR_FEATURES.map((f, i) => (
                  <FeatureRow key={f.title} {...f} color="cyan" delay={0.4 + i * 0.08} inView={inView} />
                ))}
              </div>

              <div className="mt-8 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-cyan-500/20 bg-cyan-500/[0.06] text-cyan-300 text-xs font-medium">
                Look premium. Earn more. →
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
