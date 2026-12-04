/**
 * app/403/page.tsx — Vize · Access Denied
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

export default function ForbiddenPage() {
  return (
    <div
      className={`${cormorant.variable} ${jakarta.variable} min-h-screen flex items-center justify-center px-6`}
      style={{
        backgroundColor: "#0d0d12",
        fontFamily: "var(--font-jakarta, ui-sans-serif)",
      }}
    >
      <div
        className="w-full max-w-md text-center"
        style={{
          backgroundColor: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "14px",
          padding: "3rem 2rem",
        }}
      >
        <div className="flex justify-center mb-6">
          <VizeLogo size={26} variant="blush" showWordmark={false} />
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
          403 · Access Denied
        </p>

        <h1
          style={{
            fontFamily: "var(--font-cormorant, ui-serif)",
            fontSize: "clamp(1.75rem, 4vw, 2.25rem)",
            fontWeight: 400,
            fontStyle: "italic",
            color: "#f4f4f5",
            lineHeight: 1.15,
            margin: "0 0 0.875rem",
          }}
        >
          Private Workspace
        </h1>

        <p
          style={{
            fontSize: "13px",
            lineHeight: 1.7,
            color: "#a1a1aa",
            margin: "0 0 2rem",
          }}
        >
          You are not a participant in this Deal Room or do not have permission
          to view this resource.
        </p>

        <div className="flex items-center justify-center gap-3">
          <Link
            href="/dashboard"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "10px 20px",
              borderRadius: "8px",
              backgroundColor: "#D72638",
              border: "1px solid #D72638",
              color: "#ffffff",
              fontSize: "11px",
              fontWeight: 600,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              textDecoration: "none",
            }}
          >
            Dashboard
          </Link>
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "10px 20px",
              borderRadius: "8px",
              backgroundColor: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.14)",
              color: "#f4f4f5",
              fontSize: "11px",
              fontWeight: 600,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              textDecoration: "none",
            }}
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
