"use client";
/**
 * components/landing/interactive-teaser.tsx — Phase 6 v4 (Bordeaux)
 * ─────────────────────────────────────────────────────────────────
 * Animation rules (STRICT):
 *   • Section header → sweep from LEFT
 *   • Browser chrome frame → sweep from RIGHT
 *   • Chat panel content → sweep from LEFT
 *   • Command center panel → sweep from RIGHT
 *   • Spring: stiffness: 60, damping: 25
 *   • ZERO vertical slides
 * ─────────────────────────────────────────────────────────────────
 */

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Check, Lock } from "lucide-react";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["700"],
  style: ["italic"],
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

// ── Mock chat messages ────────────────────────────────────────────
const MESSAGES = [
  { id: 1, sender: "brand", text: "We loved the rough cut — can we see the color-graded 4K master?", time: "2:14 PM" },
  { id: 2, sender: "creator", text: "On it! Uploading the final grade now — live in 2 min.", time: "2:16 PM" },
  { id: 3, sender: "brand", text: "Perfect. I'll review it in the studio. Let's close this.", time: "2:17 PM" },
  { id: 4, sender: "creator", text: "Done — file is live. Ready for your approval.", time: "2:19 PM" },
];

function Bubble({ msg, delay }: { msg: (typeof MESSAGES)[0]; delay: number }) {
  const isBrand = msg.sender === "brand";
  return (
    <motion.div
      initial={{ x: -80, opacity: 0 }}
      whileInView={{ x: 0, opacity: 1 }}
      transition={{ ...SPRING, delay }}
      viewport={{ once: true, margin: "-40px" }}
      className={`flex ${isBrand ? "justify-end" : "justify-start"}`}
    >
      <div
        className="max-w-[82%] px-3.5 py-2.5 rounded-2xl text-[12px] leading-relaxed"
        style={
          isBrand
            ? {
                // Brand bubble: crimson tint on blush — legible dark text
                background: "rgba(215,38,56,0.12)",
                border: "1px solid rgba(215,38,56,0.25)",
                color: "#3F0D12",
                borderBottomRightRadius: "4px",
                fontFamily: "var(--font-jakarta)",
              }
            : {
                // Creator bubble: white tint on blush — dark bordeaux text
                background: "rgba(255,255,255,0.55)",
                border: "1px solid rgba(63,13,18,0.10)",
                color: "#3F0D12",
                borderBottomLeftRadius: "4px",
                fontFamily: "var(--font-jakarta)",
              }
        }
      >
        <p>{msg.text}</p>
        <p className="text-[9px] mt-1 text-right" style={{ color: "rgba(63,13,18,0.40)" }}>
          {msg.time}
        </p>
      </div>
    </motion.div>
  );
}

