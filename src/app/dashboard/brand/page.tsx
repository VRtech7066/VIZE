/**
 * app/dashboard/brand/page.tsx — Vize · Brand Campaign Pipeline
 * ─────────────────────────────────────────────────────────────────────────────
 * Server Component — zero client-side fetching.
 *
 * DATA CONTRACT:
 *   Fetches all non-REJECTED Connections where:
 *     brandStrategy.userId === session.user.id
 *   Groups by ConnectionStatus into four pipeline columns:
 *     PENDING            → "Awaiting Response"
 *     ACCEPTED + REVISION_REQUESTED → "In Production"
 *     DRAFT_REVIEW       → "Ready for Review"   (action required)
 *     COMPLETED          → "Final Assets"
 *
 * IDENTITY POLICY:
 *   For PENDING deals the creator has not accepted yet, we show the
 *   synthetic "Creator #XXXX" identifier (disintermediation defense).
 *   For all other statuses (deal accepted/active) we show the creator's
 *   real name from the user relation — a deal already exists.
 *
 * DESIGN SYSTEM:
 *   Bordeaux #3F0D12 / Blush #FBE4E3 / Crimson #D72638.
 *   Mixed inline styles + Tailwind for grid/spacing (matching existing
 *   dashboard layout pattern in startup/page.tsx and layout.tsx).
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { redirect }     from "next/navigation";
import Link             from "next/link";
import { prisma }       from "@/lib/prisma";
import { getServerUserGate } from "@/lib/onboarding";

export const dynamic = "force-dynamic";

// ── Types ─────────────────────────────────────────────────────────────────────

type ConnectionStatus =
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "DRAFT_REVIEW"
  | "REVISION_REQUESTED"
  | "COMPLETED";

interface PipelineConnection {
  id:              string;
  status:          ConnectionStatus;
  createdAt:       Date;
  updatedAt:       Date;
  draftAssetId:    string | null;
  displayName:     string;    // synthetic or real depending on status
  niche:           string;
  engagementRate:  number;
  platforms:       string[];
  brandStrategyId: string;
  brandName:       string;
}

// ── Style tokens ─────────────────────────────────────────────────────────────

const T = {
  blush:     "#FBE4E3",
  blush08:   "rgba(251,228,227,0.08)",
  blush10:   "rgba(251,228,227,0.10)",
  blush12:   "rgba(251,228,227,0.12)",
  blush15:   "rgba(251,228,227,0.15)",
  blush20:   "rgba(251,228,227,0.20)",
  blush28:   "rgba(251,228,227,0.28)",
  blush40:   "rgba(251,228,227,0.40)",
  blush55:   "rgba(251,228,227,0.55)",
  blush75:   "rgba(251,228,227,0.75)",
  crimson:   "#D72638",
  crimson08: "rgba(215,38,56,0.08)",
  crimson20: "rgba(215,38,56,0.20)",
  crimson35: "rgba(215,38,56,0.35)",
} as const;

const mono: React.CSSProperties = {
  fontFamily:    "var(--font-jakarta, ui-sans-serif)",
  fontSize:      "9px",
  fontWeight:    700,
  letterSpacing: "0.24em",
  textTransform: "uppercase" as const,
};

// ── Pipeline column config ────────────────────────────────────────────────────

interface ColumnConfig {
  id:       string;
  label:    string;
  statuses: ConnectionStatus[];
  accent:   string;     // border/badge colour
  actionRequired: boolean;
}

const COLUMNS: ColumnConfig[] = [
  {
    id:             "pending",
    label:          "Awaiting Response",
    statuses:       ["PENDING"],
    accent:         T.blush20,
    actionRequired: false,
  },
  {
    id:             "production",
    label:          "In Production",
    statuses:       ["ACCEPTED", "REVISION_REQUESTED"],
    accent:         T.blush40,
    actionRequired: false,
  },
  {
    id:             "review",
    label:          "Ready for Review",
    statuses:       ["DRAFT_REVIEW"],
    accent:         T.crimson,
    actionRequired: true,
  },
  {
    id:             "completed",
    label:          "Final Assets",
    statuses:       ["COMPLETED"],
    accent:         T.blush20,
    actionRequired: false,
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmtDate(date: Date): string {
  return [
    date.getFullYear(), ".",
    String(date.getMonth() + 1).padStart(2, "0"), ".",
    String(date.getDate()).padStart(2, "0"),
  ].join("");
}

function fmtFollowers(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

/** Returns the human-readable status label shown on each card badge */
function statusLabel(s: ConnectionStatus): string {
  const map: Record<ConnectionStatus, string> = {
    PENDING:            "Pending",
    ACCEPTED:           "Accepted",
    REJECTED:           "Rejected",
    DRAFT_REVIEW:       "Draft Ready",
    REVISION_REQUESTED: "Revision Sent",
    COMPLETED:          "Completed",
  };
  return map[s] ?? s;
}

