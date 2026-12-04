/**
 * app/deal-room/[connectionId]/page.tsx — Vize · Dynamic Deal Room Assembler
 * ─────────────────────────────────────────────────────────────────────────────
 * Server Component — reads Prisma directly, no client-side fetches.
 *
 * SCHEMA MAPPING:
 *   connectionId param  → Connection.id
 *   "brand"             → Connection.brandStrategy.user (BrandStrategy → User)
 *   "creator"           → Connection.creatorProfile.user (CreatorProfile → User)
 *   "messages"          → Connection.chatRoom.messages (ordered asc)
 *
 * SECURITY GATE:
 *   Only Connection participants (brand user OR creator user) may access.
 *   Any other session → redirect("/403").
 *
 * RIGHT PANEL STATE MACHINE (by Connection.status + role):
 *   PENDING             → Brand: "Awaiting Creator Approval"
 *                       → Creator: "Accept Proposal" button (client action)
 *   ACCEPTED            → Creator: <CreatorDropzone />
 *   REVISION_REQUESTED  → Creator: <CreatorDropzone /> (re-upload)
 *                       → Brand: "Creator is in active production."
 *   DRAFT_REVIEW        → Both: <video> player
 *                       → Brand: + <ReviewControls />
 *                       → Creator: + "Draft submitted. Awaiting review." banner
 *   COMPLETED           → Both: <video> player + "DEAL COMPLETED" banner
 *
 * LEFT PANEL (The Ledger):
 *   Hydrated with db messages on first render.
 *   SYSTEM_EVENT → centred system card
 *   TEXT         → aligned left (brand) or right (creator)
 *   <LedgerInput /> at bottom — calls sendDealMessage server action
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { redirect }                          from "next/navigation";
import Link                                  from "next/link";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { auth }                              from "@/auth";
import { prisma }                            from "@/lib/prisma";
import { CreatorDropzone }                   from "@/components/deal-room/CreatorDropzone";
import { ReviewControls }                    from "@/components/deal-room/ReviewControls";
import { LedgerInput }                       from "@/components/deal-room/LedgerInput";

export const dynamic = "force-dynamic";

// ── Fonts ─────────────────────────────────────────────────────────────────────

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

// ── Style tokens (mirrors existing deal-room design system) ───────────────────

const T = {
  bordeaux:  "#0d0d12",
  blush:     "#f4f4f5",
  crimson:   "#D72638",
  blush10:   "rgba(255,255,255,0.08)",
  blush15:   "rgba(255,255,255,0.12)",
  blush20:   "#71717a",
  blush28:   "#a1a1aa",
  blush40:   "#a1a1aa",
  blush50:   "#d4d4d8",
  blush75:   "#f4f4f5",
  crimson08: "rgba(215,38,56,0.10)",
  crimson20: "rgba(215,38,56,0.25)",
} as const;

const monoLabel: React.CSSProperties = {
  fontFamily:    "var(--font-jakarta)",
  fontSize:      "9px",
  fontWeight:    700,
  letterSpacing: "0.26em",
  textTransform: "uppercase",
} as const;

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmtTimestamp(date: Date): string {
  const d = date;
  return [
    d.getFullYear(), ".",
    String(d.getMonth() + 1).padStart(2, "0"), ".",
    String(d.getDate()).padStart(2, "0"),       " ",
    String(d.getHours()).padStart(2, "0"),      ":",
    String(d.getMinutes()).padStart(2, "0"),
  ].join("");
}

// ── Sub-components (Server-renderable) ────────────────────────────────────────

// Centred blush diamond separator
function Diamond() {
  return (
    <div
      aria-hidden
      style={{
        width:           6,
        height:          6,
        border:          `1px solid ${T.blush20}`,
        transform:       "rotate(45deg)",
        flexShrink:      0,
      }}
    />
  );
}

// SYSTEM_EVENT message — centred, italic banner
function SystemEventCard({ content, timestamp }: { content: string; timestamp: Date }) {
  return (
    <div
      style={{
        display:         "flex",
        flexDirection:   "column",
        alignItems:      "center",
        gap:             "0.35rem",
        padding:         "0.75rem 1rem",
        marginBottom:    "1.5rem",
        backgroundColor: T.crimson08,
        border:          `1px solid ${T.crimson20}`,
        textAlign:       "center",
      }}
    >
      <span style={{ ...monoLabel, color: T.crimson, fontSize: "8px", letterSpacing: "0.20em" }}>
        ✦ SYSTEM
      </span>
      <p style={{
        fontFamily:  "var(--font-cormorant)",
        fontSize:    "13px",
        fontStyle:   "italic",
        color:       T.blush75,
        lineHeight:  1.5,
      }}>
        {content}
      </p>
      <span style={{ ...monoLabel, color: T.blush20, fontSize: "7px", letterSpacing: "0.14em" }}>
        {fmtTimestamp(timestamp)}
      </span>
    </div>
  );
}

// TEXT message — aligned by senderId
function TextMessageRow({
  content,
  timestamp,
  senderLabel,
  isSelf,
}: {
  content:     string;
  timestamp:   Date;
  senderLabel: string;
  isSelf:      boolean;
}) {
  return (
    <div
      style={{
        display:       "flex",
        flexDirection: "column",
        alignItems:    isSelf ? "flex-end" : "flex-start",
        marginBottom:  "1.5rem",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem", marginBottom: "0.3rem" }}>
        <span style={{ ...monoLabel, fontSize: "7px", letterSpacing: "0.14em", color: T.blush20 }}>
          [{fmtTimestamp(timestamp)}]
        </span>
        <span style={{ ...monoLabel, fontSize: "8px", color: isSelf ? T.crimson : T.blush40 }}>
          — {senderLabel}:
        </span>
      </div>
      <p style={{
        fontFamily:  "var(--font-jakarta)",
        fontSize:    "12px",
        lineHeight:  1.65,
        color:       T.blush,
        paddingLeft: isSelf ? 0 : "0.5rem",
        paddingRight:isSelf ? "0.5rem" : 0,
        maxWidth:    "85%",
        textAlign:   isSelf ? "right" : "left",
      }}>
        {content}
      </p>
    </div>
  );
}

// ── Right Panel state-machine views ──────────────────────────────────────────

// PENDING — Awaiting Creator Approval
function PendingView({ isCreator, connectionId }: { isCreator: boolean; connectionId: string }) {
  return (
    <div style={{
      display:        "flex",
      flexDirection:  "column",
      alignItems:     "center",
      justifyContent: "center",
      height:         "100%",
      gap:            "1.5rem",
      padding:        "2rem",
      textAlign:      "center",
    }}>
      <Diamond />
      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        <p style={{ ...monoLabel, color: T.blush28 }}>
          {isCreator ? "Proposal received" : "Awaiting creator approval"}
        </p>
        <p style={{
          fontFamily:  "var(--font-cormorant)",
          fontSize:    "1.1rem",
          fontStyle:   "italic",
          color:       T.blush50,
          lineHeight:  1.5,
        }}>
          {isCreator
            ? "Review the proposal terms and accept to open the collaboration space."
            : "The creator is reviewing your proposal."
          }
        </p>
      </div>
      {isCreator && (
        <form action={`/api/connections/${connectionId}/accept`} method="POST">
          <button
            type="submit"
            style={{
              ...monoLabel,
              backgroundColor: T.crimson,
              border:          "none",
              color:           T.blush,
              padding:         "0.75rem 2rem",
              cursor:          "pointer",
            }}
          >
            Accept Proposal
          </button>
        </form>
      )}
    </div>
  );
}

// ACCEPTED / REVISION_REQUESTED — role-split
function ProductionView({
  isCreator,
  connectionId,
}: {
  isCreator:    boolean;
  connectionId: string;
}) {
  if (isCreator) {
    return (
      <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "0.75rem", height: "100%" }}>
        <p style={{ ...monoLabel, color: T.blush28 }}>Upload draft</p>
        <div style={{ flex: 1, minHeight: 0 }}>
          <CreatorDropzone connectionId={connectionId} />
        </div>
      </div>
    );
  }

  // Brand view — pulsing "in production" message
  return (
    <div style={{
      display:        "flex",
      flexDirection:  "column",
      alignItems:     "center",
      justifyContent: "center",
      height:         "100%",
      gap:            "1rem",
      padding:        "2rem",
      textAlign:      "center",
    }}>
      <div style={{
        width:           8,
        height:          8,
        backgroundColor: T.crimson,
        borderRadius:    "50%",
        animation:       "vize-dot-pulse 1.6s ease-in-out infinite",
      }} aria-hidden />
      <style>{`@keyframes vize-dot-pulse { 0%,100%{opacity:.3} 50%{opacity:1} }`}</style>
      <p style={{ ...monoLabel, color: T.blush28 }}>Creator is in active production</p>
      <p style={{
        fontFamily:  "var(--font-cormorant)",
        fontSize:    "1rem",
        fontStyle:   "italic",
        color:       T.blush20,
        lineHeight:  1.6,
      }}>
        You&apos;ll be notified when the draft is ready for review.
      </p>
    </div>
  );
}

// DRAFT_REVIEW — video player + role-specific bottom panel
function DraftReviewView({
  draftAssetId,
  isCreator,
  connectionId,
}: {
  draftAssetId: string;
  isCreator:    boolean;
  connectionId: string;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Video player — auth-gated via /api/assets/[assetId] */}
      <div style={{ flex: 1, minHeight: 0, backgroundColor: "#000", position: "relative" }}>
        <video
          src={`/api/assets/${draftAssetId}`}
          controls
          style={{
            width:      "100%",
            height:     "100%",
            objectFit:  "contain",
            display:    "block",
          }}
          preload="metadata"
        />
      </div>

      {/* Bottom panel — role-specific */}
      {!isCreator ? (
        // Brand: Review controls state machine
        <ReviewControls connectionId={connectionId} />
      ) : (
        // Creator: read-only submitted banner
        <div style={{
          padding:         "1rem 1.5rem",
          borderTop:       `1px solid ${T.blush10}`,
          display:         "flex",
          alignItems:      "center",
          gap:             "0.75rem",
          backgroundColor: T.crimson08,
        }}>
          <div aria-hidden style={{
            width:           6,
            height:          6,
            backgroundColor: T.crimson,
            transform:       "rotate(45deg)",
            flexShrink:      0,
          }} />
          <p style={{ ...monoLabel, color: T.blush40, fontSize: "8px" }}>
            Draft submitted — awaiting brand review
          </p>
        </div>
      )}
    </div>
  );
}

