"use client";
/**
 * app/auth/layout.tsx — v5 Cinematic Split
 * ─────────────────────────────────────────────────────────────────
 * The signup/signin pages now own their full-bleed 50/50 split-screen
 * layout. This layout is a bare minimum passthrough — just font vars.
 * ─────────────────────────────────────────────────────────────────
 */

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontFamily: "var(--font-jakarta)" }}>
      {children}
    </div>
  );
}
