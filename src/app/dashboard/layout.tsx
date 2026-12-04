/**
 * app/dashboard/layout.tsx
 * Protected layout — all /dashboard/* routes.
 * Design: Warm graphite canvas · Glassmorphic nav · Crimson accent discipline.
 */
"use client";

import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Plus_Jakarta_Sans, Cormorant_Garamond } from "next/font/google";
import { VizeLogo } from "@/components/ui/vize-logo";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["300","400","500","600"], variable: "--font-jakarta", display: "swap" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["300","400","600"], style: ["normal","italic"], variable: "--font-cormorant", display: "swap" });

const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" as const } },
  exit:    { opacity: 0, y: -10, transition: { duration: 0.25, ease: "easeIn" as const } },
};

const C = {
  canvas:    "#0d0d12",
  surface:   "rgba(255,255,255,0.045)",
  surfaceHi: "rgba(255,255,255,0.08)",
  border:    "rgba(255,255,255,0.09)",
  borderHi:  "rgba(255,255,255,0.16)",
  text:      "#f4f4f5",
  muted:     "#71717a",
  sub:       "#a1a1aa",
  crimson:   "#D72638",
  crimsonDim:"rgba(215,38,56,0.12)",
} as const;

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router   = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef  = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      const target = pathname ? `?callbackUrl=${encodeURIComponent(pathname)}` : "";
      router.replace(`/auth/signin${target}`);
    }
  }, [status, router, pathname]);

  // Close dropdown on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (status === "loading") {
    return (
      <div className={`${jakarta.variable} ${cormorant.variable} min-h-screen flex items-center justify-center`}
           style={{ backgroundColor: C.canvas }}>
        <div className="w-7 h-7 rounded-full border-[1.5px] animate-spin"
             style={{ borderColor: "rgba(215,38,56,0.15)", borderTopColor: C.crimson }} />
      </div>
    );
  }

  const role    = (session?.user as any)?.role ?? "—";
  const name    = session?.user?.name ?? "User";
  const email   = session?.user?.email ?? "";
  const initial = name[0]?.toUpperCase() ?? "U";

  const navLinks = [
    { label: "Brand Studio", href: "/dashboard/startup"          },
    { label: "Creator Hub",  href: "/dashboard/creator"          },
    { label: "Deal Room",    href: "/dashboard/deal-room/overview"},
  ];

  return (
    <div className={`${jakarta.variable} ${cormorant.variable} relative min-h-screen`}
         style={{ backgroundColor: C.canvas, fontFamily: "var(--font-jakarta)" }}>

      {/* ── Atmospheric background layers ── */}
      {/* Warm crimson radial — top right */}
      <div aria-hidden className="pointer-events-none fixed top-0 right-0 z-0"
           style={{ width: "700px", height: "700px",
             background: "radial-gradient(ellipse at 85% 5%, rgba(215,38,56,0.09) 0%, transparent 60%)" }} />
      {/* Cool blue-purple radial — bottom left */}
      <div aria-hidden className="pointer-events-none fixed bottom-0 left-0 z-0"
           style={{ width: "500px", height: "500px",
             background: "radial-gradient(ellipse at 10% 95%, rgba(99,102,241,0.06) 0%, transparent 60%)" }} />
      {/* Warm amber radial — top left, very faint */}
      <div aria-hidden className="pointer-events-none fixed top-0 left-0 z-0"
           style={{ width: "400px", height: "400px",
             background: "radial-gradient(ellipse at 5% 5%, rgba(245,158,11,0.04) 0%, transparent 60%)" }} />

      {/* Film grain */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-[0.022]"
           style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
             backgroundSize: "200px 200px" }} />

      {/* ── Glassmorphic nav ── */}
      <nav className="relative z-20 flex items-center justify-between px-8"
           style={{ borderBottom: `1px solid ${C.border}`, backgroundColor: "rgba(13,13,18,0.82)",
             backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)", height: "60px" }}>

        {/* Logo */}
        <Link href="/"
              className="hover:opacity-85 transition-opacity duration-200"
              style={{ textDecoration: "none" }}>
          <VizeLogo size={22} variant="blush" showWordmark />
        </Link>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(({ label, href }) => {
            const active = pathname === href || (href !== "/dashboard/deal-room/overview" && pathname.startsWith(href));
            return (
              <Link key={href} href={href}
                    style={{ fontFamily: "var(--font-jakarta)", fontSize: "11px", letterSpacing: "0.18em",
                      textTransform: "uppercase", fontWeight: active ? 600 : 400,
                      color: active ? C.text : C.muted, textDecoration: "none",
                      padding: "6px 14px", borderRadius: "6px",
                      backgroundColor: active ? C.surfaceHi : "transparent",
                      borderBottom: active ? `2px solid ${C.crimson}` : "2px solid transparent",
                      transition: "all 180ms ease" }}
                    onMouseEnter={(e) => { if (!active) { const el = e.currentTarget as HTMLElement; el.style.color = C.text; el.style.backgroundColor = C.surface; } }}
                    onMouseLeave={(e) => { if (!active) { const el = e.currentTarget as HTMLElement; el.style.color = C.muted; el.style.backgroundColor = "transparent"; } }}>
                {label}
              </Link>
            );
          })}
        </div>

        {/* User chip + avatar dropdown */}
        <div className="flex items-center gap-3" ref={menuRef} style={{ position: "relative" }}>
          <span className="hidden sm:block"
                style={{ fontFamily: "var(--font-jakarta)", fontSize: "9px", letterSpacing: "0.20em",
                  textTransform: "uppercase", color: C.muted, padding: "3px 8px",
                  border: `1px solid ${C.border}`, borderRadius: "4px", backgroundColor: C.surface }}>
            {role}
          </span>

          {/* Clickable avatar */}
          <button onClick={() => setMenuOpen(!menuOpen)} aria-label="User menu"
                  style={{ width: 32, height: 32, borderRadius: "50%", border: "none",
                    background: `linear-gradient(135deg, ${C.crimson} 0%, #98111E 100%)`,
                    color: "#fff", fontFamily: "var(--font-jakarta)", fontSize: "12px",
                    fontWeight: 600, flexShrink: 0, cursor: "pointer",
                    boxShadow: menuOpen ? `0 0 0 2px ${C.canvas}, 0 0 0 4px rgba(215,38,56,0.50)` : `0 0 0 2px ${C.canvas}, 0 0 0 3px rgba(215,38,56,0.30)`,
                    transition: "box-shadow 180ms" }}>
            {initial}
          </button>

          {/* Dropdown menu */}
          {menuOpen && (
            <div style={{ position: "absolute", top: "calc(100% + 10px)", right: 0, width: "220px",
              backgroundColor: "#18181b", border: `1px solid ${C.borderHi}`, borderRadius: "10px",
              boxShadow: "0 8px 32px rgba(0,0,0,0.55)", overflow: "hidden", zIndex: 50 }}>
              {/* User info */}
              <div style={{ padding: "14px 16px", borderBottom: `1px solid ${C.border}` }}>
                <p style={{ fontFamily: "var(--font-jakarta)", fontSize: "13px", fontWeight: 600, color: C.text, margin: 0 }}>{name}</p>
                <p style={{ fontFamily: "var(--font-jakarta)", fontSize: "11px", color: C.muted, margin: "2px 0 0" }}>{email}</p>
              </div>
              {/* Menu items */}
              {[
                { label: "Edit Profile",    href: "/settings/profile" },
                { label: "Creator Hub",     href: "/dashboard/creator" },
                { label: "Brand Studio",    href: "/dashboard/startup" },
              ].map(({ label, href }) => (
                <Link key={href} href={href} onClick={() => setMenuOpen(false)}
                      style={{ display: "block", padding: "10px 16px", fontFamily: "var(--font-jakarta)",
                        fontSize: "12px", color: C.sub, textDecoration: "none", transition: "all 150ms" }}
                      onMouseEnter={(e) => { const el = e.currentTarget as HTMLElement; el.style.color = C.text; el.style.backgroundColor = C.surface; }}
                      onMouseLeave={(e) => { const el = e.currentTarget as HTMLElement; el.style.color = C.sub; el.style.backgroundColor = "transparent"; }}>
                  {label}
                </Link>
              ))}
              <div style={{ height: "1px", backgroundColor: C.border }} />
              <button onClick={() => { setMenuOpen(false); router.push("/api/auth/signout"); }}
                      style={{ display: "block", width: "100%", textAlign: "left", padding: "10px 16px",
                        fontFamily: "var(--font-jakarta)", fontSize: "12px", color: "#f87171",
                        background: "none", border: "none", cursor: "pointer", transition: "background 150ms" }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(248,113,113,0.08)"; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}>
                Sign Out
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Page content */}
      <AnimatePresence mode="wait">
        <motion.main key={pathname} variants={pageVariants} initial="initial" animate="animate" exit="exit"
                     className="relative z-10 container mx-auto px-6 py-12">
          {children}
        </motion.main>
      </AnimatePresence>
    </div>
  );
}