/** Synthetic anonymous display name — last 4 chars of cuid, uppercase */
function syntheticName(creatorProfileId: string): string {
  return `Creator #${creatorProfileId.slice(-4).toUpperCase()}`;
}

// ── Sub-components ────────────────────────────────────────────────────────────

/** Hollow blush diamond */
function Diamond({ size = 6, color = T.blush15 }: { size?: number; color?: string }) {
  return (
    <div
      aria-hidden
      style={{
        width:     size,
        height:    size,
        border:    `1px solid ${color}`,
        transform: "rotate(45deg)",
        flexShrink:0,
      }}
    />
  );
}

/** Status pill badge */
function StatusBadge({ status, accent }: { status: ConnectionStatus; accent: string }) {
  const isActionRequired = status === "DRAFT_REVIEW";
  return (
    <div
      style={{
        display:         "inline-flex",
        alignItems:      "center",
        gap:             "0.375rem",
        padding:         "0.2rem 0.5rem",
        border:          `1px solid ${accent}`,
        backgroundColor: isActionRequired ? T.crimson08 : "transparent",
      }}
    >
      <div
        style={{
          width:           4,
          height:          4,
          borderRadius:    status === "COMPLETED" ? "50%" : "0",
          backgroundColor: accent,
          transform:       status === "COMPLETED" ? "none" : "rotate(45deg)",
          flexShrink:      0,
        }}
        aria-hidden
      />
      <span style={{ ...mono, color: accent, fontSize: "7px", letterSpacing: "0.18em" }}>
        {statusLabel(status)}
      </span>
    </div>
  );
}

