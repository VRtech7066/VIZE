/**
 * app/creators/[username]/page.tsx — Vize · Creator Public Profile
 * Server Component — async params (Next.js 16).
 * Static mock-powered profile with Send Proposal CTA.
 */

import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { MOCK_CREATORS } from "@/lib/mock-data";
import { LandingNav } from "@/components/landing/nav";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";

export const dynamic = "force-dynamic";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["300","400","600"], style: ["normal","italic"], variable: "--font-cormorant", display: "swap" });
const jakarta   = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["300","400","500","600"], variable: "--font-jakarta", display: "swap" });

const mono: React.CSSProperties = { fontFamily: "var(--font-jakarta, ui-sans-serif)", fontSize: "9px", fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase" as const };
const C = {
  canvas: "#0d0d12", surface: "rgba(255,255,255,0.04)", surfaceHi: "rgba(255,255,255,0.07)",
  border: "rgba(255,255,255,0.08)", borderHi: "rgba(255,255,255,0.14)",
  text: "#f4f4f5", muted: "#71717a", sub: "#a1a1aa",
  crimson: "#D72638", crimsonDim: "rgba(215,38,56,0.12)",
} as const;

function StatBlock({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "3px", padding: "1rem 1.25rem",
      backgroundColor: C.surface, border: `1px solid ${C.border}`, borderRadius: "10px" }}>
      <span style={{ ...mono, color: C.muted, fontSize: "7px" }}>{label}</span>
      <span style={{ fontFamily: "var(--font-jakarta, ui-sans-serif)", fontSize: "1.3rem", fontWeight: 700, color: highlight ? C.crimson : C.text }}>{value}</span>
    </div>
  );
}

