"use client";
/**
 * app/auth/layout.tsx — v5 Cinematic Split
 * ─────────────────────────────────────────────────────────────────
 * The signup/signin pages now own their full-bleed 50/50 split-screen
 * layout. This layout is a bare minimum passthrough — just font vars.
 * ─────────────────────────────────────────────────────────────────
 */

import { Plus_Jakarta_Sans } from "next/font/google";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-jakarta",
  display: "swap",
});

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${jakarta.variable}`} style={{ fontFamily: "var(--font-jakarta)" }}>
      {children}
    </div>
  );
}