/** Single pipeline card */
function PipelineCard({
  conn,
  accent,
  actionRequired,
}: {
  conn:           PipelineConnection;
  accent:         string;
  actionRequired: boolean;
}) {
  return (
    <article
      style={{
        border:          `1px solid ${actionRequired ? T.crimson20 : T.blush10}`,
        backgroundColor: actionRequired ? T.crimson08 : T.blush08,
        padding:         "1.25rem",
        display:         "flex",
        flexDirection:   "column",
        gap:             "0.875rem",
        position:        "relative",
      }}
    >
      {/* Action-required accent bar */}
      {actionRequired && (
        <div
          aria-hidden
          style={{
            position:        "absolute",
            top:             0,
            left:            0,
            right:           0,
            height:          "2px",
            backgroundColor: T.crimson,
          }}
        />
      )}

      {/* Card header: display name + status badge */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.75rem" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem", minWidth: 0 }}>
          <h3
            style={{
              fontFamily:  "var(--font-cormorant, ui-serif)",
              fontSize:    "1.05rem",
              fontStyle:   "italic",
              fontWeight:  400,
              color:       T.blush75,
              margin:      0,
              lineHeight:  1.25,
              overflow:    "hidden",
              textOverflow:"ellipsis",
              whiteSpace:  "nowrap",
            }}
          >
            {conn.displayName}
          </h3>
          <span style={{ ...mono, color: T.blush28, fontSize: "7px" }}>
            {conn.niche}
          </span>
        </div>
        <StatusBadge status={conn.status} accent={accent} />
      </div>

      {/* Meta row: engagement + platforms */}
      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.15rem" }}>
          <span style={{ ...mono, color: T.blush20, fontSize: "7px" }}>Engagement</span>
          <span style={{
            fontFamily:  "var(--font-jakarta, ui-sans-serif)",
            fontSize:    "11px",
            color:       T.blush55,
          }}>
            {conn.engagementRate.toFixed(1)}%
          </span>
        </div>

        {conn.platforms.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.15rem" }}>
            <span style={{ ...mono, color: T.blush20, fontSize: "7px" }}>Platforms</span>
            <span style={{
              fontFamily:  "var(--font-jakarta, ui-sans-serif)",
              fontSize:    "11px",
              color:       T.blush55,
            }}>
              {conn.platforms.slice(0, 2).join(" · ")}
              {conn.platforms.length > 2 && " +more"}
            </span>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "0.15rem" }}>
          <span style={{ ...mono, color: T.blush20, fontSize: "7px" }}>Updated</span>
          <span style={{
            fontFamily:  "var(--font-jakarta, ui-sans-serif)",
            fontSize:    "11px",
            color:       T.blush40,
          }}>
            {fmtDate(conn.updatedAt)}
          </span>
        </div>
      </div>

      {/* Divider */}
      <div style={{ height: "1px", backgroundColor: actionRequired ? T.crimson20 : T.blush10 }} aria-hidden />

      {/* CTA */}
      <Link
        href={`/deal-room/${conn.id}`}
        style={{
          display:         "flex",
          alignItems:      "center",
          justifyContent:  "center",
          gap:             "0.5rem",
          padding:         "0.55rem 0",
          textDecoration:  "none",
          backgroundColor: actionRequired ? T.crimson : "transparent",
          border:          `1px solid ${actionRequired ? T.crimson : T.blush15}`,
          transition:      "background-color 150ms, border-color 150ms",
          ...mono,
          color:           actionRequired ? T.blush : T.blush40,
          fontSize:        "8px",
        }}
      >
        {actionRequired ? "Review Draft →" : "Go to Deal Room →"}
      </Link>
    </article>
  );
}