// ── Command Center ────────────────────────────────────────────────
function CommandCenter() {
  const [state, setState] = useState<"idle" | "hover" | "approved">("idle");

  return (
    <div className="space-y-3">
      {/* AI Match badge */}
      <div
        className="flex items-center gap-3 p-3 rounded-2xl"
        style={{
          background: "rgba(255,255,255,0.50)",
          border: "1px solid rgba(63,13,18,0.10)",
        }}
      >
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-bold flex-shrink-0"
          style={{
            background: "radial-gradient(circle, rgba(215,38,56,0.18) 0%, rgba(215,38,56,0.06) 100%)",
            border: "1px solid rgba(215,38,56,0.35)",
            color: "#D72638",
            fontFamily: "var(--font-jakarta)",
          }}
        >
          91
        </div>
        <div>
          <p className="text-[12px] font-semibold" style={{ color: "#3F0D12", fontFamily: "var(--font-jakarta)" }}>
            Exceptional Fit
          </p>
          <p className="text-[10px]" style={{ color: "rgba(63,13,18,0.50)", fontFamily: "var(--font-jakarta)" }}>
            AI Match Score · Vize Intelligence
          </p>
        </div>
      </div>

      {/* Deliverable card */}
      <div
        className="rounded-2xl p-3.5"
        style={{
          background: "rgba(255,255,255,0.50)",
          border: "1px solid rgba(215,38,56,0.20)",
        }}
      >
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <p className="text-[12px] font-semibold leading-tight" style={{ color: "#3F0D12", fontFamily: "var(--font-jakarta)" }}>
            Final Color Grade — Reels Campaign
          </p>
          <span
            className="text-[9px] px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0 font-medium"
            style={{
              border: "1px solid rgba(215,38,56,0.35)",
              background: "rgba(215,38,56,0.12)",
              color: "#D72638",
              fontFamily: "var(--font-jakarta)",
            }}
          >
            Awaiting Review
          </span>
        </div>
        <p className="text-[10px]" style={{ color: "rgba(63,13,18,0.55)", fontFamily: "var(--font-jakarta)" }}>
          3 files · 2.1 GB · Uploaded 2 min ago
        </p>
      </div>

      {/* Approve / Confirmed */}
      <AnimatePresence mode="wait">
        {state !== "approved" ? (
          <motion.button
            key="approve-btn"
            id="approve-deliverable-btn"
            layout
            whileHover={{ scale: 1.025 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 380, damping: 18 }}
            onHoverStart={() => setState("hover")}
            onHoverEnd={() => setState("idle")}
            onClick={() => setState("approved")}
            className="relative w-full py-3 rounded-xl overflow-hidden text-[12px] font-semibold"
            style={{
              background: "linear-gradient(135deg, #D72638 0%, #98111E 100%)",
              border: "1px solid rgba(215,38,56,0.40)",
              boxShadow:
                state === "hover"
                  ? "0 0 0 1px rgba(215,38,56,0.35), 0 0 32px rgba(215,38,56,0.50)"
                  : "0 0 0 1px rgba(215,38,56,0.12), 0 0 0 rgba(215,38,56,0)",
              transition: "box-shadow 0.3s ease",
              fontFamily: "var(--font-jakarta)",
              color: "#FBE4E3",
            }}
          >
            <AnimatePresence>
              {state === "hover" && (
                <motion.div
                  key="shimmer"
                  initial={{ x: "-100%" }}
                  animate={{ x: "200%" }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.65, ease: "linear" }}
                  className="absolute inset-0"
                  style={{
                    background: "linear-gradient(90deg, transparent, rgba(251,228,227,0.14), transparent)",
                  }}
                />
              )}
            </AnimatePresence>
            <span className="relative z-10 inline-flex items-center gap-1.5">
              <Check size={13} strokeWidth={2.2} />
              Approve Deliverable
            </span>
          </motion.button>
        ) : (
          <motion.div
            key="approved-state"
            layout
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
            className="w-full py-3 rounded-xl flex items-center justify-center gap-2.5"
            style={{
              border: "1px solid rgba(215,38,56,0.30)",
              background: "rgba(215,38,56,0.08)",
              boxShadow: "0 0 24px rgba(215,38,56,0.22)",
            }}
          >
            <motion.span
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 300, delay: 0.1 }}
              style={{ color: "#D72638", display: "inline-flex" }}
            >
              <Check size={15} strokeWidth={2.4} />
            </motion.span>
            <span className="text-[12px] font-semibold" style={{ color: "#D72638", fontFamily: "var(--font-jakarta)" }}>
              Deliverable Approved!
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {state !== "approved" && (
          <motion.button
            exit={{ opacity: 0, x: "100vw" }}
            transition={{ duration: 0.3 }}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.97 }}
            className="w-full py-2.5 rounded-xl text-[12px] font-medium transition-all"
            style={{
              border: "1px solid rgba(63,13,18,0.15)",
              background: "rgba(63,13,18,0.04)",
              color: "rgba(63,13,18,0.45)",
              fontFamily: "var(--font-jakarta)",
            }}
          >
            ↩ Request Revision
          </motion.button>
        )}
      </AnimatePresence>

      <p
        className="text-center text-[9px]"
        style={{ color: "rgba(63,13,18,0.40)", fontFamily: "var(--font-jakarta)" }}
      >
        {state === "approved" ? "Deal complete — spring physics at work" : "Click to feel the spring physics"}
      </p>
    </div>
  );
}

