/**
 * app/dashboard/creator/page.tsx — Vize · Creator Inbound Inbox
 * New design system: Charcoal canvas · Glassmorphic cards · Crimson accent discipline.
 * DATA LOGIC IS UNTOUCHED.
 */

import { redirect }      from "next/navigation";
import { prisma }        from "@/lib/prisma";
import { getServerUserGate } from "@/lib/onboarding";
import { ProposalCard }  from "@/components/inbox/ProposalCard";
import Link              from "next/link";


export const dynamic = "force-dynamic";

function extractBrief(generatedJson: unknown, fallback: string): string {
  if (!generatedJson || typeof generatedJson !== "object") return fallback;
  const json = generatedJson as Record<string, unknown>;
  for (const key of ["brief", "campaign_brief", "positioning", "strategy", "objective"]) {
    if (typeof json[key] === "string" && (json[key] as string).trim()) {
      return (json[key] as string).trim();
    }
  }
  const firstValue = Object.values(json)[0];
  if (typeof firstValue === "string" && firstValue.trim()) return firstValue.trim();
  return fallback;
}

// ── Design tokens ─────────────────────────────────────────────────────────────
const mono: React.CSSProperties = {
  fontFamily: "var(--font-jakarta, ui-sans-serif)",
  fontSize: "9px", fontWeight: 700, letterSpacing: "0.24em",
  textTransform: "uppercase" as const,
};
const C = {
  surface:   "rgba(255,255,255,0.04)",
  border:    "rgba(255,255,255,0.08)",
  borderHi:  "rgba(255,255,255,0.14)",
  text:      "#f4f4f5",
  muted:     "#71717a",
  dim:       "rgba(244,244,245,0.35)",
  crimson:   "#D72638",
  crimsonDim:"rgba(215,38,56,0.12)",
} as const;