export default async function CreatorProfile({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const creator = MOCK_CREATORS.find(c => c.username === username);
  if (!creator) notFound();

  const session = await auth();
  const isSignedIn = Boolean(session?.user?.id);
  const currentPath = `/creators/${username}`;
  const signInHref = `/auth/signin?callbackUrl=${encodeURIComponent(currentPath)}`;
  const actionHref = isSignedIn ? "/dashboard/startup" : signInHref;

  return (
    <div className={`${cormorant.variable} ${jakarta.variable}`}
         style={{ minHeight: "100vh", backgroundColor: C.canvas, fontFamily: "var(--font-jakarta)" }}>

      {/* Atmospheric glow */}
      <div aria-hidden style={{ position: "fixed", top: 0, right: 0, width: "600px", height: "600px", pointerEvents: "none", zIndex: 0,
        background: "radial-gradient(ellipse at 85% 5%, rgba(215,38,56,0.07) 0%, transparent 60%)" }} />

      {/* Inline hover styles via <style> tag — avoids event handlers in Server Component */}
      <style>{`
        .vize-back-link:hover { color: #f4f4f5 !important; }
        .vize-cta-btn:hover { box-shadow: 0 6px 24px rgba(215,38,56,0.45) !important; transform: translateY(-1px) !important; }
        .vize-ghost-btn:hover { border-color: rgba(255,255,255,0.20) !important; color: #a1a1aa !important; }
      `}</style>

      <LandingNav />

      <main style={{ position: "relative", zIndex: 1, maxWidth: "880px", margin: "0 auto", padding: "8rem 1.5rem 5rem" }}>

        {/* Back link */}
        <Link href="/creators" className="vize-back-link"
              style={{ ...mono, color: C.muted, fontSize: "8px", textDecoration: "none",
                display: "inline-flex", alignItems: "center", gap: "0.4rem", marginBottom: "2.5rem",
                transition: "color 180ms" }}>
          ← Demo Creator Roster
        </Link>

        {/* Hero */}
        <div style={{ display: "flex", alignItems: "flex-start", gap: "2rem", marginBottom: "3rem", flexWrap: "wrap" }}>
          {/* Avatar */}
          <div style={{ width: 88, height: 88, borderRadius: "50%", flexShrink: 0,
            background: `linear-gradient(${creator.accentColor})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: "var(--font-jakarta)", fontSize: "28px", fontWeight: 700, color: "#fff",
            boxShadow: "0 4px 24px rgba(0,0,0,0.40)" }}>
            {creator.initials}
          </div>

          {/* Identity */}
          <div style={{ flex: 1, minWidth: "240px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", marginBottom: "0.375rem" }}>
              <h1 style={{ fontFamily: "var(--font-cormorant)", fontSize: "clamp(1.8rem, 4vw, 2.6rem)", fontWeight: 400, fontStyle: "italic", color: C.text, lineHeight: 1.1, margin: 0 }}>
                {creator.name}
              </h1>
              <span style={{ ...mono, fontSize: "7px", color: C.crimson, padding: "2px 7px",
                border: `1px solid ${C.crimson}`, borderRadius: "4px", backgroundColor: C.crimsonDim }}>
                Demo Profile
              </span>
            </div>
            <p style={{ ...mono, color: C.muted, fontSize: "8px", marginBottom: "0.5rem" }}>{creator.niche} · {creator.location}</p>
            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
              {creator.platforms.map(p => (
                <span key={p} style={{ ...mono, fontSize: "7px", color: C.sub, padding: "2px 8px", border: `1px solid ${C.border}`, borderRadius: "4px" }}>{p}</span>
              ))}
            </div>
          </div>

          {/* Primary CTA */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem", flexShrink: 0 }}>
            <Link href={actionHref} className="vize-cta-btn"
              style={{ display: "inline-flex", alignItems: "center", justifyContent: "center",
                padding: "12px 28px", background: `linear-gradient(135deg, ${C.crimson} 0%, #98111E 100%)`,
                border: `1px solid ${C.crimson}`, borderRadius: "9px", textDecoration: "none",
                ...mono, fontSize: "9px", color: "#fff",
                boxShadow: "0 4px 16px rgba(215,38,56,0.30)", transition: "all 180ms ease" }}>
              Send Proposal
            </Link>
            <span style={{ ...mono, color: C.muted, fontSize: "7px", textAlign: "center" }}>
              {isSignedIn ? "via Vize Deal Room" : "Sign in to Connect"}
            </span>
          </div>
        </div>

        {/* Stats grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "0.75rem", marginBottom: "2.5rem" }}>
          <StatBlock label="Followers"    value={creator.followers} />
          <StatBlock label="Engagement"   value={creator.engagement} highlight />
          <StatBlock label="Minimum Rate" value={creator.minimumRate} highlight />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem", marginBottom: "2.5rem" }}>
          {/* Bio */}
          <div style={{ gridColumn: "1 / -1", padding: "1.5rem", backgroundColor: C.surface, border: `1px solid ${C.border}`, borderRadius: "12px" }}>
            <p style={{ ...mono, color: C.muted, fontSize: "7px", marginBottom: "0.75rem" }}>About</p>
            <p style={{ fontFamily: "var(--font-jakarta, ui-sans-serif)", fontSize: "14px", color: C.sub, lineHeight: 1.75 }}>{creator.bio}</p>
          </div>

          {/* Aesthetic tags */}
          <div style={{ padding: "1.25rem", backgroundColor: C.surface, border: `1px solid ${C.border}`, borderRadius: "12px" }}>
            <p style={{ ...mono, color: C.muted, fontSize: "7px", marginBottom: "0.875rem" }}>Aesthetic DNA</p>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {creator.aestheticTags.map(tag => (
                <div key={tag} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <div style={{ width: 5, height: 5, backgroundColor: C.crimson, transform: "rotate(45deg)", flexShrink: 0 }} />
                  <span style={{ fontFamily: "var(--font-jakarta, ui-sans-serif)", fontSize: "13px", color: C.text }}>{tag}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Featured work */}
          <div style={{ padding: "1.25rem", backgroundColor: C.surface, border: `1px solid ${C.border}`, borderRadius: "12px" }}>
            <p style={{ ...mono, color: C.muted, fontSize: "7px", marginBottom: "0.875rem" }}>Featured Work</p>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
              {creator.featuredWork.map(work => (
                <div key={work.title} style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
                  paddingBottom: "0.625rem", borderBottom: `1px solid ${C.border}` }}>
                  <div>
                    <p style={{ fontFamily: "var(--font-jakarta, ui-sans-serif)", fontSize: "12px", color: C.text, marginBottom: "2px" }}>{work.title}</p>
                    <span style={{ ...mono, color: C.muted, fontSize: "7px" }}>{work.platform}</span>
                  </div>
                  <span style={{ fontFamily: "var(--font-jakarta, ui-sans-serif)", fontSize: "13px", fontWeight: 600, color: C.sub }}>{work.views}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom CTA strip */}
        <div style={{ padding: "1.75rem 2rem", backgroundColor: C.crimsonDim,
          border: `1px solid rgba(215,38,56,0.25)`, borderRadius: "12px",
          display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <p style={{ fontFamily: "var(--font-cormorant)", fontSize: "1.2rem", fontStyle: "italic", color: C.text, margin: 0 }}>
              Ready to work with {creator.name.split(" ")[0]}?
            </p>
            <p style={{ ...mono, color: C.muted, fontSize: "8px", marginTop: "4px" }}>
              Minimum engagement: {creator.minimumRate} · {isSignedIn ? "Open Brand Studio to connect" : "Sign in to Connect"}
            </p>
          </div>
          <Link href={actionHref} className="vize-cta-btn"
            style={{ display: "inline-flex", alignItems: "center", padding: "11px 24px",
              background: `linear-gradient(135deg, ${C.crimson} 0%, #98111E 100%)`,
              border: `1px solid ${C.crimson}`, borderRadius: "8px", textDecoration: "none",
              ...mono, fontSize: "9px", color: "#fff", boxShadow: "0 4px 16px rgba(215,38,56,0.25)",
              transition: "all 180ms ease" }}>
            {isSignedIn ? "Open Brand Studio →" : "Sign in to Connect →"}
          </Link>
        </div>
      </main>
    </div>
  );
}
