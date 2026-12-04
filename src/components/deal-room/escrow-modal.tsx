"use client";
/**
 * components/deal-room/escrow-modal.tsx
 * ─────────────────────────────────────────────────────────────────────
 * Vize Razorpay Escrow Checkout Modal
 *
 * Features:
 *   ✦ Spring-physics AnimatePresence modal
 *   ✦ 3D pulsing lock shield header
 *   ✦ Live INR fee breakdown (Project Value / Platform Fee / Creator Escrow)
 *   ✦ Razorpay Checkout.js integration (loads script dynamically)
 *   ✦ Signature verification via Next.js API proxy
 *   ✦ Holographic canvas-confetti success celebration
 *   ✦ WebSocket system message on success
 * ─────────────────────────────────────────────────────────────────────
 */

import { AnimatePresence, motion, useAnimationFrame, useMotionValue, useTransform } from "framer-motion";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useEscrowModal } from "@/store/escrow-modal-store";

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------
const PLATFORM_FEE_PCT = 0.10;
const GST_ON_FEE_PCT = 0.18;

function paiseToRupee(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
  }).format(paise / 100);
}

function computeBreakdown(totalInr: number) {
  const totalPaise = Math.round(totalInr * 100);
  const platformFeePaise = Math.round(totalPaise * PLATFORM_FEE_PCT);
  const gstOnFeePaise = Math.round(platformFeePaise * GST_ON_FEE_PCT);
  const creatorPayoutPaise = totalPaise - platformFeePaise;
  return { totalPaise, platformFeePaise, gstOnFeePaise, creatorPayoutPaise };
}

