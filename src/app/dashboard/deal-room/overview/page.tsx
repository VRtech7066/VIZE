/**
 * app/dashboard/deal-room/overview/page.tsx
 * Deal Room Pipeline — shows all active connections for the current user.
 */
import { redirect }  from "next/navigation";
import { prisma }    from "@/lib/prisma";
import { getServerUserGate } from "@/lib/onboarding";
import Link          from "next/link";

export const dynamic = "force-dynamic";

const mono: React.CSSProperties = {
  fontFamily: "var(--font-jakarta, ui-sans-serif)", fontSize: "9px",
  fontWeight: 700, letterSpacing: "0.24em", textTransform: "uppercase" as const,
};
const C = {
  surface: "rgba(255,255,255,0.04)", surfaceHi: "rgba(255,255,255,0.06)",
  border: "rgba(255,255,255,0.08)", borderHi: "rgba(255,255,255,0.14)",
  text: "#f4f4f5", muted: "#71717a", sub: "#a1a1aa",
  crimson: "#D72638", crimsonDim: "rgba(215,38,56,0.10)",
} as const;

const STATUS_COLOR: Record<string, string> = {
  PENDING:            "#f59e0b",
  ACCEPTED:           "#22c55e",
  DRAFT_REVIEW:       "#38bdf8",
  REVISION_REQUESTED: "#D72638",
  REJECTED:           "#71717a",
  COMPLETED:          "#6366f1",
};

const OPEN_ROOM_STATUSES = new Set([
  "ACCEPTED",
  "DRAFT_REVIEW",
  "REVISION_REQUESTED",
  "COMPLETED",
]);

export default async function DealRoomOverviewPage() {
  const gate = await getServerUserGate();
  if (!gate) redirect("/auth/signin?callbackUrl=/dashboard/deal-room/overview");
  if (!gate.onboardingCompleted) redirect("/onboarding");

  const userId = gate.userId;
  const role   = gate.role;

  const connections = await prisma.connection.findMany({
    where: role === "CREATOR"
      ? { creatorProfile: { userId } }
      : { brandStrategy: { userId } },
    include: {
      brandStrategy: { select: { brandName: true, industry: true, userId: true } },
      creatorProfile: { select: { niche: true, user: { select: { name: true } } } },
    },
    orderBy: { updatedAt: "desc" },
    take: 50,
  });

  const active   = connections.filter(c => c.status === "ACCEPTED" || c.status === "DRAFT_REVIEW" || c.status === "REVISION_REQUESTED").length;
  const pending  = connections.filter(c => c.status === "PENDING").length;
  const archived = connections.filter(c => c.status === "REJECTED" || c.status === "COMPLETED").length;

  return (
    <div style={{ maxWidth: "72rem", margin: "0 auto" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: "2.5rem", gap: "1rem", flexWrap: "wrap" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
          <p style={{ ...mono, color: C.muted, fontSize: "8px" }}>Deal Room</p>
          <h1 style={{ fontFamily: "var(--font-cormorant, ui-serif)", fontSize: "clamp(1.75rem, 4vw, 2.5rem)", fontWeight: 400, fontStyle: "italic", color: C.text, lineHeight: 1.15, margin: 0 }}>
            Active Pipeline
          </h1>
        </div>
        <div style={{ display: "flex", gap: "0.625rem", flexWrap: "wrap" }}>
          {[{label:`${active} Active`,color:"#22c55e"},{label:`${pending} Pending`,color:"#f59e0b"},{label:`${archived} Archived`,color:C.muted}].map(({label,color})=>(
            <span key={label} style={{...mono,fontSize:"8px",color,padding:"4px 10px",border:`1px solid ${color}33`,borderRadius:"6px",backgroundColor:`${color}0d`}}>{label}</span>
          ))}
        </div>
      </div>

      {connections.length === 0 ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "40vh", gap: "1.25rem", textAlign: "center", padding: "3rem" }}>
          <div aria-hidden style={{ width: 48, height: 48, borderRadius: "50%", border: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: C.muted }} />
          </div>
          <p style={{ fontFamily: "var(--font-cormorant, ui-serif)", fontSize: "1.5rem", fontWeight: 400, fontStyle: "italic", color: "rgba(244,244,245,0.35)", lineHeight: 1.3 }}>No active deals yet.</p>
          <p style={{ fontFamily: "var(--font-jakarta, ui-sans-serif)", fontSize: "13px", color: C.muted, lineHeight: 1.7, maxWidth: "24rem" }}>
            {role === "CREATOR" ? "Accept a proposal from your Creator Hub to open a Deal Room." : "Match with a creator from Brand Studio to start a deal."}
          </p>
          <Link href={role === "CREATOR" ? "/dashboard/creator" : "/dashboard/startup"}
            style={{ ...mono, fontSize: "9px", color: C.crimson, textDecoration: "none", padding: "9px 22px", border: `1px solid ${C.crimson}`, borderRadius: "7px", marginTop: "0.5rem" }}>
            {role === "CREATOR" ? "View Proposals →" : "Go to Brand Studio →"}
          </Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {connections.map((conn) => {
            const canOpenRoom = OPEN_ROOM_STATUSES.has(conn.status);
            const statusColor = STATUS_COLOR[conn.status] ?? C.muted;
            return (
              <div key={conn.id}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1.25rem 1.5rem",
                  backgroundColor: canOpenRoom ? "rgba(255,255,255,0.055)" : C.surface,
                  border: `1px solid ${canOpenRoom ? C.borderHi : C.border}`, borderRadius: "10px", gap: "1rem", flexWrap: "wrap" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                  <span style={{ fontFamily: "var(--font-cormorant, ui-serif)", fontSize: "1.1rem", fontWeight: 400, fontStyle: "italic", color: C.text }}>
                    {conn.brandStrategy.brandName}
                  </span>
                  <span style={{ ...mono, fontSize: "7px", color: C.muted }}>
                    {conn.brandStrategy.industry} · {conn.creatorProfile.user?.name ?? "Creator"} · {conn.creatorProfile.niche}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <span style={{ ...mono, fontSize: "8px", color: statusColor, padding: "3px 9px", border: `1px solid ${statusColor}44`, borderRadius: "5px", backgroundColor: `${statusColor}12` }}>
                    {conn.status}
                  </span>
                  {canOpenRoom && (
                    <Link href={`/deal-room/${conn.id}`}
                      style={{ ...mono, fontSize: "8px", color: "#fff", textDecoration: "none", padding: "7px 16px", borderRadius: "7px", backgroundColor: C.crimson }}>
                      Open Room →
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
