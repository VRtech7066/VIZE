"use client";

/**
 * BrandStudioShell.tsx — Client Component
 * ─────────────────────────────────────────────────────────────────────
 * Handles all interactive tab state for the Brand Command Centre.
 * AlignmentSection (a Server Component with Prisma) is passed in as
 * `matchesSlot` — a React node — so it never enters the client bundle.
 * ─────────────────────────────────────────────────────────────────────
 */

import { useState, type ReactNode } from "react";
import { motion, AnimatePresence }  from "framer-motion";
import { CreativeBrief }  from "@/components/forms/creative-brief";
import { AiProcessing }   from "@/components/ui/ai-processing";
import { MatchBlueprint } from "@/components/dashboard/match-blueprint";

type Stage = "form" | "loading" | "result";
type Tab   = "studio" | "matches";

// ── Tab bar ───────────────────────────────────────────────────────────────────
function TabBar({
  active,
  onChange,
}: {
  active: Tab;
  onChange: (t: Tab) => void;
}) {
  const tabs: { id: Tab; label: string }[] = [
    { id: "studio",  label: "Brand Studio"    },
    { id: "matches", label: "Creator Matches" },
  ];

  return (
    <div
      className="flex items-center mb-8"
      style={{ borderBottom: "1px solid rgba(251,228,227,0.10)" }}
    >
      {tabs.map(({ id, label }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            style={{
              fontFamily:    "var(--font-jakarta)",
              fontSize:      "10px",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              fontWeight:    isActive ? 600 : 400,
              color:         isActive ? "#FBE4E3" : "rgba(251,228,227,0.30)",
              background:    "none",
              border:        "none",
              borderBottom:  isActive
                ? "1px solid #D72638"
                : "1px solid transparent",
              padding:    "0.75rem 0",
              marginRight:"2.5rem",
              cursor:     "pointer",
              transition: "color 0.2s, border-color 0.2s",
            }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

// ── Shell ─────────────────────────────────────────────────────────────────────
export function BrandStudioShell({ matchesSlot }: { matchesSlot: ReactNode }) {
  const [activeTab, setActiveTab] = useState<Tab>("studio");
  const [stage, setStage]         = useState<Stage>("form");
  const [result, setResult]       = useState<any>(null);

  const handleResult = (data: any) => {
    setResult(data);
    setStage("result");
  };

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto" }}>

      {/* ── Tab navigation ── */}
      <TabBar active={activeTab} onChange={setActiveTab} />

      <AnimatePresence mode="wait">

        {/* ═══════════════════════════════════════════════════════════
            TAB 1 — Brand Studio (existing flow — untouched)
        ═══════════════════════════════════════════════════════════ */}
        {activeTab === "studio" && (
          <motion.div
            key="studio-tab"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >

            {/* ── FORM STAGE ── */}
            {stage === "form" && (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                style={{ backgroundColor: "#FBE4E3", padding: "3rem" }}
              >
                {/* Header */}
                <div className="mb-10">
                  <p
                    className="text-[9px] uppercase tracking-[0.30em] mb-2"
                    style={{ color: "rgba(63,13,18,0.40)" }}
                  >
                    Brand Studio
                  </p>
                  <h1
                    style={{
                      fontFamily:   "var(--font-cormorant)",
                      fontSize:     "clamp(1.8rem, 3vw, 2.4rem)",
                      fontWeight:   400,
                      color:        "#3F0D12",
                      letterSpacing:"-0.01em",
                      lineHeight:   1.2,
                    }}
                  >
                    <em>Build Your Strategy.</em>
                  </h1>
                  <p
                    className="mt-3 text-sm leading-relaxed"
                    style={{ color: "rgba(63,13,18,0.55)" }}
                  >
                    Answer a few questions and our agents will generate a complete
                    brand + campaign strategy.
                  </p>
                  <div
                    className="mt-6"
                    style={{ width: 40, height: 1, backgroundColor: "#D72638" }}
                  />
                </div>

                <CreativeBrief
                  onResult={handleResult}
                  onLoading={(l) => l && setStage("loading")}
                />
              </motion.div>
            )}

            {/* ── LOADING STAGE ── */}
            {stage === "loading" && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{ backgroundColor: "#FBE4E3", padding: "4rem 3rem" }}
              >
                <AiProcessing />
              </motion.div>
            )}

            {/* ── RESULT STAGE ── */}
            {stage === "result" && result && (
              <motion.div
                key="result"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="flex items-center justify-between mb-8">
                  <h1
                    style={{
                      fontFamily:   "var(--font-cormorant)",
                      fontSize:     "1.6rem",
                      fontWeight:   400,
                      color:        "#FBE4E3",
                      letterSpacing:"0.02em",
                    }}
                  >
                    <em>Your Strategy</em>
                  </h1>
                  <button
                    onClick={() => { setStage("form"); setResult(null); }}
                    className="text-[10px] uppercase tracking-[0.22em] transition-opacity hover:opacity-60"
                    style={{
                      color:      "rgba(251,228,227,0.50)",
                      border:     "1px solid rgba(251,228,227,0.15)",
                      background: "transparent",
                      padding:    "8px 16px",
                      cursor:     "pointer",
                    }}
                  >
                    Start Over
                  </button>
                </div>
                <MatchBlueprint result={result?.data} />
              </motion.div>
            )}
          </motion.div>
        )}

        {/* ═══════════════════════════════════════════════════════════
            TAB 2 — Creator Matches (Server Component slot)
            matchesSlot is a pre-rendered React node from the Server
            Component parent — it never runs in the browser bundle.
        ═══════════════════════════════════════════════════════════ */}
        {activeTab === "matches" && (
          <motion.div
            key="matches-tab"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {matchesSlot}
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