// ---------------------------------------------------------------------------
// Sub-component: Pulsing 3D Lock Shield
// ---------------------------------------------------------------------------
function LockShield() {
  const t = useMotionValue(0);
  useAnimationFrame((time) => t.set(time / 1000));
  const glow = useTransform(t, (v) => `0 0 ${20 + 10 * Math.sin(v * 1.5)}px rgba(124,58,237,0.6)`);
  const scale = useTransform(t, (v) => 1 + 0.04 * Math.sin(v * 2));

  return (
    <motion.div
      className="relative w-16 h-16 flex items-center justify-center"
      style={{ scale }}
    >
      {/* Outer glow ring */}
      <motion.div
        className="absolute inset-0 rounded-2xl bg-violet-500/20 blur-xl"
        style={{ boxShadow: glow }}
      />
      {/* Shield body */}
      <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-600/80 to-indigo-700/80 border border-violet-400/40 backdrop-blur-xl flex items-center justify-center shadow-[0_8px_32px_rgba(124,58,237,0.4)]">
        {/* Inner specular */}
        <div className="absolute top-1.5 left-2 w-4 h-2 rounded-full bg-white/20 blur-sm" />
        <svg viewBox="0 0 24 24" className="w-7 h-7 fill-white drop-shadow-lg">
          <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-1 10.59L8.41 9 7 10.41l4 4 8-8-1.41-1.42L11 11.59z"/>
        </svg>
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Sub-component: Fee Row
// ---------------------------------------------------------------------------
function FeeRow({
  label, amount, sub, highlight, delay,
}: {
  label: string; amount: string; sub?: string; highlight?: boolean; delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.35, ease: "easeOut" }}
      className={`flex items-center justify-between py-3 ${highlight ? "border-t border-white/10 mt-1 pt-4" : ""}`}
    >
      <div>
        <p className={`text-sm ${highlight ? "text-white font-semibold" : "text-white/60"}`}>{label}</p>
        {sub && <p className="text-[10px] text-white/30 mt-0.5">{sub}</p>}
      </div>
      <span className={`font-mono text-sm tabular-nums ${highlight ? "text-white font-bold" : "text-white/70"}`}>
        {amount}
      </span>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Success State
// ---------------------------------------------------------------------------
async function fireConfetti() {
  const confetti = (await import("canvas-confetti")).default;
  const colors = ["#8b5cf6", "#6366f1", "#10b981", "#f59e0b", "#ffffff"];

  // Center burst
  confetti({ particleCount: 80, spread: 70, origin: { y: 0.5 }, colors });
  // Left & right cannon
  setTimeout(() =>
    confetti({ particleCount: 40, angle: 60, spread: 55, origin: { x: 0 }, colors }), 180);
  setTimeout(() =>
    confetti({ particleCount: 40, angle: 120, spread: 55, origin: { x: 1 }, colors }), 360);
}

// ---------------------------------------------------------------------------
// Main Modal
// ---------------------------------------------------------------------------
interface EscrowModalProps {
  /** Called on payment success — use to send WS system message */
  onSuccess?: (paymentId: string) => void;
}

export function EscrowModal({ onSuccess: _onSuccess }: EscrowModalProps) {
  const { isOpen, config, close } = useEscrowModal();
  const router = useRouter();

  const breakdown = config ? computeBreakdown(config.totalAmountInr) : null;

  // Close modal cleanly if route changes
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, close]);

  const handleGoToUnderDevelopment = () => {
    close();
    router.push("/under-development?feature=Escrow%20%26%20Payments");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* ── Dim backdrop ── */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md"
          />

          {/* ── Modal panel ── */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.88, y: 24, filter: "blur(12px)" }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.92, y: 12, filter: "blur(8px)" }}
            transition={{ type: "spring", stiffness: 280, damping: 26 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0d0d12]/95 backdrop-blur-3xl shadow-[0_32px_80px_rgba(0,0,0,0.6)] overflow-hidden">

              {/* ── Header ── */}
              <div className="relative flex flex-col items-center gap-3 px-6 pt-8 pb-6">
                {/* Ambient glow */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-24 bg-[#D72638]/15 blur-3xl rounded-full" />
                <LockShield />
                <div className="text-center">
                  <h2 className="text-xl font-bold text-white tracking-tight">Escrow &amp; Payments</h2>
                  <p className="text-xs text-white/40 mt-1">
                    Preview breakdown · Razorpay checkout is currently parked for MVP
                  </p>
                </div>
                {/* Close button */}
                <button
                  onClick={close}
                  className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/5 border border-white/10 text-white/40 hover:text-white hover:bg-white/10 transition-all flex items-center justify-center text-lg"
                >
                  ×
                </button>
              </div>

              <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {/* ── Fee Breakdown ── */}
                <div className="px-6 pb-2">
                  <div className="rounded-2xl bg-white/[0.04] border border-white/8 px-4 divide-y divide-white/[0.06]">
                    <FeeRow
                      label="Project Value"
                      amount={breakdown ? paiseToRupee(breakdown.totalPaise) : "—"}
                      sub="Total campaign budget"
                      delay={0.1}
                    />
                    <FeeRow
                      label="Vize Platform Fee"
                      amount={breakdown ? paiseToRupee(breakdown.platformFeePaise) : "—"}
                      sub={`10% + 18% GST on fee · Includes ₹${breakdown ? (breakdown.gstOnFeePaise / 100).toFixed(0) : "—"} GST`}
                      delay={0.2}
                    />
                    <FeeRow
                      label="Creator Escrow Hold"
                      amount={breakdown ? paiseToRupee(breakdown.creatorPayoutPaise) : "—"}
                      sub="Released to creator on your approval"
                      highlight
                      delay={0.3}
                    />
                  </div>
                </div>

                {/* ── CTA Button ── */}
                <div className="px-6 pb-6 pt-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleGoToUnderDevelopment}
                    className="w-full py-3.5 rounded-2xl bg-[#D72638] hover:bg-[#98111E] text-white text-sm font-semibold transition-all duration-300"
                  >
                    View Escrow Status →
                  </motion.button>

                  <p className="text-center text-[10px] text-white/30 mt-2.5">
                    Live payment processing is parked for the hackathon demo
                  </p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
