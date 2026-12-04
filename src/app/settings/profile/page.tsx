/**
 * app/settings/profile/page.tsx — Vize · Profile Settings
 * ─────────────────────────────────────────────────────────────────────────────
 * Server Component — fetches the current user's profile data and passes it
 * to <ProfileForm> as initial values. No client-side fetching needed.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { redirect }   from "next/navigation";
import Link           from "next/link";
import { auth }       from "@/auth";
import { prisma }     from "@/lib/prisma";
import { ProfileForm } from "@/components/settings/ProfileForm";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";

export const dynamic = "force-dynamic";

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

// ── Style tokens ──────────────────────────────────────────────────────────────
const T = {
  canvas:  "#0d0d12",
  text:    "#f4f4f5",
  sub:     "#a1a1aa",
  muted:   "#71717a",
  border:  "rgba(255,255,255,0.08)",
  borderHi:"rgba(255,255,255,0.14)",
  crimson: "#D72638",
} as const;

const mono: React.CSSProperties = {
  fontFamily:    "var(--font-jakarta, ui-sans-serif)",
  fontSize:      "9px",
  fontWeight:    700,
  letterSpacing: "0.24em",
  textTransform: "uppercase" as const,
};

export default async function ProfileSettingsPage() {
  // ── Auth ────────────────────────────────────────────────────────────────────
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/signin?callbackUrl=/settings/profile");

  // ── Fetch full user record ─────────────────────────────────────────────────
  const user = await prisma.user.findUnique({
    where:  { id: session.user.id },
    select: {
      id:    true,
      name:  true,
      email: true,
      image: true,
      bio:   true,
      role:  true,
    },
  });

  if (!user) redirect("/auth/signin");

  const displayName = user.name ?? user.email ?? "Vize User";
  const roleLabel   = user.role === "CREATOR" ? "Creator"
                    : user.role === "BRAND"    ? "Brand"
                    : user.role === "FOUNDER"  ? "Brand / Founder"
                    : user.role === "ADMIN"    ? "Admin"
                    : user.role;

  return (
    <div
      className={`${cormorant.variable} ${jakarta.variable} min-h-screen`}
      style={{
        backgroundColor: T.canvas,
        fontFamily:      "var(--font-jakarta)",
        padding:         "2.5rem 1.5rem 4rem",
      }}
    >
      <div style={{ maxWidth: "40rem", margin: "0 auto" }}>

        {/* ── Top back bar ─────────────────────────────────────────────── */}
        <div style={{ marginBottom: "2rem" }}>
          <Link
            href="/dashboard"
            style={{
              ...mono,
              fontSize:       "9px",
              color:          T.sub,
              textDecoration: "none",
              display:        "inline-flex",
              alignItems:     "center",
              gap:            "0.4rem",
              padding:        "6px 12px",
              border:         `1px solid ${T.border}`,
              borderRadius:   "6px",
              backgroundColor:"rgba(255,255,255,0.03)",
            }}
          >
            ← Back to Dashboard
          </Link>
        </div>

        {/* ── Page header ──────────────────────────────────────────────── */}
        <div style={{ marginBottom: "2.5rem" }}>
          <p style={{ ...mono, color: T.muted, marginBottom: "0.5rem", fontSize: "8px" }}>
            Settings
          </p>
          <h1
            style={{
              fontFamily:  "var(--font-cormorant)",
              fontSize:    "clamp(1.75rem, 4vw, 2.25rem)",
              fontWeight:  400,
              fontStyle:   "italic",
              color:       T.text,
              lineHeight:  1.15,
              margin:      0,
            }}
          >
            Profile
          </h1>
        </div>

        {/* ── Divider ──────────────────────────────────────────────────── */}
        <div style={{ height: "1px", backgroundColor: T.border, marginBottom: "2.5rem" }} aria-hidden />

        {/* ── Profile form — client island ──────────────────────────────── */}
        <ProfileForm
          initialBio={user.bio}
          initialAvatarUrl={user.image}
          displayName={displayName}
          role={roleLabel}
        />

        {/* ── Footer note ───────────────────────────────────────────────── */}
        <div style={{ marginTop: "3rem", paddingTop: "1.5rem", borderTop: `1px solid ${T.border}` }}>
          <p style={{
            fontFamily:  "var(--font-jakarta)",
            fontSize:    "11px",
            color:       T.muted,
            lineHeight:  1.6,
          }}>
            Your bio is visible to the other party in a Deal Room after acceptance.
            Contact details and external links are automatically removed.
          </p>
        </div>

      </div>
    </div>
  );
}
