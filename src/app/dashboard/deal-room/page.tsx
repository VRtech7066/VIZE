/**
 * app/dashboard/deal-room/page.tsx — Vize · The Term Sheet
 * ─────────────────────────────────────────────────────────────────────
 * SERVER COMPONENT — renders a formal printed term sheet on a dark desk.
 *
 * URL: /dashboard/deal-room?creator={creatorId}&brand={brandId}
 *
 * Data fetched server-side via Prisma:
 *   BrandProfile    → Party A
 *   CreatorProfile  → Party B
 *   AlignmentBlueprint → alignmentScore for the document seal
 *
 * Design system (strict):
 *   #3F0D12 Deep Bordeaux — desk background, party labels, body text
 *   #FBE4E3 Soft Blush    — document surface, all text on bordeaux
 *   #D72638 Crimson Silk  — eyebrow, diamond accents, confirmation state
 *
 * Rules: No rounded corners. No drop shadows. No glassmorphism.
 *        Pure ink-on-paper typography. Sharp cuts only.
 * ─────────────────────────────────────────────────────────────────────
 */

import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { auth }   from "@/auth";
import { prisma } from "@/lib/prisma";
import { TermSheetActions } from "@/components/deal-room/term-sheet-actions";

const cormorant = Cormorant_Garamond({
  subsets:  ["latin"],
  weight:   ["300", "400", "600"],
  style:    ["normal", "italic"],
  variable: "--font-cormorant",
  display:  "swap",
});
const jakarta = Plus_Jakarta_Sans({
  subsets:  ["latin"],
  weight:   ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
  display:  "swap",
});

// Next.js ISR — revalidate every 5 minutes (blueprint status can change)
export const revalidate = 300;

// ── Data fetch ────────────────────────────────────────────────────────────────
async function fetchTermSheetData(brandId: string, creatorId: string) {
  const [brand, creator, blueprint] = await Promise.all([
    prisma.brandProfile.findUnique({
      where:  { id: brandId },
      select: {
        id:            true,
        brandName:     true,
        aestheticNiche: true,
        objective:     true,
        budgetTier:    true,
        website:       true,
        user:          { select: { name: true, email: true } },
      },
    }),
    prisma.creatorProfile.findUnique({
      where:  { id: creatorId },
      select: {
        id:               true,
        aestheticVibe:    true,
        primaryPlatforms: true,
        minimumRate:      true,
        niche:            true,
        user:             { select: { name: true, email: true, image: true } },
      },
    }),
    // Best-effort — blueprint may not exist yet for manually opened term sheets
    prisma.alignmentBlueprint.findUnique({
      where:  { brandId_creatorId: { brandId, creatorId } },
      select: { alignmentScore: true, status: true, engineVersion: true },
    }),
  ]);

  return { brand, creator, blueprint };
}

// ── Sub-components ────────────────────────────────────────────────────────────

/** Faint centred diamond watermark */
function DocumentWatermark() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 0,
        overflow: "hidden",
      }}
    >
      {/* Large rotated diamond — the Vize sigil */}
      <div
        style={{
          width: 320,
          height: 320,
          border: "1.5px solid rgba(63,13,18,0.05)",
          transform: "rotate(45deg)",
          opacity: 0.5,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 240,
          height: 240,
          border: "1px solid rgba(63,13,18,0.04)",
          transform: "rotate(45deg)",
        }}
      />
      {/* Serif "V" glyph */}
      <span
        style={{
          position: "absolute",
          fontFamily: "var(--font-cormorant)",
          fontSize: "10rem",
          fontWeight: 300,
          color: "rgba(63,13,18,0.04)",
          letterSpacing: "-0.04em",
          userSelect: "none",
          lineHeight: 1,
        }}
      >
        V
      </span>
    </div>
  );
}

