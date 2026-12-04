"use client";
/**
 * components/landing/preloader.tsx
 * ─────────────────────────────────────────────────────────────────
 * Full-screen cinematic preloader.
 *
 * Flow:
 *   1. Mounts as fixed overlay over the entire site
 *   2. VizeLogo SVG draws itself (pathLength 0 → 1) over 1.2s
 *   3. "VIZE" wordmark fades in beneath the mark
 *   4. Brief pause (0.4s) — then the entire overlay slides RIGHT
 *      off-screen (x: 0 → "100vw") with a smooth cubic ease
 *   5. AnimatePresence removes it from the DOM on exit
 *
 * Usage: render at top of page.tsx, controlled by `show` prop.
 * Parent should hide it after the exit animation completes.
 * ─────────────────────────────────────────────────────────────────
 */

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { VizeLogo } from "@/components/ui/vize-logo";
import { Cormorant_Garamond } from "next/font/google";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

interface PreloaderProps {
  onComplete?: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Logo draws for 1.2s, wordmark fades at 1.0s, pause 0.4s → total ~2.0s then exit
    const timer = setTimeout(() => {
      setVisible(false);
      // Fire callback after exit slide (0.7s)
      setTimeout(() => onComplete?.(), 700);
    }, 2200);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          // Exit: slide horizontally off to the RIGHT
          exit={{
            x: "100vw",
            transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] },
          }}
          className={`${cormorant.variable} fixed inset-0 z-[9999] flex flex-col items-center justify-center`}
          style={{
            background:
              "linear-gradient(145deg, #3F0D12 0%, #1a0508 50%, #3F0D12 100%)",
          }}
          aria-label="Loading Vize"
          role="status"
        >
          {/* Grain texture */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
              backgroundSize: "200px 200px",
            }}
          />

          {/* Ambient glow behind logo */}
          <div
            className="absolute pointer-events-none"
            style={{
              width: "400px",
              height: "400px",
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(215,38,56,0.18) 0%, transparent 70%)",
              filter: "blur(60px)",
            }}
          />

          {/* Logo mark — draws itself */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 mb-6"
          >
            <VizeLogo size={88} variant="blush" animate={true} showWordmark={false} />
          </motion.div>

          {/* VIZE wordmark */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.0, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 text-center"
          >
            <p
              className="text-[#FBE4E3] tracking-[0.45em] text-xl font-light uppercase"
              style={{ fontFamily: "var(--font-cormorant)" }}
            >
              VIZE
            </p>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 1.25, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mt-1.5 h-px origin-left"
              style={{
                width: "48px",
                background:
                  "linear-gradient(to right, transparent, #D72638, transparent)",
              }}
            />
          </motion.div>

          {/* Loading bar at bottom */}
          <motion.div
            className="absolute bottom-0 left-0 h-0.5"
            style={{ background: "linear-gradient(to right, #98111E, #D72638)" }}
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 2.0, ease: "linear" }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