// COMPLETED — final state
function CompletedView({ draftAssetId }: { draftAssetId: string | null }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Video player */}
      <div style={{ flex: 1, minHeight: 0, backgroundColor: "#000", position: "relative" }}>
        {draftAssetId ? (
          <video
            src={`/api/assets/${draftAssetId}`}
            controls
            style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }}
            preload="metadata"
          />
        ) : (
          <div style={{
            width: "100%", height: "100%",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <p style={{ ...monoLabel, color: T.blush20 }}>Asset archived</p>
          </div>
        )}
      </div>

      {/* Crimson completion banner */}
      <div style={{
        padding:         "1.1rem 1.5rem",
        backgroundColor: T.crimson,
        display:         "flex",
        alignItems:      "center",
        gap:             "0.75rem",
      }}>
        <div aria-hidden style={{
          width:           8,
          height:          8,
          backgroundColor: T.blush,
          transform:       "rotate(45deg)",
          flexShrink:      0,
        }} />
        <p style={{ ...monoLabel, color: T.blush, fontSize: "10px", letterSpacing: "0.30em" }}>
          Deal Completed&nbsp;&nbsp;·&nbsp;&nbsp;Asset Unlocked
        </p>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function DealRoomPage({
  params,
}: {
  params: Promise<{ connectionId: string }>;
}) {
  const { connectionId } = await params;

  // ── Auth ────────────────────────────────────────────────────────────────────
  const session = await auth();
  if (!session?.user?.id) {
    redirect(`/auth/signin?callbackUrl=${encodeURIComponent(`/deal-room/${connectionId}`)}`);
  }

  const sessionUserId = session.user.id;

  // ── Prisma fetch ────────────────────────────────────────────────────────────
  const connection = await prisma.connection.findUnique({
    where:  { id: connectionId },
    select: {
      id:           true,
      status:       true,
      draftAssetId: true,

      // Brand chain: Connection → BrandStrategy → User
      brandStrategy: {
        select: {
          id:        true,
          brandName: true,
          user: {
            select: {
              id:    true,
              name:  true,
              email: true,
            },
          },
        },
      },

      // Creator chain: Connection → CreatorProfile → User
      creatorProfile: {
        select: {
          id:     true,
          niche:  true,
          userId: true,
          user: {
            select: {
              id:   true,
              name: true,
            },
          },
        },
      },

      // Messages via ChatRoom (1:1)
      chatRoom: {
        select: {
          id: true,
          messages: {
            orderBy: { createdAt: "asc" },
            select: {
              id:        true,
              content:   true,
              type:      true,
              createdAt: true,
              senderId:  true,
              sender: {
                select: { id: true, name: true },
              },
            },
          },
        },
      },
    },
  });

  if (!connection) redirect("/dashboard");

  // ── Security gate ───────────────────────────────────────────────────────────
  const brandUserId   = connection.brandStrategy.user.id;
  const creatorUserId = connection.creatorProfile.userId;

  const isParticipant = sessionUserId === brandUserId || sessionUserId === creatorUserId;
  if (!isParticipant) redirect("/403");

  const isCreator = sessionUserId === creatorUserId;

  // ── Derived display values ──────────────────────────────────────────────────
  const brandName   = connection.brandStrategy.brandName
    ?? connection.brandStrategy.user.name
    ?? "Brand Partner";
  const creatorName = connection.creatorProfile.user?.name ?? "Creator Partner";
  const myLabel     = isCreator ? "CREATOR" : "BRAND";
  const theirLabel  = isCreator ? "BRAND"   : "CREATOR";
  const myUserId    = sessionUserId;

  const messages    = connection.chatRoom?.messages ?? [];
  const chatRoomId  = connection.chatRoom?.id ?? null;
  const status      = connection.status;

  // ── Right panel content switch ──────────────────────────────────────────────
  // Extract into local consts so TS can narrow inside the nested function
  const draftAssetId = connection.draftAssetId;

  function RightPanel() {
    if (status === "PENDING") {
      return <PendingView isCreator={isCreator} connectionId={connectionId} />;
    }

    if (status === "ACCEPTED" || status === "REVISION_REQUESTED") {
      return <ProductionView isCreator={isCreator} connectionId={connectionId} />;
    }

    if (status === "DRAFT_REVIEW") {
      if (!draftAssetId) {
        return <PendingView isCreator={isCreator} connectionId={connectionId} />;
      }
      return (
        <DraftReviewView
          draftAssetId={draftAssetId}
          isCreator={isCreator}
          connectionId={connectionId}
        />
      );
    }

    if (status === "COMPLETED") {
      return <CompletedView draftAssetId={draftAssetId} />;
    }

    // REJECTED or unknown
    return (
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "center",
        height: "100%", flexDirection: "column", gap: "0.75rem",
      }}>
        <Diamond />
        <p style={{ ...monoLabel, color: T.blush20 }}>This deal is no longer active.</p>
      </div>
    );
  }

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div
      className={`${cormorant.variable} ${jakarta.variable}`}
      style={{
        height:          "100vh",
        width:           "100%",
        backgroundColor: T.bordeaux,
        display:         "flex",
        overflow:        "hidden",
        fontFamily:      "var(--font-jakarta)",
      }}
    >

      {/* ── Column 1: Context sidebar ──────────────────────────────────────── */}
      <aside
        style={{
          width:          "16rem",
          flexShrink:     0,
          borderRight:    `1px solid ${T.blush10}`,
          height:         "100%",
          display:        "flex",
          flexDirection:  "column",
          justifyContent: "space-between",
          padding:        "1.5rem",
          fontFamily:     "var(--font-jakarta)",
        }}
      >
        <div>
          {/* Studio mark + back link */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "2rem" }}>
            <p style={{ ...monoLabel, color: T.blush28, fontSize: "8px", margin: 0 }}>
              Vize Studio
            </p>
            <Link
              href="/dashboard/deal-room/overview"
              style={{ ...monoLabel, fontSize: "7px", color: T.blush20, textDecoration: "none" }}
            >
              ← Rooms
            </Link>
          </div>

          {/* Parties */}
          <div style={{ marginBottom: "2rem" }}>
            <p style={{ ...monoLabel, color: T.blush28, fontSize: "7px", marginBottom: "0.75rem" }}>
              Active Contract
            </p>
            <p style={{
              fontFamily:   "var(--font-cormorant)",
              fontSize:     "1.05rem",
              fontStyle:    "italic",
              color:        T.blush75,
              lineHeight:   1.35,
              marginBottom: "0.25rem",
            }}>
              {brandName}
            </p>
            <p style={{ ...monoLabel, fontSize: "8px", color: T.blush28, marginBottom: "0.25rem" }}>
              ×
            </p>
            <p style={{
              fontFamily: "var(--font-cormorant)",
              fontSize:   "1.05rem",
              fontStyle:  "italic",
              color:      T.blush75,
              lineHeight: 1.35,
            }}>
              {creatorName}
            </p>
          </div>

          {/* Status badge */}
          <div style={{
            display:         "inline-flex",
            alignItems:      "center",
            gap:             "0.5rem",
            padding:         "0.375rem 0.625rem",
            border:          `1px solid ${T.blush10}`,
            marginBottom:    "2rem",
          }}>
            <div style={{
              width:           6,
              height:          6,
              borderRadius:    "50%",
              backgroundColor: status === "COMPLETED" ? T.crimson
                             : status === "DRAFT_REVIEW" ? "#FBE4E3"
                             : T.crimson,
              flexShrink:      0,
              opacity:         status === "REJECTED" ? 0.3 : 1,
            }} />
            <span style={{ ...monoLabel, fontSize: "7px", color: T.blush40, letterSpacing: "0.16em" }}>
              {status.replace(/_/g, " ")}
            </span>
          </div>

          {/* Role indicator */}
          <p style={{ ...monoLabel, fontSize: "7px", color: T.blush20 }}>
            Viewing as: {myLabel}
          </p>
        </div>

        {/* Connection ID reference */}
        <p style={{ fontFamily: "var(--font-jakarta)", fontSize: "8px", color: T.blush15, wordBreak: "break-all" }}>
          ID: {connectionId.slice(-8).toUpperCase()}
        </p>
      </aside>

      {/* ── Column 2: Right Panel — state-driven content ──────────────────── */}
      <main
        style={{
          flex:       1,
          minWidth:   0,
          height:     "100%",
          overflow:   "hidden",
          display:    "flex",
          flexDirection:"column",
          borderRight:`1px solid ${T.blush10}`,
        }}
      >
        {/* Panel header */}
        <div style={{
          padding:      "1.25rem 1.5rem",
          borderBottom: `1px solid ${T.blush10}`,
          flexShrink:   0,
          display:      "flex",
          alignItems:   "center",
          justifyContent:"space-between",
        }}>
          <p style={{ ...monoLabel, color: T.blush28, fontSize: "8px" }}>
            Review Studio
          </p>
          <span style={{ ...monoLabel, fontSize: "7px", color: T.blush15 }}>
            {status === "DRAFT_REVIEW" && "Draft ready for review"}
            {status === "REVISION_REQUESTED" && "Revision requested"}
            {status === "COMPLETED" && "✦ Approved"}
          </span>
        </div>

        {/* State-driven canvas — flex:1 so video fills remaining height */}
        <div style={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
          <RightPanel />
        </div>
      </main>

      {/* ── Column 3: The Ledger (Event Log) ─────────────────────────────── */}
      <aside
        style={{
          width:         "24rem",
          flexShrink:    0,
          borderLeft:    `1px solid ${T.blush10}`,
          backgroundColor:T.bordeaux,
          display:       "flex",
          flexDirection: "column",
          height:        "100%",
          fontFamily:    "var(--font-jakarta)",
        }}
      >
        {/* Header */}
        <div style={{
          padding:       "1.5rem",
          borderBottom:  `1px solid ${T.blush10}`,
          flexShrink:    0,
          display:       "flex",
          alignItems:    "center",
          justifyContent:"space-between",
        }}>
          <p style={{ ...monoLabel, fontSize: "8px", color: T.blush40, letterSpacing: "0.30em" }}>
            The Ledger
          </p>
          <span style={{ ...monoLabel, fontSize: "7px", color: T.blush20 }}>
            {messages.length} transmission{messages.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Message feed */}
        <div style={{
          flex:          1,
          overflowY:     "auto",
          padding:       "1.5rem",
          scrollbarWidth:"none",
        }}>
          {messages.length === 0 && (
            <div style={{
              display: "flex", flexDirection: "column", alignItems: "center",
              justifyContent: "center", height: "100%", textAlign: "center", gap: "0.75rem",
            }}>
              <Diamond />
              <p style={{
                fontFamily:  "var(--font-jakarta)",
                fontSize:    "11px",
                color:       T.blush20,
                lineHeight:  1.6,
              }}>
                No transmissions yet.<br />Log the first entry below.
              </p>
            </div>
          )}

          {messages.map((msg) => {
            if (msg.type === "SYSTEM_EVENT") {
              return (
                <SystemEventCard
                  key={msg.id}
                  content={msg.content}
                  timestamp={msg.createdAt}
                />
              );
            }

            const senderIsSelf = msg.senderId === myUserId;
            const senderLabel  = senderIsSelf ? myLabel : theirLabel;

            return (
              <TextMessageRow
                key={msg.id}
                content={msg.content}
                timestamp={msg.createdAt}
                senderLabel={senderLabel}
                isSelf={senderIsSelf}
              />
            );
          })}
        </div>

        {/* Chat input — only if a ChatRoom exists */}
        {chatRoomId ? (
          <LedgerInput chatRoomId={chatRoomId} senderId={myUserId} />
        ) : (
          <div style={{
            borderTop: `1px solid ${T.blush10}`,
            padding:   "1.25rem 1.5rem",
            flexShrink:0,
          }}>
            <p style={{ ...monoLabel, fontSize: "8px", color: T.blush15 }}>
              Chat opens after acceptance
            </p>
          </div>
        )}
      </aside>

    </div>
  );
}