/** Column header with count badge */
function ColumnHeader({
  label,
  count,
  accent,
  actionRequired,
}: {
  label:          string;
  count:          number;
  accent:         string;
  actionRequired: boolean;
}) {
  return (
    <div
      style={{
        display:       "flex",
        alignItems:    "center",
        justifyContent:"space-between",
        marginBottom:  "1rem",
        paddingBottom: "0.75rem",
        borderBottom:  `1px solid ${T.blush10}`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
        {actionRequired ? (
          <div
            aria-hidden
            style={{
              width:           6,
              height:          6,
              backgroundColor: T.crimson,
              transform:       "rotate(45deg)",
              flexShrink:      0,
            }}
          />
        ) : (
          <Diamond color={accent} />
        )}
        <span style={{ ...mono, color: accent, fontSize: "8px" }}>
          {label}
        </span>
      </div>
      <span
        style={{
          ...mono,
          fontSize:        "7px",
          color:           count > 0 ? accent : T.blush15,
          backgroundColor: count > 0 && actionRequired ? T.crimson08 : "transparent",
          border:          count > 0 && actionRequired ? `1px solid ${T.crimson20}` : "none",
          padding:         "0.15rem 0.375rem",
        }}
      >
        {count}
      </span>
    </div>
  );
}

/** Empty column placeholder */
function EmptyColumn({ label }: { label: string }) {
  return (
    <div
      style={{
        display:         "flex",
        flexDirection:   "column",
        alignItems:      "center",
        justifyContent:  "center",
        minHeight:       "8rem",
        gap:             "0.75rem",
        border:          `1px dashed ${T.blush10}`,
        padding:         "1.5rem",
        textAlign:       "center",
      }}
    >
      <Diamond />
      <p style={{ ...mono, color: T.blush15, fontSize: "7px", letterSpacing: "0.18em" }}>
        No {label.toLowerCase()}
      </p>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function BrandCampaignDashboard() {
  // ── Auth & Role Gate ────────────────────────────────────────────────────────
  const gate = await getServerUserGate();
  if (!gate) redirect("/auth/signin?callbackUrl=/dashboard/brand");
  if (!gate.onboardingCompleted) redirect("/onboarding");
  if (gate.isCreator) redirect("/dashboard/creator");

  const sessionUserId = gate.userId;

  // ── Fetch all non-rejected connections for this brand ─────────────────────
  // Auth chain: session.user.id → BrandStrategy.userId → BrandStrategy.connections
  const raw = await prisma.connection.findMany({
    where: {
      status: {
        not: "REJECTED",   // keep the pipeline clean
      },
      brandStrategy: {
        userId: sessionUserId,
      },
    },
    select: {
      id:           true,
      status:       true,
      createdAt:    true,
      updatedAt:    true,
      draftAssetId: true,
      brandStrategy: {
        select: {
          id:        true,
          brandName: true,
        },
      },
      creatorProfile: {
        select: {
          id:            true,
          niche:         true,
          platforms:     true,
          followerCount: true,
          engagementRate:true,
          userId:        true,
          // Only reveal creator name if deal is active (non-PENDING)
          user: {
            select: { name: true },
          },
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  // ── Map to PipelineConnection with identity policy ─────────────────────────
  const connections: PipelineConnection[] = raw.map((c) => {
    const cp   = c.creatorProfile;
    const isPending = c.status === "PENDING";

    // IDENTITY POLICY: mask name on PENDING (creator hasn't accepted yet)
    const displayName = isPending
      ? syntheticName(cp.id)
      : (cp.user?.name ?? syntheticName(cp.id));

    return {
      id:              c.id,
      status:          c.status as ConnectionStatus,
      createdAt:       c.createdAt,
      updatedAt:       c.updatedAt,
      draftAssetId:    c.draftAssetId,
      displayName,
      niche:           cp.niche,
      engagementRate:  cp.engagementRate,
      platforms:       cp.platforms,
      brandStrategyId: c.brandStrategy.id,
      brandName:       c.brandStrategy.brandName,
    };
  });

  // ── Group by pipeline column ───────────────────────────────────────────────
  const grouped = COLUMNS.map((col) => ({
    ...col,
    items: connections.filter((c) => (col.statuses as string[]).includes(c.status)),
  }));

  // ── Summary stats ─────────────────────────────────────────────────────────
  const totalActive    = connections.filter(
    (c) => c.status === "ACCEPTED" || c.status === "REVISION_REQUESTED"
  ).length;
  const draftsPending  = connections.filter((c) => c.status === "DRAFT_REVIEW").length;
  const completed      = connections.filter((c) => c.status === "COMPLETED").length;

  // ── Empty state ────────────────────────────────────────────────────────────
  const hasAnyConnections = connections.length > 0;

  return (
    <div style={{ maxWidth: "90rem", margin: "0 auto" }}>

      {/* ── Page header ──────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <p style={{ ...mono, color: T.blush20, fontSize: "8px" }}>
            Brand Studio
          </p>
          <h1
            style={{
              fontFamily:  "var(--font-cormorant, ui-serif)",
              fontSize:    "clamp(1.75rem, 4vw, 2.5rem)",
              fontWeight:  400,
              fontStyle:   "italic",
              color:       T.blush,
              lineHeight:  1.15,
              margin:      0,
            }}
          >
            Campaign Pipeline
          </h1>
        </div>

        {/* Stat row */}
        {hasAnyConnections && (
          <div className="flex items-center gap-5">
            <StatChip label="Active" value={totalActive} />
            <StatChip
              label="For Review"
              value={draftsPending}
              highlight={draftsPending > 0}
            />
            <StatChip label="Completed" value={completed} />
          </div>
        )}
      </div>

      {/* ── Divider ──────────────────────────────────────────────────────── */}
      <div style={{ height: "1px", backgroundColor: T.blush10, marginBottom: "2rem" }} aria-hidden />

      {/* ── Empty state ──────────────────────────────────────────────────── */}
      {!hasAnyConnections && (
        <div
          style={{
            display:        "flex",
            flexDirection:  "column",
            alignItems:     "center",
            justifyContent: "center",
            minHeight:      "50vh",
            gap:            "1.5rem",
            textAlign:      "center",
            padding:        "3rem",
          }}
        >
          {/* Concentric diamonds */}
          <div style={{ position: "relative", width: "2.5rem", height: "2.5rem", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div
              aria-hidden
              style={{ position: "absolute", width: 28, height: 28, border: `1px solid ${T.blush10}`, transform: "rotate(45deg)" }}
            />
            <div
              aria-hidden
              style={{ position: "absolute", width: 14, height: 14, border: `1px solid ${T.blush20}`, transform: "rotate(45deg)" }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
            <p
              style={{
                fontFamily:  "var(--font-cormorant, ui-serif)",
                fontSize:    "1.5rem",
                fontStyle:   "italic",
                color:       T.blush40,
                lineHeight:  1.3,
              }}
            >
              No active campaigns.
            </p>
            <p style={{ ...mono, color: T.blush20, fontSize: "8px" }}>
              Start sourcing creators to fill this pipeline
            </p>
          </div>

          <p
            style={{
              fontFamily:  "var(--font-jakarta, ui-sans-serif)",
              fontSize:    "12px",
              lineHeight:  1.65,
              color:       T.blush20,
              maxWidth:    "22rem",
            }}
          >
            Go to Discovery to find creators who match your aesthetic,
            audience, and budget — and send them a proposal.
          </p>

          <Link
            href="/dashboard/startup"
            style={{
              display:         "inline-flex",
              alignItems:      "center",
              gap:             "0.5rem",
              padding:         "0.75rem 1.75rem",
              backgroundColor: T.crimson,
              border:          `1px solid ${T.crimson}`,
              textDecoration:  "none",
              ...mono,
              color:           T.blush,
              fontSize:        "9px",
              transition:      "background-color 150ms",
            }}
          >
            Go to Discovery →
          </Link>
        </div>
      )}

      {/* ── Kanban pipeline board ─────────────────────────────────────────── */}
      {hasAnyConnections && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          {grouped.map((col) => (
            <section key={col.id}>
              <ColumnHeader
                label={col.label}
                count={col.items.length}
                accent={col.accent}
                actionRequired={col.actionRequired}
              />

              <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
                {col.items.length === 0 ? (
                  <EmptyColumn label={col.label} />
                ) : (
                  col.items.map((conn) => (
                    <PipelineCard
                      key={conn.id}
                      conn={conn}
                      accent={col.accent}
                      actionRequired={col.actionRequired}
                    />
                  ))
                )}
              </div>
            </section>
          ))}
        </div>
      )}

    </div>
  );
}

// ── StatChip ──────────────────────────────────────────────────────────────────

function StatChip({
  label,
  value,
  highlight = false,
}: {
  label:      string;
  value:      number;
  highlight?: boolean;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.2rem" }}>
      <span
        style={{
          fontFamily:  "var(--font-jakarta, ui-sans-serif)",
          fontSize:    "1.25rem",
          fontWeight:  600,
          color:       highlight ? T.crimson : T.blush55,
          lineHeight:  1,
          transition:  "color 150ms",
        }}
      >
        {value}
      </span>
      <span
        style={{
          fontFamily:    "var(--font-jakarta, ui-sans-serif)",
          fontSize:      "7px",
          fontWeight:    700,
          letterSpacing: "0.20em",
          textTransform: "uppercase",
          color:         highlight ? T.crimson35 : T.blush20,
        }}
      >
        {label}
      </span>
    </div>
  );
}