// ── Main Export ───────────────────────────────────────────────────
export function InteractiveTeaser() {
  return (
    <section
      className={`${cormorant.variable} ${jakarta.variable} relative py-32 px-5 overflow-hidden`}
      style={{ background: "#FBE4E3" }}
    >
      {/* Subtle paper grain — light mode texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: "200px 200px",
        }}
      />

      {/* Ambient crimson warmth — very subtle on light bg */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden>
        <div
          style={{
            width: "700px",
            height: "400px",
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse, rgba(215,38,56,0.06) 0%, rgba(63,13,18,0.04) 50%, transparent 70%)",
            filter: "blur(80px)",
          }}
        />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Section header — sweeps from LEFT */}
        <div className="text-center mb-14">
          <motion.span
            initial={{ x: -80, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            transition={SPRING}
            viewport={{ once: true, margin: "-60px" }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-medium tracking-[0.22em] uppercase mb-7"
            style={{
              fontFamily: "var(--font-jakarta)",
              border: "1px solid rgba(63,13,18,0.15)",
              background: "rgba(63,13,18,0.06)",
              color: "rgba(63,13,18,0.55)",
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ background: "#D72638" }}
            />
            Interactive Preview
          </motion.span>

          <motion.h2
            initial={{ x: -80, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            transition={{ ...SPRING, delay: 0.06 }}
            viewport={{ once: true, margin: "-60px" }}
            className="font-bold leading-tight tracking-tight mb-4"
            style={{
              fontFamily: "var(--font-jakarta)",
              fontSize: "clamp(2rem, 5.5vw, 3.75rem)",
              letterSpacing: "-0.03em",
              color: "#3F0D12",
            }}
          >
            Feel it before you{" "}
            <span
              className="italic"
              style={{
                fontFamily: "var(--font-cormorant)",
                color: "#D72638",
              }}
            >
              sign up.
            </span>
          </motion.h2>

          <motion.p
            initial={{ x: -80, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            transition={{ ...SPRING, delay: 0.1 }}
            viewport={{ once: true, margin: "-60px" }}
            className="max-w-lg mx-auto"
            style={{
              color: "rgba(63,13,18,0.50)",
              fontFamily: "var(--font-jakarta)",
              fontSize: "clamp(0.875rem, 2vw, 1rem)",
            }}
          >
            This is the actual Review Studio interface. Hover, click, and feel the spring physics built into every interaction.
          </motion.p>
        </div>

        {/* ── Browser chrome frame — sweeps from RIGHT ──────────── */}
        <motion.div
          initial={{ x: 80, opacity: 0 }}
          whileInView={{ x: 0, opacity: 1 }}
          transition={{ ...SPRING, delay: 0.08 }}
          viewport={{ once: true, margin: "-60px" }}
          className="relative rounded-3xl overflow-hidden"
          style={{
            border: "1px solid rgba(215,38,56,0.18)",
            background: "rgba(251,228,227,0.012)",
            backdropFilter: "blur(28px)",
            boxShadow: `
              0 0 0 1px rgba(215,38,56,0.06),
              0 0 80px rgba(63,13,18,0.45),
              inset 0 1px 0 rgba(251,228,227,0.04)
            `,
          }}
        >
          {/* Chrome bar — dark surface on blush: use bordeaux-tinted glass */}
          <div
            className="flex items-center gap-3 px-5 py-3.5 border-b"
            style={{ background: "rgba(63,13,18,0.06)", borderColor: "rgba(63,13,18,0.10)" }}
          >
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: "rgba(239,68,68,0.75)" }} />
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: "rgba(245,158,11,0.75)" }} />
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: "rgba(34,197,94,0.75)" }} />
            </div>
            <div className="flex-1 flex items-center justify-center">
              <div
                className="flex items-center gap-2 px-4 py-1 rounded-lg"
                style={{ background: "rgba(255,255,255,0.40)", border: "1px solid rgba(63,13,18,0.08)" }}
              >
                <Lock size={10} strokeWidth={2} style={{ color: "rgba(215,38,56,0.7)" }} />
                <span className="text-[10px] font-mono" style={{ color: "rgba(63,13,18,0.45)" }}>
                  app.vize.in/deal-room/024/review
                </span>
              </div>
            </div>
            <div
              className="flex items-center gap-1.5 px-3 py-1 rounded-full"
              style={{ border: "1px solid rgba(215,38,56,0.30)", background: "rgba(215,38,56,0.10)" }}
            >
              <motion.div
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: "rgba(215,38,56,0.9)" }}
                animate={{ scale: [1, 1.5, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <span className="text-[10px] font-medium" style={{ color: "#D72638", fontFamily: "var(--font-jakarta)" }}>
                Live Preview
              </span>
            </div>
          </div>

          {/* Chat + Command Center */}
          <div className="grid grid-cols-1 lg:grid-cols-5">
            {/* Chat — sweeps from LEFT */}
            <div className="lg:col-span-3" style={{ borderRight: "1px solid rgba(251,228,227,0.05)" }}>
              {/* Chat header */}
              <div
                className="flex items-center justify-between px-5 py-3.5"
                style={{ borderBottom: "1px solid rgba(63,13,18,0.08)", background: "rgba(255,255,255,0.30)" }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold"
                    style={{ background: "linear-gradient(135deg, #D72638 0%, #98111E 100%)", color: "#FBE4E3" }}
                  >
                    S
                  </div>
                  <div>
                    <p className="text-[12px] font-semibold" style={{ color: "#3F0D12", fontFamily: "var(--font-jakarta)" }}>
                      Deal Room #024
                    </p>
                    <p className="text-[10px]" style={{ color: "rgba(63,13,18,0.50)", fontFamily: "var(--font-jakarta)" }}>
                      Sunrise Beverages × @akash.reels
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <motion.div
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: "rgba(215,38,56,0.9)" }}
                    animate={{ scale: [1, 1.4, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  <span className="text-[10px]" style={{ color: "rgba(63,13,18,0.45)", fontFamily: "var(--font-jakarta)" }}>
                    online
                  </span>
                </div>
              </div>

              {/* Messages — each sweeps from LEFT */}
              <div className="p-5 space-y-3 min-h-[200px]">
                {MESSAGES.map((msg, i) => (
                  <Bubble key={msg.id} msg={msg} delay={0.1 + i * 0.08} />
                ))}
              </div>

              {/* Message input bar */}
              <div className="px-5 py-4" style={{ borderTop: "1px solid rgba(63,13,18,0.08)" }}>
                <div
                  className="flex items-center gap-3 rounded-xl px-4 py-2.5"
                  style={{ border: "1px solid rgba(63,13,18,0.12)", background: "rgba(255,255,255,0.45)" }}
                >
                  <span className="text-[12px] flex-1" style={{ color: "rgba(63,13,18,0.35)", fontFamily: "var(--font-jakarta)" }}>
                    Type a message…
                  </span>
                  <div
                    className="w-6 h-6 rounded-lg flex items-center justify-center"
                    style={{ background: "rgba(215,38,56,0.65)" }}
                  >
                    <svg viewBox="0 0 24 24" className="w-3 h-3 fill-[#FBE4E3]">
                      <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Command Center panel — bordeaux glass on blush */}
            <div className="lg:col-span-2 p-5" style={{ background: "rgba(63,13,18,0.04)" }}>
              <p
                className="text-[9px] uppercase tracking-[0.28em] mb-4"
                style={{ color: "rgba(63,13,18,0.40)", fontFamily: "var(--font-jakarta)" }}
              >
                Command Center
              </p>
              <CommandCenter />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