// ── Empty state ───────────────────────────────────────────────────────────────
function InboxZero() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", minHeight: "40vh", gap: "1.25rem",
      textAlign: "center", padding: "3rem" }}>
      <div aria-hidden style={{ width: 40, height: 40, borderRadius: "50%",
        border: `1px solid ${C.border}`, display: "flex", alignItems: "center",
        justifyContent: "center" }}>
        <div style={{ width: 6, height: 6, borderRadius: "50%",
          backgroundColor: C.muted }} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        <p style={{ fontFamily: "var(--font-cormorant, ui-serif)", fontSize: "1.5rem",
          fontWeight: 400, fontStyle: "italic", color: C.dim, lineHeight: 1.3 }}>
          Inbox Zero.
        </p>
        <p style={{ ...mono, color: C.muted, fontSize: "8px", letterSpacing: "0.20em" }}>
          Your profile is live and searchable
        </p>
      </div>
      <p style={{ fontFamily: "var(--font-jakarta, ui-sans-serif)", fontSize: "13px",
        lineHeight: 1.7, color: C.muted, maxWidth: "22rem" }}>
        Brands matching your niche will send proposals here. Accept to open a private
        Deal Room and begin the collaboration.
      </p>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default async function CreatorInboxPage() {
  const gate = await getServerUserGate();
  if (!gate) redirect("/auth/signin?callbackUrl=/dashboard/creator");
  if (!gate.onboardingCompleted) redirect("/onboarding");
  if (gate.isBrand) redirect("/dashboard/startup");
  const sessionUserId = gate.userId;

  const pendingConnections = await prisma.connection.findMany({
    where: { status: "PENDING", creatorProfile: { userId: sessionUserId } },
    include: {
      brandStrategy: {
        select: {
          id: true, brandName: true, industry: true,
          targetAudience: true, generatedJson: true, createdAt: true,
          user: { select: { name: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const creatorProfile = await prisma.creatorProfile.findUnique({
    where: { userId: sessionUserId },
    select: { niche: true, followerCount: true, engagementRate: true,
      isVerified: true, minimumRate: true, platforms: true, aestheticVibe: true },
  });

  const hasPending = pendingConnections.length > 0;

  return (
    <div style={{ maxWidth: "72rem", margin: "0 auto" }}>

      {/* ── Page header ── */}
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between",
        marginBottom: "2.5rem", gap: "1rem", flexWrap: "wrap" }}>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
          <p style={{ ...mono, color: C.muted, fontSize: "8px" }}>Creator Hub</p>
          <h1 style={{ fontFamily: "var(--font-cormorant, ui-serif)",
            fontSize: "clamp(1.75rem, 4vw, 2.5rem)", fontWeight: 400, fontStyle: "italic",
            color: C.text, lineHeight: 1.15, margin: 0 }}>
            Inbound Proposals
          </h1>
        </div>

        {/* Pending count badge */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.625rem",
          padding: "6px 14px", borderRadius: "8px",
          border: `1px solid ${hasPending ? C.crimson : C.border}`,
          backgroundColor: hasPending ? C.crimsonDim : C.surface }}>
          <div aria-hidden style={{ width: 6, height: 6, borderRadius: "50%", flexShrink: 0,
            backgroundColor: hasPending ? C.crimson : C.muted,
            animation: hasPending ? "crimsonPulse 2s ease-in-out infinite" : "none" }} />
          <span style={{ ...mono, color: hasPending ? C.crimson : C.muted }}>
            {pendingConnections.length} pending
          </span>
        </div>
      </div>

      {/* ── Two-column layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_20rem] gap-8">

        {/* Proposal list */}
        <section>
          {pendingConnections.length === 0 ? (
            <InboxZero />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {pendingConnections.map((conn) => {
                const bs    = conn.brandStrategy;
                const brief = extractBrief(bs.generatedJson, bs.targetAudience);
                return (
                  <ProposalCard
                    key={conn.id}
                    connectionId={conn.id}
                    brandName={bs.brandName}
                    industry={bs.industry}
                    targetAudience={bs.targetAudience}
                    brief={brief}
                    budgetTier={null}
                    receivedAt={conn.createdAt.toISOString()}
                  />
                );
              })}
            </div>
          )}
        </section>

        {/* Creator profile sidebar */}
        <aside style={{ height: "fit-content", position: "sticky", top: "5rem" }}>
          <div style={{ border: `1px solid ${C.border}`, borderRadius: "12px",
            backgroundColor: C.surface, backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)", padding: "1.5rem",
            display: "flex", flexDirection: "column", gap: "1.25rem",
            boxShadow: "0 4px 24px rgba(0,0,0,0.40)" }}>

            {/* Sidebar header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <p style={{ ...mono, color: C.muted, fontSize: "8px" }}>Your Profile</p>
              {creatorProfile?.isVerified && (
                <div style={{ display: "flex", alignItems: "center", gap: "0.375rem",
                  backgroundColor: C.crimsonDim, border: `1px solid ${C.crimson}`,
                  padding: "2px 8px", borderRadius: "4px" }}>
                  <div aria-hidden style={{ width: 5, height: 5, backgroundColor: C.crimson,
                    transform: "rotate(45deg)" }} />
                  <span style={{ ...mono, color: C.crimson, fontSize: "7px" }}>Verified</span>
                </div>
              )}
            </div>

            {creatorProfile && (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {creatorProfile.aestheticVibe && (
                  <StatRow label="Handle" value={creatorProfile.aestheticVibe} />
                )}
                <StatRow label="Niche" value={creatorProfile.niche} />
                <StatRow label="Followers"
                  value={
                    creatorProfile.followerCount >= 1_000_000
                      ? `${(creatorProfile.followerCount / 1_000_000).toFixed(1)}M`
                      : creatorProfile.followerCount >= 1_000
                      ? `${(creatorProfile.followerCount / 1_000).toFixed(1)}K`
                      : String(creatorProfile.followerCount)
                  } />
                <StatRow label="Engagement"
                  value={`${creatorProfile.engagementRate.toFixed(1)}%`}
                  highlight />
                {creatorProfile.minimumRate && (
                  <StatRow label="Minimum Rate" value={creatorProfile.minimumRate} highlight />
                )}
                {creatorProfile.platforms.length > 0 && (
                  <StatRow label="Platforms" value={creatorProfile.platforms.join(" · ")} />
                )}
              </div>
            )}

            {!creatorProfile && (
              <p style={{ fontFamily: "var(--font-jakarta, ui-sans-serif)", fontSize: "12px",
                color: C.muted, lineHeight: 1.65 }}>
                Complete your creator profile to start receiving proposals.
              </p>
            )}

            <div style={{ height: "1px", backgroundColor: C.border }} aria-hidden />

            {/* Edit profile link */}
            <Link href="/settings/profile"
              style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
                padding: "8px 0", borderRadius: "7px", textDecoration: "none",
                border: `1px solid ${C.border}`, backgroundColor: C.surface }}>
              <span style={{ ...mono, fontSize: "8px", color: C.muted }}>Edit Profile →</span>
            </Link>

            {/* Live dot */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%",
                backgroundColor: C.crimson, flexShrink: 0,
                animation: "crimsonPulse 2s ease-in-out infinite" }}
                aria-hidden />
              <span style={{ ...mono, color: C.muted, fontSize: "7px" }}>
                Profile live &amp; searchable
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

// ── StatRow ───────────────────────────────────────────────────────────────────
function StatRow({ label, value, highlight = false }:
  { label: string; value: string; highlight?: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
      <span style={{ fontFamily: "var(--font-jakarta, ui-sans-serif)", fontSize: "7px",
        fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase" as const,
        color: "rgba(113,113,122,0.70)" }}>
        {label}
      </span>
      <span style={{ fontFamily: "var(--font-jakarta, ui-sans-serif)", fontSize: "13px",
        letterSpacing: "0.02em", fontWeight: highlight ? 600 : 400,
        color: highlight ? "#D72638" : "#a1a1aa" }}>
        {value}
      </span>
    </div>
  );
}
