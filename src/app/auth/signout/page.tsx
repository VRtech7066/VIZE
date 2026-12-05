"use client";
/**
 * app/auth/signout/page.tsx — Vize · Editorial Sign-Out Experience
 * ─────────────────────────────────────────────────────────────────────────────
 * Matches the Vize homepage & dossier aesthetic:
 *   #3F0D12 Deep Bordeaux — backdrop & editorial void
 *   #FBE4E3 Soft Blush    — confirmation dossier surface
 *   #D72638 Crimson Silk  — primary Sign Out CTA & architectural diamond accents
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, LogOut } from "lucide-react";
import { VizeLogo } from "@/components/ui/vize-logo";
import { isBrandRole, isCreatorRole } from "@/lib/roles";

export default function SignOutPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const user = session?.user as
    | { name?: string | null; email?: string | null; role?: string | null }
    | undefined;

  const roleLabel = isBrandRole(user?.role)
    ? "Brand"
    : isCreatorRole(user?.role)
    ? "Creator"
    : user?.role ?? null;

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut({ callbackUrl: "/" });
  };

  const grainSvg = encodeURIComponent(
    `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <filter id="noiseFilter">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/>
      </filter>
      <rect width="100%" height="100%" filter="url(#noiseFilter)"/>
    </svg>`
  );

  return (
    <div
      className="relative min-h-screen flex flex-col overflow-hidden"
      style={{
        backgroundColor: "#3F0D12",
        fontFamily: "var(--font-jakarta, ui-sans-serif, system-ui)",
      }}
    >
      {/* ── Atmospheric backdrop layers ── */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage: "url('/luxury-office.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          opacity: 0.22,
          filter: "blur(3px)",
          transform: "scale(1.04)",
        }}
      />

      {/* Soft radial bordeaux/crimson studio lighting */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse at 20% 20%, rgba(215,38,56,0.14) 0%, transparent 55%), radial-gradient(ellipse at 85% 80%, rgba(15,3,5,0.65) 0%, transparent 60%)",
        }}
      />

      {/* Analog film grain texture */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          opacity: 0.035,
          mixBlendMode: "overlay",
          backgroundImage: `url("data:image/svg+xml,${grainSvg}")`,
          backgroundSize: "200px 200px",
          backgroundRepeat: "repeat",
        }}
      />

      {/* Fine architectural grid lines */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(251,228,227,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(251,228,227,0.035) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      {/* ── Top editorial header bar ── */}
      <header
        className="relative z-10 w-full px-6 md:px-12 py-6 flex items-center justify-between"
        style={{ borderBottom: "1px solid rgba(251,228,227,0.12)" }}
      >
        <Link href="/" style={{ textDecoration: "none" }}>
          <VizeLogo size={26} variant="blush" showWordmark />
        </Link>

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 transition-opacity hover:opacity-75"
          style={{
            fontSize: "10px",
            fontWeight: 600,
            letterSpacing: "0.24em",
            textTransform: "uppercase",
            color: "rgba(251,228,227,0.65)",
            textDecoration: "none",
          }}
        >
          <ArrowLeft size={13} strokeWidth={1.8} />
          Return to Workspace
        </Link>
      </header>

      {/* ── Main framed architectural split ── */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-5 py-12 md:py-16">
        <div
          className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2"
          style={{
            border: "1px solid rgba(251,228,227,0.16)",
            borderRadius: 0,
          }}
        >
          {/* ── Left panel: Bordeaux editorial studio frame ── */}
          <div
            className="relative hidden md:flex flex-col justify-between p-12 overflow-hidden"
            style={{
              borderRight: "1px solid rgba(251,228,227,0.12)",
              backgroundColor: "rgba(63,13,18,0.86)",
            }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage: "url('/luxury-office.jpg')",
                backgroundSize: "cover",
                backgroundPosition: "center",
                opacity: 0.16,
              }}
            />

            <div className="relative z-10 flex items-center justify-between">
              <span
                style={{
                  fontSize: "9px",
                  fontWeight: 700,
                  letterSpacing: "0.28em",
                  textTransform: "uppercase",
                  color: "rgba(251,228,227,0.45)",
                }}
              >
                Vize · The Nexus
              </span>
              <div
                aria-hidden
                style={{
                  width: "7px",
                  height: "7px",
                  backgroundColor: "#D72638",
                  transform: "rotate(45deg)",
                }}
              />
            </div>

            <div className="relative z-10 my-12">
              <div className="flex items-center gap-3 mb-5">
                <div
                  aria-hidden
                  style={{
                    width: "6px",
                    height: "6px",
                    backgroundColor: "#D72638",
                    transform: "rotate(45deg)",
                    flexShrink: 0,
                  }}
                />
                <div
                  aria-hidden
                  style={{
                    height: "1px",
                    width: "36px",
                    backgroundColor: "rgba(215,38,56,0.45)",
                  }}
                />
              </div>

              <p
                style={{
                  fontFamily: "var(--font-cormorant, ui-serif, Georgia, serif)",
                  fontSize: "clamp(1.65rem, 2.5vw, 2.2rem)",
                  fontWeight: 400,
                  fontStyle: "italic",
                  color: "#FBE4E3",
                  lineHeight: 1.25,
                  margin: 0,
                }}
              >
                Your Studio Awaits
                <br />
                Your Return.
              </p>
            </div>

            <div className="relative z-10 flex items-center justify-between pt-6" style={{ borderTop: "1px solid rgba(251,228,227,0.10)" }}>
              <span
                style={{
                  fontSize: "9px",
                  fontWeight: 600,
                  letterSpacing: "0.24em",
                  textTransform: "uppercase",
                  color: "rgba(251,228,227,0.42)",
                }}
              >
                Since 2026 · Zero Friction
              </span>
              <div
                aria-hidden
                style={{
                  width: "6px",
                  height: "6px",
                  border: "1px solid rgba(251,228,227,0.35)",
                  transform: "rotate(45deg)",
                }}
              />
            </div>
          </div>

          {/* ── Right panel: Soft Blush confirmation dossier ── */}
          <div
            className="flex flex-col justify-between p-8 sm:p-12"
            style={{
              backgroundColor: "#FBE4E3",
              color: "#3F0D12",
            }}
          >
            <div>
              {/* Top crimson diamond + eyebrow */}
              <div className="flex items-center gap-3 mb-6">
                <div
                  aria-hidden
                  style={{
                    width: "7px",
                    height: "7px",
                    backgroundColor: "#D72638",
                    transform: "rotate(45deg)",
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    fontSize: "9px",
                    fontWeight: 700,
                    letterSpacing: "0.28em",
                    textTransform: "uppercase",
                    color: "rgba(63,13,18,0.52)",
                  }}
                >
                  Session
                </span>
              </div>

              <h1
                style={{
                  fontFamily: "var(--font-cormorant, ui-serif, Georgia, serif)",
                  fontSize: "clamp(2.1rem, 4vw, 2.85rem)",
                  fontWeight: 400,
                  fontStyle: "italic",
                  color: "#3F0D12",
                  lineHeight: 1.08,
                  margin: "0 0 0.9rem",
                }}
              >
                Leaving the Studio.
              </h1>

              {status === "loading" ? (
                <p
                  style={{
                    fontSize: "13px",
                    lineHeight: 1.65,
                    color: "rgba(63,13,18,0.62)",
                    marginBottom: "2rem",
                  }}
                >
                  Checking your active session...
                </p>
              ) : status === "authenticated" && user ? (
                <>
                  <p
                    style={{
                      fontSize: "13px",
                      lineHeight: 1.65,
                      color: "rgba(63,13,18,0.68)",
                      marginBottom: "1.75rem",
                    }}
                  >
                    Confirm below to end your current session on this device. All
                    active Deal Rooms and drafts remain safely stored.
                  </p>

                  {/* Hairline-framed account summary */}
                  <div
                    style={{
                      padding: "1rem 1.25rem",
                      border: "1px solid rgba(63,13,18,0.18)",
                      backgroundColor: "rgba(63,13,18,0.03)",
                      marginBottom: "2.25rem",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        style={{
                          fontSize: "9px",
                          fontWeight: 700,
                          letterSpacing: "0.22em",
                          textTransform: "uppercase",
                          color: "rgba(63,13,18,0.48)",
                        }}
                      >
                        Signed In As
                      </span>
                      {roleLabel && (
                        <span
                          style={{
                            fontSize: "8px",
                            fontWeight: 700,
                            letterSpacing: "0.20em",
                            textTransform: "uppercase",
                            color: "#D72638",
                            border: "1px solid rgba(215,38,56,0.35)",
                            padding: "2px 7px",
                          }}
                        >
                          {roleLabel}
                        </span>
                      )}
                    </div>

                    {user.name && (
                      <p
                        style={{
                          fontFamily: "var(--font-cormorant, ui-serif, Georgia, serif)",
                          fontSize: "1.25rem",
                          fontWeight: 600,
                          color: "#3F0D12",
                          margin: "0 0 0.15rem",
                        }}
                      >
                        {user.name}
                      </p>
                    )}

                    {user.email && (
                      <p
                        style={{
                          fontSize: "12px",
                          color: "rgba(63,13,18,0.62)",
                          margin: 0,
                          wordBreak: "break-all",
                        }}
                      >
                        {user.email}
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <p
                  style={{
                    fontSize: "13px",
                    lineHeight: 1.65,
                    color: "rgba(63,13,18,0.68)",
                    marginBottom: "2.25rem",
                  }}
                >
                  You are already signed out of your Vize session.
                </p>
              )}
            </div>

            {/* ── Actions ── */}
            {status === "unauthenticated" ? (
              <div className="flex flex-col gap-3">
                <Link
                  href="/auth/signin"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "0.95rem 1.75rem",
                    backgroundColor: "#D72638",
                    color: "#FBE4E3",
                    border: "1px solid #D72638",
                    borderRadius: 0,
                    fontSize: "11px",
                    fontWeight: 700,
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                    textDecoration: "none",
                  }}
                >
                  Sign In
                </Link>
                <Link
                  href="/"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "0.95rem 1.75rem",
                    backgroundColor: "transparent",
                    color: "#3F0D12",
                    border: "1px solid rgba(63,13,18,0.28)",
                    borderRadius: 0,
                    fontSize: "11px",
                    fontWeight: 600,
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                    textDecoration: "none",
                  }}
                >
                  Return Home
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut || status === "loading"}
                  className="transition-colors duration-200 hover:bg-[#98111E] disabled:opacity-55"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.625rem",
                    width: "100%",
                    padding: "0.95rem 1.75rem",
                    backgroundColor: "#D72638",
                    color: "#FBE4E3",
                    border: "1px solid #D72638",
                    borderRadius: 0,
                    fontSize: "11px",
                    fontWeight: 700,
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                    cursor: signingOut || status === "loading" ? "not-allowed" : "pointer",
                  }}
                >
                  <LogOut size={14} strokeWidth={1.8} />
                  {signingOut ? "Signing out..." : "Sign Out"}
                </button>

                <button
                  type="button"
                  onClick={() => router.push("/dashboard")}
                  disabled={signingOut}
                  className="transition-colors duration-200 hover:bg-[#3F0D12]/5 disabled:opacity-50"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "100%",
                    padding: "0.95rem 1.75rem",
                    backgroundColor: "transparent",
                    color: "#3F0D12",
                    border: "1px solid rgba(63,13,18,0.28)",
                    borderRadius: 0,
                    fontSize: "11px",
                    fontWeight: 600,
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                    cursor: signingOut ? "not-allowed" : "pointer",
                  }}
                >
                  Stay Signed In
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
