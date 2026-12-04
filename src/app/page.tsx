"use client";
/**
 * app/page.tsx — Vize Landing Page (Tactile Maximalism · Contrast Overhaul)
 * ─────────────────────────────────────────────────────────────────────────────
 * STRICT ALTERNATING COLOR-BLOCK RHYTHM:
 *
 *   BLOCK 1 — Hero:            #3F0D12 Deep Bordeaux  ┐
 *   BLOCK 2 — Manifesto:       #3F0D12 Deep Bordeaux  ┘ seamless void
 *   BLOCK 3 — Stationery Grid: #FBE4E3 Soft Blush ← HARD BREAK (inverted)
 *   BLOCK 4 — Dichotomy Split: #3F0D12 (left) / #FBE4E3 (right) ← contrast line
 *   BLOCK 5 — Footer:          #3F0D12 Deep Bordeaux  ← heavy anchor
 *
 * PURGED:
 *   ✕ FluidCurtain — redundant dark cards duplicating Dichotomy routing
 *   ✕ Tool marquee — cheapened the luxury editorial vibe (removed in footer)
 *
 * Technical:
 *   overflowX: "clip" (NOT hidden) — prevents horizontal scrollbars from
 *   Framer Motion off-screen sweeps WITHOUT breaking whileInView /
 *   IntersectionObserver (overflow-x-hidden creates a new BFC that
 *   breaks scroll-based triggers).
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useState } from "react";
import { Preloader }      from "@/components/landing/preloader";
import { LandingNav }     from "@/components/landing/nav";
import { Hero }           from "@/components/landing/hero";
import { Manifesto }      from "@/components/landing/manifesto";
import { StationeryGrid } from "@/components/landing/stationery-grid";
import { DichotomySplit } from "@/components/landing/dichotomy-split";
import { Footer }         from "@/components/landing/footer";

export default function LandingPage() {
  const [preloaderDone, setPreloaderDone] = useState(false);

  return (
    /*
     * Root wrapper: no background — each block owns its own bg.
     * overflowX: "clip" is critical — see note above.
     */
    <div
      className="min-h-screen"
      style={{ overflowX: "clip" }}
    >
      {/* ── Cinematic Preloader ────────────────────────────────────── */}
      <Preloader onComplete={() => setPreloaderDone(true)} />

      {/* ── Floating nav — OUTSIDE main so it's NEVER subject to      ──
           the preloader's pointerEvents:none gate on <main>.           
           Fixed position means layout is identical either way.        */}
      <LandingNav />

      {/* ── Site content ──────────────────────────────────────────── */}
      <main
        style={{
          pointerEvents: preloaderDone ? "auto" : "none",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* (Nav moved above — see comment) */}

        {/* ╔══════════════════════════════════════════════════╗
            ║  BLOCK 1 + 2 — BORDEAUX VOID                     ║
            ║  Hero → Manifesto: one seamless dark mass         ║
            ╚══════════════════════════════════════════════════╝ */}
        <section id="hero" style={{ position: "relative" }}>
          <Hero />
        </section>

        <section id="manifesto" style={{ position: "relative" }}>
          <Manifesto />
        </section>

        {/* ╔══════════════════════════════════════════════════╗
            ║  BLOCK 3 — HARD BREAK (#FBE4E3 Soft Blush)       ║
            ║  Stark contrast between #3F0D12 and #FBE4E3       ║
            ║  acts as the natural visual separator — no line  ║
            ╚══════════════════════════════════════════════════╝ */}
        <section id="capabilities" style={{ position: "relative", paddingTop: 0, marginTop: 0 }}>
          <StationeryGrid />
        </section>

        {/* ╔══════════════════════════════════════════════════╗
            ║  BLOCK 4 — THE CONTRAST LINE                      ║
            ║  Left: #3F0D12 Bordeaux  |  Right: #FBE4E3 Blush ║
            ║  The Blush Grid creates the perfect hard left-    ║
            ║  edge break into the Bordeaux hemisphere.         ║
            ╚══════════════════════════════════════════════════╝ */}
        <section id="audience" style={{ position: "relative" }}>
          <DichotomySplit />
        </section>

        {/* ╔══════════════════════════════════════════════════╗
            ║  BLOCK 5 — HEAVY ANCHOR (#3F0D12)                ║
            ║  Footer: stat cards + "waiting." CTA + nav grid  ║
            ╚══════════════════════════════════════════════════╝ */}
        <Footer />
      </main>
    </div>
  );
}
