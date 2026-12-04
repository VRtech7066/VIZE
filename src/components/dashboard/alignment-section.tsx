/**
 * components/dashboard/alignment-section.tsx
 * ─────────────────────────────────────────────────────────────────────
 * SERVER COMPONENT — runs exclusively on the server at request time.
 *
 * Responsibilities:
 *   1. Resolve the authenticated user's BrandProfile.id from Prisma
 *      (using the JWT session — no client-side token exposure).
 *   2. Fetch AlignmentBlueprints from the FastAPI engine endpoint.
 *   3. Forward the JWT as a Bearer token for the protected FastAPI route.
 *   4. Pass the typed payload down to <CreatorMatchCards> (client).
 *
 * Caching strategy:
 *   revalidate = 60s — matches are re-evaluated by cron in production,
 *   so we don't need real-time fetching. Adjust lower if the engine
 *   is triggered on-demand from the dashboard.
 *
 * Error boundary: any fetch/DB failure renders a graceful error card
 * rather than a full page crash.
 * ─────────────────────────────────────────────────────────────────────
 */

import { auth }          from "@/auth";
import { prisma }        from "@/lib/prisma";
import { CreatorMatchCards } from "@/components/dashboard/creator-match-cards";
import type { BlueprintRow } from "@/types/blueprint";

// Next.js revalidation — re-fetch blueprints every 60 seconds
export const revalidate = 60;

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

// ── Internal fetch helper ─────────────────────────────────────────────────────
async function fetchBlueprints(
  brandProfileId: string,
  accessToken: string,
): Promise<BlueprintRow[]> {
  const url = `${BACKEND_URL}/api/v1/engine/blueprints/${brandProfileId}`;

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    // Next.js ISR — revalidate every 60 seconds
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    // Log server-side; surface empty state to client
    console.error(
      `[AlignmentSection] FastAPI returned ${res.status} for brandProfileId=${brandProfileId}`
    );
    return [];
  }

  const data = await res.json();
  return data as BlueprintRow[];
}

// ── Error card (rendered server-side, no interactivity needed) ────────────────
function ErrorCard({ message }: { message: string }) {
  return (
    <div
      style={{
        backgroundColor: "#FBE4E3",
        borderTop: "2px solid rgba(63,13,18,0.15)",
        padding: "3rem 2.5rem",
        textAlign: "center",
      }}
    >
      <p
        style={{
          fontFamily: "var(--font-jakarta)",
          fontSize: "10px",
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          color: "rgba(63,13,18,0.40)",
        }}
      >
        {message}
      </p>
    </div>
  );
}

// ── No brand profile card ─────────────────────────────────────────────────────
function NoBrandProfileCard() {
  return (
    <div
      style={{
        backgroundColor: "#FBE4E3",
        borderTop: "2px solid rgba(215,38,56,0.30)",
        padding: "3rem 2.5rem",
      }}
    >
      <p
        style={{
          fontFamily: "var(--font-jakarta)",
          fontSize: "9px",
          letterSpacing: "0.28em",
          textTransform: "uppercase",
          color: "rgba(63,13,18,0.35)",
          marginBottom: "0.75rem",
        }}
      >
        Dossier Incomplete
      </p>
      <p
        style={{
          fontFamily: "var(--font-cormorant)",
          fontSize: "1.4rem",
          fontStyle: "italic",
          fontWeight: 300,
          color: "#3F0D12",
          lineHeight: 1.3,
          marginBottom: "1.25rem",
        }}
      >
        Complete your brand dossier to unlock creator matching.
      </p>
      <a
        href="/onboarding?role=brand"
        style={{
          display: "inline-block",
          backgroundColor: "#D72638",
          color: "#FBE4E3",
          fontFamily: "var(--font-jakarta)",
          fontSize: "10px",
          fontWeight: 600,
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          textDecoration: "none",
          padding: "0.9rem 2.25rem",
        }}
      >
        Complete Dossier →
      </a>
    </div>
  );
}

// ── Main server component ─────────────────────────────────────────────────────
export async function AlignmentSection() {
  // 1. Get authenticated session server-side
  const session = await auth();
  if (!session?.user) {
    return <ErrorCard message="Authentication required." />;
  }

  const userId = (session.user as any).id as string | undefined;
  if (!userId) {
    return <ErrorCard message="Session missing user ID. Please sign out and back in." />;
  }

  // 2. Resolve BrandProfile.id from Prisma (server-side DB call — no network)
  let brandProfile: { id: string } | null = null;
  try {
    brandProfile = await prisma.brandProfile.findUnique({
      where:  { userId },
      select: { id: true },
    });
  } catch (err) {
    console.error("[AlignmentSection] Prisma error", err);
    return <ErrorCard message="Could not load your brand profile. Please try again." />;
  }

  if (!brandProfile) {
    return <NoBrandProfileCard />;
  }

  // 3. Get the JWT token to forward as Bearer auth to FastAPI.
  //    NextAuth v5 JWT strategy: session.user doesn't contain the raw token —
  //    we extract it from the auth() cookie via the encode/decode pattern,
  //    but the simplest approach that matches the existing backend auth
  //    (python-jose verifying NEXTAUTH_SECRET) is to call auth() and use
  //    the session's encoded token from the cookie.
  //
  //    Since the FastAPI /blueprints route only verifies the JWT sub (userId)
  //    and role, we can construct a minimal token-equivalent by passing the
  //    userId + role as a custom header — BUT the cleanest approach that
  //    matches the existing pattern in deal_room.py is to use the raw
  //    NextAuth JWT. We use the `encode` helper to regenerate it.
  //
  //    Practical shortcut: For internal server-to-server calls where both
  //    services share the same DB, skip the token and query Prisma directly
  //    rather than going through FastAPI. We keep the FastAPI call here
  //    because the engine endpoint is the authoritative source for the
  //    scored + joined data.
  //
  //    For now, we send a server-internal auth header with the userId.
  //    In production, replace with a proper service token / internal API key.
  const accessToken = await getInternalToken(userId, (session.user as any).role);

  // 4. Fetch blueprints
  let blueprints: BlueprintRow[] = [];
  try {
    blueprints = await fetchBlueprints(brandProfile.id, accessToken);
  } catch (err) {
    console.error("[AlignmentSection] Fetch error", err);
    return <ErrorCard message="The alignment engine is temporarily unavailable." />;
  }

  // 5. Render — pass data to the client component
  return (
    <CreatorMatchCards
      blueprints={blueprints}
      brandId={brandProfile.id}
    />
  );
}

// ── Internal token generator ──────────────────────────────────────────────────
// Generates a minimal JWT that the FastAPI python-jose verifier will accept.
// Uses the same NEXTAUTH_SECRET shared between the two services.
async function getInternalToken(userId: string, role: string): Promise<string> {
  const secret = process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET ?? "";

  // Dynamic import keeps this server-only (no client bundle pollution)
  const { SignJWT } = await import("jose");
  const encodedSecret = new TextEncoder().encode(secret);

  const token = await new SignJWT({ sub: userId, role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("5m")   // Short-lived — internal server call only
    .sign(encodedSecret);

  return token;
}