/** Party column — one per signatory */
function PartyColumn({
  label,
  name,
  detail1Label,
  detail1Value,
  detail2Label,
  detail2Value,
  email,
}: {
  label:        string;
  name:         string;
  detail1Label: string;
  detail1Value: string;
  detail2Label: string;
  detail2Value: string;
  email?:       string | null;
}) {
  return (
    <div>
      {/* Party label */}
      <p
        style={{
          fontFamily:     "var(--font-jakarta)",
          fontSize:       "9px",
          letterSpacing:  "0.30em",
          textTransform:  "uppercase",
          fontWeight:     600,
          color:          "rgba(63,13,18,0.45)",
          marginBottom:   "0.75rem",
        }}
      >
        {label}
      </p>

      {/* Party name — primary serif */}
      <h2
        style={{
          fontFamily:   "var(--font-cormorant)",
          fontSize:     "clamp(1.3rem, 2.5vw, 1.75rem)",
          fontWeight:   400,
          color:        "#3F0D12",
          lineHeight:   1.15,
          marginBottom: "1.25rem",
        }}
      >
        {name}
      </h2>

      {/* Detail rows */}
      {[
        { label: detail1Label, value: detail1Value },
        { label: detail2Label, value: detail2Value },
        ...(email ? [{ label: "Contact", value: email }] : []),
      ].map(({ label: dl, value: dv }) => (
        <div key={dl} style={{ marginBottom: "0.6rem" }}>
          <span
            style={{
              fontFamily:    "var(--font-jakarta)",
              fontSize:      "8px",
              letterSpacing: "0.20em",
              textTransform: "uppercase",
              color:         "rgba(63,13,18,0.35)",
              display:       "block",
              marginBottom:  "0.15rem",
            }}
          >
            {dl}
          </span>
          <span
            style={{
              fontFamily: "var(--font-jakarta)",
              fontSize:   "12px",
              color:      "rgba(63,13,18,0.70)",
              lineHeight: 1.5,
            }}
          >
            {dv || "—"}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Thin crimson rule with a centred diamond — section divider */
function DocumentRule() {
  return (
    <div
      style={{
        display:       "flex",
        alignItems:    "center",
        gap:           "1rem",
        marginBottom:  "3rem",
        marginTop:     "0.25rem",
      }}
    >
      <div style={{ flex: 1, height: "1px", backgroundColor: "rgba(63,13,18,0.12)" }} />
      <div
        style={{
          width:           6,
          height:          6,
          backgroundColor: "#D72638",
          transform:       "rotate(45deg)",
          flexShrink:      0,
          opacity:         0.6,
        }}
      />
      <div style={{ flex: 1, height: "1px", backgroundColor: "rgba(63,13,18,0.12)" }} />
    </div>
  );
}

/** Score seal — printed in the top-right of the document */
function ScoreSeal({ score, version }: { score: number; version?: string | null }) {
  return (
    <div
      style={{
        display:       "flex",
        flexDirection: "column",
        alignItems:    "flex-end",
        gap:           "0.2rem",
      }}
    >
      <div
        style={{
          border:          "1px solid rgba(63,13,18,0.15)",
          padding:         "0.6rem 1rem",
          display:         "flex",
          flexDirection:   "column",
          alignItems:      "center",
        }}
      >
        <span
          style={{
            fontFamily:    "var(--font-cormorant)",
            fontSize:      "2rem",
            fontWeight:    600,
            color:         score >= 75 ? "#D72638" : "rgba(63,13,18,0.40)",
            lineHeight:    1,
          }}
        >
          {score}
        </span>
        <span
          style={{
            fontFamily:    "var(--font-jakarta)",
            fontSize:      "7px",
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color:         "rgba(63,13,18,0.30)",
          }}
        >
          /100 Score
        </span>
      </div>
      {version && (
        <span
          style={{
            fontFamily:    "var(--font-jakarta)",
            fontSize:      "7px",
            letterSpacing: "0.15em",
            color:         "rgba(63,13,18,0.22)",
            textTransform: "uppercase",
          }}
        >
          Engine {version}
        </span>
      )}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default async function DealRoomTermSheet({
  searchParams,
}: {
  searchParams: Promise<{ creator?: string; brand?: string }>;
}) {
  // 1. Auth guard
  const session = await auth();
  if (!session?.user) {
    return (
      <div
        className={`${cormorant.variable} ${jakarta.variable}`}
        style={{
          minHeight:       "100vh",
          backgroundColor: "#3F0D12",
          display:         "flex",
          alignItems:      "center",
          justifyContent:  "center",
        }}
      >
        <p
          style={{
            fontFamily:    "var(--font-jakarta)",
            fontSize:      "10px",
            letterSpacing: "0.25em",
            textTransform: "uppercase",
            color:         "rgba(251,228,227,0.30)",
          }}
        >
          Authentication required.
        </p>
      </div>
    );
  }

  // 2. Resolve search params
  const params    = await searchParams;
  const creatorId = params.creator;
  const brandId   = params.brand;

  if (!creatorId || !brandId) {
    redirect("/dashboard/deal-room/overview");
  }

  // 3. Fetch party data
  const { brand, creator, blueprint } = await fetchTermSheetData(brandId, creatorId);

  if (!brand || !creator) {
    notFound();
  }

  // ── Derived display values ──────────────────────────────────────────────────
  const brandDisplayName    = brand.brandName   ?? brand.user?.name   ?? "Unnamed Brand";
  const creatorDisplayName  = creator.user?.name ?? "Anonymous Creator";
  const alignmentScore      = blueprint?.alignmentScore ?? null;

  // Today's date — formatted editorially
  const today = new Date().toLocaleDateString("en-GB", {
    day:   "2-digit",
    month: "long",
    year:  "numeric",
  });

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div
      className={`${cormorant.variable} ${jakarta.variable}`}
      style={{
        minHeight:       "100vh",
        backgroundColor: "#0d0d12",
        paddingTop:      "5rem",
        paddingBottom:   "5rem",
        paddingLeft:     "1.5rem",
        paddingRight:    "1.5rem",
      }}
    >
      {/* ── Return navigation ───────────────────────────────────────────────── */}
      <div style={{ maxWidth: "900px", margin: "0 auto", marginBottom: "2.5rem" }}>
        <Link
          href="/dashboard/startup?tab=matches"
          style={{
            fontFamily:     "var(--font-jakarta)",
            fontSize:       "9px",
            letterSpacing:  "0.28em",
            textTransform:  "uppercase",
            fontWeight:     500,
            color:          "rgba(251,228,227,0.40)",
            textDecoration: "none",
            transition:     "color 0.2s",
          }}
          onMouseEnter={(e) =>
            ((e.currentTarget as HTMLAnchorElement).style.color = "#FBE4E3")
          }
          onMouseLeave={(e) =>
            ((e.currentTarget as HTMLAnchorElement).style.color = "rgba(251,228,227,0.40)")
          }
        >
          ← Return to Dashboard
        </Link>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          THE TERM SHEET DOCUMENT
      ══════════════════════════════════════════════════════════════════════ */}
      <main
        style={{
          position:        "relative",
          backgroundColor: "#FBE4E3",
          maxWidth:        "900px",
          width:           "100%",
          margin:          "0 auto",
          padding:         "clamp(3rem, 7vw, 6rem) clamp(2rem, 7vw, 6rem)",
        }}
      >
        {/* Watermark — behind all content */}
        <DocumentWatermark />

        {/* All document content sits above the watermark */}
        <div style={{ position: "relative", zIndex: 1 }}>

          {/* ── Document header ─────────────────────────────────────────────── */}
          <div
            style={{
              display:        "flex",
              justifyContent: "space-between",
              alignItems:     "flex-start",
              marginBottom:   "3rem",
            }}
          >
            {/* Left — eyebrow + title */}
            <div style={{ flex: 1, paddingRight: "2rem" }}>
              <p
                style={{
                  fontFamily:    "var(--font-jakarta)",
                  fontSize:      "9px",
                  letterSpacing: "0.32em",
                  textTransform: "uppercase",
                  fontWeight:    700,
                  color:         "#D72638",
                  marginBottom:  "1.25rem",
                }}
              >
                Alignment Contract // V.1
              </p>
              <h1
                style={{
                  fontFamily:   "var(--font-cormorant)",
                  fontSize:     "clamp(2.2rem, 5vw, 3.5rem)",
                  fontWeight:   300,
                  fontStyle:    "italic",
                  color:        "#3F0D12",
                  lineHeight:   1.1,
                  letterSpacing: "-0.01em",
                }}
              >
                Statement of Alignment.
              </h1>
            </div>

            {/* Right — score seal */}
            {alignmentScore !== null && (
              <ScoreSeal
                score={alignmentScore}
                version={blueprint?.engineVersion}
              />
            )}
          </div>

          {/* Crimson top-rule */}
          <div
            style={{
              height:          "2px",
              backgroundColor: "#D72638",
              marginBottom:    "3rem",
              opacity:         0.6,
            }}
          />

          {/* ── Document metadata row ────────────────────────────────────────── */}
          <div
            style={{
              display:         "flex",
              justifyContent:  "space-between",
              marginBottom:    "3.5rem",
              flexWrap:        "wrap",
              gap:             "1rem",
            }}
          >
            {[
              { label: "Instrument",   value: "Statement of Alignment — Non-Binding LOI" },
              { label: "Date Issued",  value: today                                       },
              { label: "Status",       value: blueprint?.status ?? "Draft"                },
            ].map(({ label, value }) => (
              <div key={label}>
                <span
                  style={{
                    fontFamily:    "var(--font-jakarta)",
                    fontSize:      "8px",
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                    color:         "rgba(63,13,18,0.32)",
                    display:       "block",
                    marginBottom:  "0.2rem",
                  }}
                >
                  {label}
                </span>
                <span
                  style={{
                    fontFamily:    "var(--font-jakarta)",
                    fontSize:      "11px",
                    color:         "rgba(63,13,18,0.65)",
                    fontWeight:    500,
                  }}
                >
                  {String(value)}
                </span>
              </div>
            ))}
          </div>

          <DocumentRule />

          {/* ── Parties (2-column ledger) ─────────────────────────────────────── */}
          <div
            style={{
              display:             "grid",
              gridTemplateColumns: "1fr 1fr",
              gap:                 "3rem",
              marginBottom:        "3.5rem",
            }}
          >
            {/* Party A — Brand */}
            <PartyColumn
              label       = "Party A: The Brand"
              name        = {brandDisplayName}
              detail1Label= "Aesthetic Niche"
              detail1Value= {brand.aestheticNiche}
              detail2Label= "Campaign Objective"
              detail2Value= {brand.objective}
              email       = {brand.user?.email}
            />

            {/* Vertical divider */}
            <div style={{ position: "relative" }}>
              <div
                style={{
                  position:        "absolute",
                  left:            "-1.5rem",
                  top:             0,
                  bottom:          0,
                  width:           "1px",
                  backgroundColor: "rgba(63,13,18,0.08)",
                }}
              />
              <PartyColumn
                label       = "Party B: The Creator"
                name        = {creatorDisplayName}
                detail1Label= "Aesthetic Vibe"
                detail1Value= {creator.aestheticVibe ?? creator.niche ?? "—"}
                detail2Label= "Minimum Rate"
                detail2Value= {creator.minimumRate ?? "Open to Discussion"}
                email       = {creator.user?.email}
              />
            </div>
          </div>

          <DocumentRule />

          {/* ── Terms body ────────────────────────────────────────────────────── */}
          <div style={{ marginBottom: "3.5rem" }}>
            <p
              style={{
                fontFamily:    "var(--font-jakarta)",
                fontSize:      "8px",
                letterSpacing: "0.28em",
                textTransform: "uppercase",
                color:         "rgba(63,13,18,0.30)",
                marginBottom:  "1.25rem",
              }}
            >
              Terms & Intent
            </p>

            <p
              style={{
                fontFamily:   "var(--font-cormorant)",
                fontSize:     "clamp(1rem, 1.8vw, 1.2rem)",
                fontWeight:   400,
                color:        "rgba(63,13,18,0.85)",
                lineHeight:   1.9,
                textAlign:    "justify",
                marginBottom: "1.5rem",
              }}
            >
              Both parties agree to explore a creative partnership based on a
              calculated algorithmic alignment score of{" "}
              <strong style={{ fontWeight: 600 }}>
                {alignmentScore !== null ? `${alignmentScore}/100` : "—"}
              </strong>{" "}
              as determined by the Vize Intelligence Engine. This Statement of
              Alignment signifies mutual intent to negotiate in good faith, opens
              direct channels for asset transfer and final contracting, and
              authorises the initialization of a secure Deal Room.
            </p>

            <p
              style={{
                fontFamily:   "var(--font-cormorant)",
                fontSize:     "clamp(0.9rem, 1.5vw, 1.05rem)",
                fontWeight:   300,
                fontStyle:    "italic",
                color:        "rgba(63,13,18,0.45)",
                lineHeight:   1.8,
                textAlign:    "justify",
              }}
            >
              This instrument is non-binding in nature and does not constitute
              a legally enforceable agreement. Final terms, deliverables, and
              financial obligations shall be formalized in a separate Master
              Creator Agreement.
            </p>
          </div>

          {/* ── Platform chips — from the creator's dossier ─────────────────── */}
          {creator.primaryPlatforms?.length > 0 && (
            <div style={{ marginBottom: "3rem" }}>
              <p
                style={{
                  fontFamily:    "var(--font-jakarta)",
                  fontSize:      "8px",
                  letterSpacing: "0.25em",
                  textTransform: "uppercase",
                  color:         "rgba(63,13,18,0.30)",
                  marginBottom:  "0.75rem",
                }}
              >
                Designated Platforms
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                {creator.primaryPlatforms.map((p) => (
                  <span
                    key={p}
                    style={{
                      fontFamily:    "var(--font-jakarta)",
                      fontSize:      "9px",
                      letterSpacing: "0.16em",
                      textTransform: "uppercase",
                      color:         "rgba(63,13,18,0.55)",
                      border:        "1px solid rgba(63,13,18,0.15)",
                      padding:       "4px 10px",
                    }}
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* ── Budget band ────────────────────────────────────────────────────── */}
          <div
            style={{
              display:         "flex",
              gap:             "3rem",
              marginBottom:    "3.5rem",
              paddingTop:      "1.5rem",
              borderTop:       "1px solid rgba(63,13,18,0.08)",
              flexWrap:        "wrap",
            }}
          >
            {[
              { label: "Brand Budget Tier",    value: brand.budgetTier },
              { label: "Creator Minimum Rate", value: creator.minimumRate ?? "Open" },
              { label: "Website",              value: brand.website ?? "—"          },
            ].map(({ label, value }) => (
              <div key={label}>
                <span
                  style={{
                    fontFamily:    "var(--font-jakarta)",
                    fontSize:      "8px",
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                    color:         "rgba(63,13,18,0.30)",
                    display:       "block",
                    marginBottom:  "0.25rem",
                  }}
                >
                  {label}
                </span>
                <span
                  style={{
                    fontFamily:    "var(--font-jakarta)",
                    fontSize:      "13px",
                    fontWeight:    500,
                    color:         "#3F0D12",
                  }}
                >
                  {value}
                </span>
              </div>
            ))}
          </div>

          {/* ── Signature / Action Row — CLIENT COMPONENT ─────────────────────── */}
          <TermSheetActions
            brandId        = {brandId}
            creatorId      = {creatorId}
            alignmentScore = {alignmentScore}
          />

          {/* ── Document footer ────────────────────────────────────────────────── */}
          <div
            style={{
              marginTop:     "3rem",
              paddingTop:    "1.5rem",
              borderTop:     "1px solid rgba(63,13,18,0.08)",
              display:       "flex",
              justifyContent:"space-between",
              alignItems:    "center",
              flexWrap:      "wrap",
              gap:           "0.5rem",
            }}
          >
            <span
              style={{
                fontFamily:    "var(--font-jakarta)",
                fontSize:      "8px",
                letterSpacing: "0.20em",
                textTransform: "uppercase",
                color:         "rgba(63,13,18,0.20)",
              }}
            >
              Vize Intelligence Platform · Proprietary & Confidential
            </span>
            <span
              style={{
                fontFamily:    "var(--font-cormorant)",
                fontSize:      "1.1rem",
                fontStyle:     "italic",
                color:         "rgba(63,13,18,0.18)",
                letterSpacing: "0.06em",
              }}
            >
              Vize
            </span>
          </div>

        </div>{/* /z-index wrapper */}
      </main>
    </div>
  );
}
