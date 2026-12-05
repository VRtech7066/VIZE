import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ── Externalize pg & Prisma pg adapter from webpack server/client bundles ─
  serverExternalPackages: ["pg", "@prisma/adapter-pg"],

  // ── Server-side environment vars available in API routes ──────────────────
  // BACKEND_URL is NOT prefixed with NEXT_PUBLIC_ intentionally:
  // it should never be exposed to the browser bundle.
  env: {
    BACKEND_URL: process.env.BACKEND_URL ?? "http://localhost:8000",
  },

  // ── External image hostnames (Google OAuth avatars, etc.) ─────────────────
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "*.vercel.app" },
    ],
  },

  // ── Upload route body size ─────────────────────────────────────────────────
  // The /api/upload route exports `export const config` that disables the
  // Next.js body parser (bodyParser: false) so we stream directly from
  // req.body. This is the recommended pattern for large file uploads.
  // No global limit change needed — the streaming route owns its own body.
  experimental: {
    serverActions: {
      // Allow Server Actions to handle payloads up to 512 MB
      bodySizeLimit: "512mb",
    },
  },
};

export default nextConfig;
