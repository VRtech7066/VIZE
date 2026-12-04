"use client";
/**
 * app/creators/page.tsx — Vize · Creator Marketplace
 * Searchable, filterable grid of creator profiles.
 * New design system: charcoal canvas, glassmorphic cards, crimson CTAs.
 */

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { MOCK_CREATORS, type MockCreator } from "@/lib/mock-data";
import { LandingNav } from "@/components/landing/nav";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["300","400","600"], style: ["normal","italic"], variable: "--font-cormorant", display: "swap" });
const jakarta   = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["300","400","500","600"], variable: "--font-jakarta", display: "swap" });

const NICHES = [
  "All",
  "Tech & Productivity",
  "Lifestyle & Wellness",
  "Streetwear & Visuals",
  "Food & Culinary",
];

const mono: React.CSSProperties = { fontFamily: "var(--font-jakarta)", fontSize: "9px", fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase" as const };
const C = {
  canvas: "#0d0d12", surface: "rgba(255,255,255,0.04)", surfaceHi: "rgba(255,255,255,0.07)",
  border: "rgba(255,255,255,0.08)", borderHi: "rgba(255,255,255,0.14)",
  text: "#f4f4f5", muted: "#71717a", sub: "#a1a1aa",
  crimson: "#D72638", crimsonDim: "rgba(215,38,56,0.12)",
} as const;

function CreatorCard({ creator, index }: { creator: MockCreator; index: number }) {
  const [hovered, setHovered] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.07, ease: "easeOut" }}
    >
      <Link href={`/creators/${creator.username}`} style={{ textDecoration: "none" }}>
        <div
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          style={{
            backgroundColor:      hovered ? C.surfaceHi : C.surface,
            border:               `1px solid ${hovered ? C.borderHi : C.border}`,
            borderRadius:         "14px",
            padding:              "1.5rem",
            backdropFilter:       "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            boxShadow:            hovered ? "0 8px 32px rgba(0,0,0,0.45)" : "0 2px 12px rgba(0,0,0,0.25)",
            transform:            hovered ? "translateY(-3px)" : "translateY(0)",
            transition:           "all 220ms ease",
            cursor:               "pointer",
            display:              "flex",
            flexDirection:        "column",
            gap:                  "1.1rem",
          }}
        >
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.875rem" }}>
            {/* Avatar */}
            <div style={{
              width: 48, height: 48, borderRadius: "50%", flexShrink: 0,
              background: `linear-gradient(${creator.accentColor})`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "var(--font-jakarta)", fontSize: "14px", fontWeight: 700, color: "#fff",
              boxShadow: "0 2px 12px rgba(0,0,0,0.30)",
            }}>
              {creator.initials}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <span style={{ fontFamily: "var(--font-cormorant)", fontSize: "1.1rem", fontWeight: 400, fontStyle: "italic", color: C.text, lineHeight: 1.2 }}>{creator.name}</span>
                <span style={{ ...mono, fontSize: "7px", color: C.crimson, padding: "1px 6px", border: "1px solid rgba(215,38,56,0.35)", borderRadius: "4px", backgroundColor: C.crimsonDim }}>
                  Demo
                </span>
              </div>
              <p style={{ ...mono, color: C.muted, fontSize: "8px", marginTop: "2px" }}>{creator.niche}</p>
            </div>
          </div>

          {/* Stats row */}
          <div style={{ display: "flex", gap: "1rem" }}>
            {[{ label: "Followers", value: creator.followers }, { label: "Engagement", value: creator.engagement }].map(({ label, value }) => (
              <div key={label} style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                <span style={{ ...mono, color: C.muted, fontSize: "7px" }}>{label}</span>
                <span style={{ fontFamily: "var(--font-jakarta)", fontSize: "13px", fontWeight: 600, color: C.text }}>{value}</span>
              </div>
            ))}
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <span style={{ ...mono, color: C.muted, fontSize: "7px" }}>Min. Rate</span>
              <span style={{ fontFamily: "var(--font-jakarta)", fontSize: "13px", fontWeight: 600, color: C.crimson }}>{creator.minimumRate}</span>
            </div>
          </div>

          {/* Aesthetic tags */}
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
            {creator.aestheticTags.map(tag => (
              <span key={tag} style={{ ...mono, fontSize: "7px", color: C.sub, padding: "2px 8px", border: `1px solid ${C.border}`, borderRadius: "4px", backgroundColor: C.surface }}>
                {tag}
              </span>
            ))}
          </div>

          {/* Platforms + CTA */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "0.625rem", borderTop: `1px solid ${C.border}` }}>
            <div style={{ display: "flex", gap: "0.375rem", flexWrap: "wrap" }}>
              {creator.platforms.slice(0, 3).map(p => (
                <span key={p} style={{ ...mono, fontSize: "7px", color: C.muted }}>{p}{creator.platforms.indexOf(p) < creator.platforms.slice(0, 3).length - 1 ? " ·" : ""}</span>
              ))}
            </div>
            <span style={{ ...mono, fontSize: "8px", color: hovered ? C.crimson : C.muted, transition: "color 180ms" }}>View Profile →</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function CreatorsMarketplace() {
  const [search,     setSearch]     = useState("");
  const [activeNiche, setNiche]     = useState("All");

  const filtered = useMemo(() =>
    MOCK_CREATORS.filter(c => {
      const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.niche.toLowerCase().includes(search.toLowerCase());
      const matchNiche  = activeNiche === "All" || c.niche === activeNiche;
      return matchSearch && matchNiche;
    }),
  [search, activeNiche]);

  return (
    <div className={`${cormorant.variable} ${jakarta.variable}`}
         style={{ minHeight: "100vh", backgroundColor: C.canvas, fontFamily: "var(--font-jakarta)" }}>

      {/* Atmospheric glows */}
      <div aria-hidden style={{ position: "fixed", top: 0, right: 0, width: "500px", height: "500px", pointerEvents: "none", zIndex: 0,
        background: "radial-gradient(ellipse at 85% 5%, rgba(215,38,56,0.08) 0%, transparent 60%)" }} />
      <div aria-hidden style={{ position: "fixed", bottom: 0, left: 0, width: "400px", height: "400px", pointerEvents: "none", zIndex: 0,
        background: "radial-gradient(ellipse at 10% 95%, rgba(99,102,241,0.05) 0%, transparent 60%)" }} />

      <LandingNav />

      <main style={{ position: "relative", zIndex: 1, maxWidth: "1200px", margin: "0 auto", padding: "8rem 1.5rem 4rem" }}>

        {/* Page header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
                    style={{ marginBottom: "3rem" }}>
          <p style={{ ...mono, color: C.muted, fontSize: "8px", marginBottom: "0.6rem" }}>Vize · Demo Creator Roster</p>
          <h1 style={{ fontFamily: "var(--font-cormorant)", fontSize: "clamp(2rem, 5vw, 3.2rem)", fontWeight: 300, fontStyle: "italic", color: C.text, lineHeight: 1.1, marginBottom: "1rem" }}>
            Demo Creator Roster.
          </h1>
          <p style={{ fontFamily: "var(--font-jakarta)", fontSize: "14px", color: C.muted, lineHeight: 1.7, maxWidth: "520px" }}>
            Demo Creator Roster — Sample profiles to preview the Vize workflow. Filter by niche, engagement, and INR rates.
          </p>
        </motion.div>

        {/* Search + filters */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.1 }}
                    style={{ marginBottom: "2.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
          {/* Search input */}
          <div style={{ position: "relative", maxWidth: "480px" }}>
            <input
              type="text" placeholder="Search by name or niche…"
              value={search} onChange={e => setSearch(e.target.value)}
              style={{ width: "100%", padding: "11px 16px", backgroundColor: C.surface, border: `1px solid ${C.border}`,
                borderRadius: "9px", color: C.text, fontFamily: "var(--font-jakarta)", fontSize: "13px",
                outline: "none", boxSizing: "border-box",
                backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}
              onFocus={e => { (e.target as HTMLInputElement).style.borderColor = C.borderHi; }}
              onBlur={e => { (e.target as HTMLInputElement).style.borderColor = C.border; }}
            />
          </div>
          {/* Niche filters */}
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {NICHES.map(n => {
              const active = n === activeNiche;
              return (
                <button key={n} onClick={() => setNiche(n)}
                        style={{ ...mono, fontSize: "8px", padding: "5px 12px", borderRadius: "6px", border: `1px solid ${active ? C.crimson : C.border}`,
                          backgroundColor: active ? C.crimsonDim : C.surface, color: active ? C.crimson : C.muted,
                          cursor: "pointer", transition: "all 160ms ease" }}>
                  {n}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Results count */}
        <p style={{ ...mono, color: C.muted, fontSize: "8px", marginBottom: "1.5rem" }}>
          {filtered.length} Creator{filtered.length !== 1 ? "s" : ""} Found
        </p>

        {/* Creator grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1rem" }}>
          {filtered.map((creator, i) => <CreatorCard key={creator.username} creator={creator} index={i} />)}
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "4rem", color: C.muted }}>
            <p style={{ fontFamily: "var(--font-cormorant)", fontSize: "1.5rem", fontStyle: "italic" }}>No creators found.</p>
            <p style={{ ...mono, fontSize: "8px", marginTop: "0.5rem" }}>Try adjusting your search or filter</p>
          </div>
        )}
      </main>
    </div>
  );
}
