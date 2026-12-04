/**
 * app/brands/[username]/page.tsx — Vize · Brand Public Profile
 * Server Component — async params (Next.js 16).
 */

import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { MOCK_BRANDS } from "@/lib/mock-data";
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
  crimson: "#D72638", crimsonDim: "rgba(215,38,56,0.12)", green: "#22c55e",
} as const;

export default async function BrandProfile({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const brand = MOCK_BRANDS.find(b => b.username === username);
  if (!brand) notFound();

  const session = await auth();
  const isSignedIn = Boolean(session?.user?.id);
  const currentPath = `/brands/${username}`;
  const signInHref = `/auth/signin?callbackUrl=${encodeURIComponent(currentPath)}`;
  const actionHref = isSignedIn ? "/dashboard/creator" : signInHref;

  return (
    <div className={`${cormorant.variable} ${jakarta.variable}`}
         style={{ minHeight: "100vh", backgroundColor: C.canvas, fontFamily: "var(--font-jakarta)" }}>

      <div aria-hidden style={{ position: "fixed", top: 0, right: 0, width: "600px", height: "600px", pointerEvents: "none", zIndex: 0,
        background: "radial-gradient(ellipse at 85% 5%, rgba(215,38,56,0.07) 0%, transparent 60%)" }} />

      <style>{`
        .vize-back-link:hover { color: #f4f4f5 !important; }
        .vize-cta-btn:hover   { box-shadow: 0 6px 24px rgba(215,38,56,0.45) !important; transform: translateY(-1px) !important; }
        .vize-apply-btn:hover { background: rgba(215,38,56,0.85) !important; }
      `}</style>

      <LandingNav />

      <main style={{ position: "relative", zIndex: 1, maxWidth: "880px", margin: "0 auto", padding: "8rem 1.5rem 5rem" }}>

        {/* Back */}
        <Link href="/brands" className="vize-back-link"
              style={{ ...mono, color: C.muted, fontSize: "8px", textDecoration: "none",
                display: "inline-flex", alignItems: "center", gap: "0.4rem", marginBottom: "2.5rem", transition: "color 180ms" }}>
          ← Demo Brand Directory
        </Link>

        {/* Hero */}
        <div style={{ display: "flex", alignItems: "flex-start", gap: "2rem", marginBottom: "3rem", flexWrap: "wrap" }}>
          {/* Logo mark */}
          <div style={{ width: 88, height: 88, borderRadius: "16px", flexShrink: 0,
            background: `linear-gradient(${brand.accentColor})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: "var(--font-jakarta)", fontSize: "22px", fontWeight: 700, color: "#fff",
            boxShadow: "0 4px 24px rgba(0,0,0,0.40)" }}>
            {brand.initials}
          </div>

          <div style={{ flex: 1, minWidth: "240px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", marginBottom: "0.375rem" }}>
              <h1 style={{ fontFamily: "var(--font-cormorant)", fontSize: "clamp(1.8rem, 4vw, 2.6rem)", fontWeight: 400, fontStyle: "italic", color: C.text, lineHeight: 1.1, margin: 0 }}>
                {brand.name}
              </h1>
              <span style={{ ...mono, fontSize: "7px", color: C.crimson, padding: "2px 7px",
                border: `1px solid ${C.crimson}`, borderRadius: "4px", backgroundColor: C.crimsonDim }}>
                Demo Profile
              </span>
            </div>
            <p style={{ ...mono, color: C.muted, fontSize: "8px", marginBottom: "0.5rem" }}>{brand.industry} · {brand.website}</p>
            <div style={{ padding: "5px 10px", border: `1px solid ${C.border}`, borderRadius: "6px", backgroundColor: C.surface, display: "inline-block" }}>
              <span style={{ ...mono, fontSize: "7px", color: C.sub }}>{brand.aestheticNiche}</span>
            </div>
          </div>

          {/* CTA */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem", flexShrink: 0 }}>
            <Link href={actionHref} className="vize-cta-btn"
              style={{ display: "inline-flex", alignItems: "center", justifyContent: "center",
                padding: "12px 28px", background: `linear-gradient(135deg, ${C.crimson} 0%, #98111E 100%)`,
                border: `1px solid ${C.crimson}`, borderRadius: "9px", textDecoration: "none",
                ...mono, fontSize: "9px", color: "#fff",
                boxShadow: "0 4px 16px rgba(215,38,56,0.30)", transition: "all 180ms ease" }}>
              Apply as Creator
            </Link>
            <span style={{ ...mono, color: C.muted, fontSize: "7px", textAlign: "center" }}>
              {isSignedIn ? "Open Creator Hub" : "Sign in to Apply"}
            </span>
          </div>
        </div>

        {/* Info grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem", marginBottom: "2.5rem" }}>
          {([
            { label: "Budget Tier",      value: brand.budgetTier,      highlight: true  },
            { label: "Target Audience",  value: brand.targetAudience,  highlight: false },
          ] as const).map(({ label, value, highlight }) => (
            <div key={label} style={{ padding: "1rem 1.25rem", backgroundColor: C.surface, border: `1px solid ${C.border}`, borderRadius: "10px" }}>
              <span style={{ ...mono, color: C.muted, fontSize: "7px", display: "block", marginBottom: "0.3rem" }}>{label}</span>
              <span style={{ fontFamily: "var(--font-jakarta, ui-sans-serif)", fontSize: "13px", fontWeight: 600, color: highlight ? C.green : C.text }}>{value}</span>
            </div>
          ))}

          {/* Brand story */}
          <div style={{ gridColumn: "1 / -1", padding: "1.5rem", backgroundColor: C.surface, border: `1px solid ${C.border}`, borderRadius: "12px" }}>
            <p style={{ ...mono, color: C.muted, fontSize: "7px", marginBottom: "0.75rem" }}>Brand Story</p>
            <p style={{ fontFamily: "var(--font-jakarta, ui-sans-serif)", fontSize: "14px", color: C.sub, lineHeight: 1.75 }}>{brand.bio}</p>
          </div>

          {/* Objective */}
          <div style={{ gridColumn: "1 / -1", padding: "1.25rem 1.5rem", backgroundColor: C.surface, border: `1px solid ${C.border}`, borderRadius: "10px",
            display: "flex", alignItems: "center", gap: "1rem" }}>
            <div style={{ width: 6, height: 6, backgroundColor: C.crimson, transform: "rotate(45deg)", flexShrink: 0 }} />
            <div>
              <span style={{ ...mono, color: C.muted, fontSize: "7px", display: "block", marginBottom: "3px" }}>Campaign Objective</span>
              <span style={{ fontFamily: "var(--font-jakarta, ui-sans-serif)", fontSize: "13px", color: C.text }}>{brand.objective}</span>
            </div>
          </div>
        </div>

        {/* Sample briefs */}
        <div style={{ marginBottom: "2.5rem" }}>
          <p style={{ ...mono, color: C.muted, fontSize: "8px", marginBottom: "1rem" }}>
            Sample Briefs · {brand.openCampaigns.length} Preview{brand.openCampaigns.length !== 1 ? "s" : ""}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {brand.openCampaigns.map((campaign, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "1.125rem 1.5rem", backgroundColor: C.surface,
                border: `1px solid ${C.border}`, borderRadius: "10px", gap: "1rem", flexWrap: "wrap" }}>
                <div>
                  <p style={{ fontFamily: "var(--font-jakarta, ui-sans-serif)", fontSize: "13px", fontWeight: 600, color: C.text, marginBottom: "3px" }}>{campaign.title}</p>
                  <span style={{ ...mono, color: C.muted, fontSize: "7px" }}>{campaign.deadline}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.875rem" }}>
                  <span style={{ fontFamily: "var(--font-jakarta, ui-sans-serif)", fontSize: "14px", fontWeight: 700, color: C.green }}>{campaign.budget}</span>
                  <Link href={actionHref} className="vize-apply-btn"
                    style={{ ...mono, fontSize: "8px", color: "#fff", textDecoration: "none",
                      padding: "7px 16px", backgroundColor: C.crimson,
                      borderRadius: "6px", border: `1px solid ${C.crimson}`, transition: "background 180ms" }}>
                    {isSignedIn ? "Apply →" : "Sign in to Apply →"}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA strip */}
        <div style={{ padding: "1.75rem 2rem", backgroundColor: C.crimsonDim,
          border: `1px solid rgba(215,38,56,0.25)`, borderRadius: "12px",
          display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <p style={{ fontFamily: "var(--font-cormorant)", fontSize: "1.2rem", fontStyle: "italic", color: C.text, margin: 0 }}>
              Want to collaborate with briefs like {brand.name}?
            </p>
            <p style={{ ...mono, color: C.muted, fontSize: "8px", marginTop: "4px" }}>
              {brand.openCampaigns.length} sample brief{brand.openCampaigns.length !== 1 ? "s" : ""} · {isSignedIn ? "Open Creator Hub" : "Sign in to Connect"}
            </p>
          </div>
          <Link href={actionHref} className="vize-cta-btn"
            style={{ display: "inline-flex", alignItems: "center", padding: "11px 24px",
              background: `linear-gradient(135deg, ${C.crimson} 0%, #98111E 100%)`,
              border: `1px solid ${C.crimson}`, borderRadius: "8px", textDecoration: "none",
              ...mono, fontSize: "9px", color: "#fff",
              boxShadow: "0 4px 16px rgba(215,38,56,0.25)", transition: "all 180ms ease" }}>
            {isSignedIn ? "Open Creator Hub →" : "Sign in to Apply →"}
          </Link>
        </div>
      </main>
    </div>
  );
}
