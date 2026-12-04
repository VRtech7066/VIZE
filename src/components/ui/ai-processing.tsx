/**
 * components/ui/ai-processing.tsx
 * Cinematic loading state for LangChain AI agent processing.
 * Features: rotating SVG glowing orb + cycling blurred text reveals.
 */
"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const MESSAGES = [
  "Synthesizing market trends...",
  "Analyzing aesthetic alignment...",
  "Computing strategic fit matrix...",
  "Evaluating financial viability...",
  "Generating campaign blueprint...",
  "Calibrating creator-brand resonance...",
];

export function AiProcessing() {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setMsgIndex((i) => (i + 1) % MESSAGES.length);
    }, 2000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-10">
      {/* ── Glowing rotating orb ── */}
      <div className="relative w-36 h-36">
        {/* Outer blur glow */}
        <div className="absolute inset-0 rounded-full bg-violet-500/20 blur-2xl animate-pulse" />

        {/* Rotating rings */}
        <motion.svg
          viewBox="0 0 144 144"
          className="w-full h-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        >
          <defs>
            <radialGradient id="orbGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#6d28d9" stopOpacity="0" />
            </radialGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* Core orb */}
          <circle cx="72" cy="72" r="28" fill="url(#orbGlow)" />
          {/* Rotating ring 1 */}
          <circle
            cx="72"
            cy="72"
            r="50"
            fill="none"
            stroke="#7c3aed"
            strokeWidth="1.5"
            strokeDasharray="12 8"
            opacity="0.8"
            filter="url(#glow)"
          />
          {/* Rotating ring 2 (counter) */}
          <circle
            cx="72"
            cy="72"
            r="66"
            fill="none"
            stroke="#06b6d4"
            strokeWidth="1"
            strokeDasharray="6 20"
            opacity="0.4"
          />
        </motion.svg>

        {/* Counter-rotating inner ring */}
        <motion.div
          className="absolute inset-6 rounded-full border border-cyan-400/30"
          animate={{ rotate: -360 }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        />
      </div>

      {/* ── Cycling blurred text reveals ── */}
      <div className="h-8 relative overflow-hidden w-80 text-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={msgIndex}
            initial={{ opacity: 0, y: 10, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -10, filter: "blur(8px)" }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="absolute inset-0 text-sm text-white/60 tracking-widest uppercase font-light"
          >
            {MESSAGES[msgIndex]}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* ── Progress bar ── */}
      <motion.div
        className="w-64 h-px bg-white/10 rounded-full overflow-hidden"
      >
        <motion.div
          className="h-full bg-gradient-to-r from-violet-500 via-cyan-400 to-violet-500"
          animate={{ x: ["-100%", "100%"] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>
    </div>
  );
}
