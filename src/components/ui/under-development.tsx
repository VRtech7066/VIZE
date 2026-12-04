/**
 * components/ui/under-development.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Unified dark-theme placeholder for features parked during the MVP build.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import Link from "next/link";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { VizeLogo } from "@/components/ui/vize-logo";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

interface UnderDevelopmentProps {
  feature?: string;
}

export function UnderDevelopment({ feature }: UnderDevelopmentProps) {
  const featureLabel = feature?.trim() || "This Module";

  return (
    <div
      className={`${cormorant.variable} ${jakarta.variable} relative min-h-screen flex items-center justify-center px-6 py-24`}
      style={{
        backgroundColor: "#0d0d12",
        fontFamily: "var(--font-jakarta, ui-sans-serif)",
      }}
    >
      {/* Subtle atmospheric glow */}
      <div
        aria-hidden
        className="pointer-events-none fixed top-0 right-0 z-0"
        style={{
          width: "560px",
          height: "560px",
          background:
            "radial-gradient(ellipse at 85% 10%, rgba(215,38,56,0.08) 0%, transparent 60%)",
        }}
      />

      <div
        className="relative z-10 w-full max-w-lg text-center"
        style={{
          backgroundColor: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "14px",
          padding: "3rem 2.25rem",
        }}
      >
        <div className="flex justify-center mb-6">
          <VizeLogo size={28} variant="blush" showWordmark={false} />
        </div>

        <p
          style={{
            fontSize: "9px",
            fontWeight: 700,
            letterSpacing: "0.26em",
            textTransform: "uppercase",
            color: "#D72638",
            marginBottom: "0.75rem",
          }}
        >
          Currently Under Development
        </p>

        <h1
          style={{
            fontFamily: "var(--font-cormorant, ui-serif)",
            fontSize: "clamp(1.85rem, 4vw, 2.5rem)",
            fontWeight: 400,
            fontStyle: "italic",
            color: "#f4f4f5",
            lineHeight: 1.15,
            margin: "0 0 1rem",
          }}
        >
          {featureLabel}
        </h1>

        <p
          style={{
            fontSize: "13px",
            lineHeight: 1.7,
            color: "#a1a1aa",
            maxWidth: "24rem",
            margin: "0 auto 2rem",
          }}
        >
          This module is scoped out of the live hackathon preview while we keep
          our core Brand–Creator Deal Room and draft review flow rock-solid.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "10px 22px",
              borderRadius: "8px",
              border: "1px solid rgba(255,255,255,0.14)",
              backgroundColor: "rgba(255,255,255,0.04)",
              color: "#f4f4f5",
              fontSize: "11px",
              fontWeight: 600,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              textDecoration: "none",
            }}
          >
            Return Home
          </Link>

          <Link
            href="/dashboard"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "10px 22px",
              borderRadius: "8px",
              border: "1px solid #D72638",
              backgroundColor: "#D72638",
              color: "#ffffff",
              fontSize: "11px",
              fontWeight: 600,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              textDecoration: "none",
            }}
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
