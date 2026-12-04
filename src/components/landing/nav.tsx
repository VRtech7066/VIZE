"use client";
/**
 * components/landing/nav.tsx — Edge-to-Edge Rebuild
 * Full-width transparent header. Left: pure serif VIZE wordmark.
 * Right: nav links + Get Started CTA, all pointer-events-auto.
 *
 * Routing:
 *   "For Brands"   → /brands   (active state derived from usePathname)
 *   "For Creators" → /creators (active state derived from usePathname)
 *   "Preview"      → /#preview  (anchor on homepage)
 */

import Link        from "next/link";
import { useState }     from "react";
import { usePathname }  from "next/navigation";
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
  weight: ["400", "500", "600"],
  variable: "--font-jakarta",
  display: "swap",
});

// ── Nav link definitions ───────────────────────────────────────────────────
// "For Brands" and "For Creators" are now real page routes.
// "Preview" keeps the homepage anchor.
const NAV_LINKS = [
  { href: "/brands",   label: "For Brands"   },
  { href: "/creators", label: "For Creators"  },
  { href: "/#preview", label: "Preview"       },
];

// ── LandingNav ────────────────────────────────────────────────────────────
export function LandingNav() {
  return (
    <header
      className={`${cormorant.variable} ${jakarta.variable} fixed top-0 left-0 w-full z-[1000] px-6 md:px-12 py-6 flex items-center justify-between pointer-events-auto`}
      style={{
        background:           "transparent",
        backdropFilter:       "none",
        WebkitBackdropFilter: "none",
        fontFamily:           "var(--font-jakarta)",
      }}
    >
      {/* ── Left: Geometric Vize monogram + serif wordmark ───────── */}
      <Link
        href="/"
        className="relative z-[1000] pointer-events-auto cursor-pointer hover:opacity-80 transition-opacity duration-300"
        style={{ textDecoration: "none" }}
      >
        <VizeLogo size={26} variant="blush" showWordmark />
      </Link>

      {/* ── Right: Nav links + CTA ─────────────────────────────────── */}
      {/*
       * pointer-events-auto + relative z-[1000] ensures clicks are never
       * swallowed by absolute-positioned hero layers beneath the header.
       */}
      <div className="flex items-center gap-x-8 relative z-[1000] pointer-events-auto">
        {/* Nav links — hidden on mobile */}
        <div className="hidden md:flex items-center gap-x-2">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.href} href={link.href} label={link.label} />
          ))}
        </div>

        {/* Get Started CTA */}
        <GetStartedButton />
      </div>
    </header>
  );
}

// ── NavLink — pathname-aware active state ─────────────────────────────────
function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();

  // Active = exact match on the pathname segment (ignores hash / query).
  // e.g. pathname "/brands" matches href "/brands" but not "/#preview".
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      className={[
        // Base layout
        "relative z-[1000] pointer-events-auto cursor-pointer",
        "px-4 py-1.5 rounded-md",
        "text-[13px] font-medium tracking-wide",
        "transition-all duration-200",
        // Active / inactive states
        isActive
          ? "border border-white text-white"
          : "text-[#FBE4E3]/50 hover:text-white",
      ].join(" ")}
      style={{ fontFamily: "var(--font-jakarta)", textDecoration: "none" }}
    >
      {label}
    </Link>
  );
}

// ── GetStartedButton ──────────────────────────────────────────────────────
function GetStartedButton() {
  const [hovered, setHovered] = useState(false);
  return (
    <Link
      href="/auth/signup"
      className="relative z-[1000] pointer-events-auto cursor-pointer px-5 py-2 text-[12px] font-semibold uppercase tracking-widest transition-all duration-200"
      style={{
        fontFamily:     "var(--font-jakarta)",
        background:     hovered
          ? "linear-gradient(135deg, #D72638 0%, #98111E 100%)"
          : "rgba(215,38,56,0.15)",
        color:          "#FBE4E3",
        border:         "1px solid rgba(215,38,56,0.40)",
        borderRadius:   0,
        textDecoration: "none",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      Get started
    </Link>
  );
}
