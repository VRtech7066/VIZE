"use client";
/**
 * app/auth/post-google/page.tsx
 * ─────────────────────────────────────────────────────────
 * Onboarding handoff page after Google OAuth.
 *
 * Logic:
 *  • Calls /api/auth/me to check if the user already has a profile.
 *  • If they DO → skip to their dashboard (returning user).
 *  • If they DON'T → show role picker (new user).
 * ─────────────────────────────────────────────────────────
 */

import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Role = "FOUNDER" | "CREATOR";

export default function PostGooglePage() {
  const { data: session, status } = useSession();
  const router  = useRouter();
  const [role, setRole]       = useState<Role>("FOUNDER");
  const [loading, setLoading]  = useState(false);
  const [checking, setChecking] = useState(true);

  // Check if the user already has a profile → skip picker if so
  useEffect(() => {
    if (status === "loading") return;
    if (!session) { router.replace("/auth/signin"); return; }

    (async () => {
      try {
        const res  = await fetch("/api/auth/me");
        const data = await res.json();

        if (data.hasProfile) {
          // Returning user — send them straight to their dashboard
          router.replace(data.dashboard);
        } else {
          // New user — show the role picker
          setChecking(false);
        }
      } catch {
        // Fallback: show picker
        setChecking(false);
      }
    })();
  }, [session, status, router]);

  const handleContinue = async () => {
    setLoading(true);
    const res  = await fetch("/api/auth/set-role", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ role }),
    });
    const data = await res.json();
    if (res.ok) {
      router.push(data.dashboard);
    } else {
      setLoading(false);
      alert(data.error ?? "Something went wrong. Please try again.");
    }
  };

  /* ── Loading spinner ── */
  if (checking || status === "loading") {
    return (
      <div className="min-h-screen bg-[#080810] flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
          className="w-10 h-10 rounded-full border-2 border-violet-500/30 border-t-violet-400"
        />
      </div>
    );
  }

  /* ── Role picker ── */
  return (
    <div className="min-h-screen bg-[#080810] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient blobs */}
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-violet-700/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-indigo-600/8 blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm"
      >
        {/* Logo + greeting */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-[0_0_24px_rgba(124,58,237,0.4)]">
              <span className="text-white text-sm font-bold">V</span>
            </div>
            <span className="text-white font-bold text-xl tracking-tight">Vize</span>
          </div>

          {session?.user?.image && (
            <motion.img
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1,   opacity: 1 }}
              transition={{ delay: 0.2 }}
              src={session.user.image}
              alt={session.user.name ?? ""}
              className="w-14 h-14 rounded-full border-2 border-violet-500/40 mx-auto mb-3 shadow-[0_0_20px_rgba(124,58,237,0.3)]"
            />
          )}

          <h1 className="text-2xl font-bold text-white">
            Welcome, {session?.user?.name?.split(" ")[0]}! 👋
          </h1>
          <p className="text-white/40 text-sm mt-1">
            One last step — tell us who you are.
          </p>
        </div>

        {/* Card */}
        <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-2xl p-8">
          <p className="text-[11px] text-white/35 uppercase tracking-[0.2em] mb-4 text-center">
            I am joining as…
          </p>

          <div className="grid grid-cols-2 gap-3 mb-6">
            {(["FOUNDER", "CREATOR"] as Role[]).map((r) => (
              <motion.button
                key={r}
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setRole(r)}
                className={`flex flex-col items-center gap-2 py-5 rounded-2xl border transition-all ${
                  role === r
                    ? "bg-violet-500/20 border-violet-400/50 text-white shadow-[0_0_24px_rgba(124,58,237,0.25)]"
                    : "bg-white/[0.03] border-white/8 text-white/40 hover:text-white/70"
                }`}
              >
                <span className="text-3xl">{r === "FOUNDER" ? "🏢" : "🎨"}</span>
                <div className="text-center">
                  <p className="text-sm font-semibold">
                    {r === "FOUNDER" ? "Brand" : "Creator"}
                  </p>
                  <p className="text-[10px] text-white/30 mt-0.5">
                    {r === "FOUNDER" ? "Hire creators" : "Get hired"}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleContinue}
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-sm font-semibold transition-all shadow-[0_0_24px_rgba(124,58,237,0.35)] disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Setting up your account…
              </span>
            ) : (
              `Enter as ${role === "FOUNDER" ? "Brand" : "Creator"} ✦`
            )}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
