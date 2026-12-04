"use server";
/**
 * app/actions/onboarding.ts — Vize · Dossier Server Actions
 * ───────────────────────────────────────────────────────────────────
 * Secure server-side mutations called from /onboarding/page.tsx.
 *
 * Architecture notes:
 *   • JWT session (no PrismaAdapter) — userId comes from the client
 *     payload but is ALWAYS re-verified against the authenticated
 *     session to prevent spoofing.
 *   • CreatorProfile is created as a stub by /api/auth/register with
 *     placeholder defaults. Dossier answers are written via UPSERT
 *     so this action is safe to call whether or not the stub exists.
 *   • BrandProfile is new — no stub exists — so it uses CREATE with
 *     upsert conflict handling on userId.
 *   • Both actions update User.role to BRAND or CREATOR after the
 *     dossier write, ensuring the JWT callback picks up the new role
 *     on the next request.
 * ───────────────────────────────────────────────────────────────────
 */

import { auth }   from "@/auth";
import { prisma } from "@/lib/prisma";

// ── Payload types ─────────────────────────────────────────────────────────────

export interface BrandDossierPayload {
  aestheticNiche: string;   // Step 1 — single-select pill
  objective:      string;   // Step 2 — single-select pill
  budgetTier:     string;   // Step 3 — single-select pill
  brandName?:     string;   // Step 4 — text input
  website?:       string;   // Step 4 — text input
}

export interface CreatorDossierPayload {
  aestheticVibe:    string;   // Step 2 — single-select pill
  primaryPlatforms: string[]; // Step 3 — multi-select pills
  minimumRate:      string;   // Step 3 — single-select pill (budget floor)
  creatorName?:     string;   // Step 4 — text input (written to User.name)
  handle?:          string;   // Step 4 — stored as niche annotation
}

// ── Action result type ────────────────────────────────────────────────────────

export type DossierResult =
  | { success: true;  redirectTo: string }
  | { success: false; error: string };

// ── Brand dossier action ──────────────────────────────────────────────────────

export async function submitBrandDossier(
  payload: BrandDossierPayload
): Promise<DossierResult> {
  // 1. Authenticate — re-derive userId server-side from the JWT session.
  //    Never trust a userId sent from the client directly.
  const session = await auth();

  if (!session?.user) {
    return { success: false, error: "You must be signed in to continue." };
  }

  const userId = (session.user as any).id as string;
  if (!userId) {
    return { success: false, error: "Session is missing a user ID." };
  }

  // 2. Validate required dossier fields.
  if (!payload.aestheticNiche?.trim()) {
    return { success: false, error: "Please select your brand's aesthetic (Step 1)." };
  }
  if (!payload.objective?.trim()) {
    return { success: false, error: "Please select your campaign objective (Step 2)." };
  }
  if (!payload.budgetTier?.trim()) {
    return { success: false, error: "Please select your budget range (Step 3)." };
  }

  try {
    // 3. Write BrandProfile + update User.role in a single transaction.
    await prisma.$transaction(async (tx) => {
      // Upsert so re-submitting the dossier updates rather than errors.
      await tx.brandProfile.upsert({
        where:  { userId },
        create: {
          userId,
          aestheticNiche: payload.aestheticNiche.trim(),
          objective:      payload.objective.trim(),
          budgetTier:     payload.budgetTier.trim(),
          brandName:      payload.brandName?.trim() || null,
          website:        payload.website?.trim()   || null,
        },
        update: {
          aestheticNiche: payload.aestheticNiche.trim(),
          objective:      payload.objective.trim(),
          budgetTier:     payload.budgetTier.trim(),
          brandName:      payload.brandName?.trim() || null,
          website:        payload.website?.trim()   || null,
        },
      });

      // Update User.name if provided and update role to BRAND.
      await tx.user.update({
        where: { id: userId },
        data: {
          role: "BRAND",
          ...(payload.brandName?.trim()
            ? { name: payload.brandName.trim() }
            : {}),
        },
      });
    });

    return { success: true, redirectTo: "/dashboard/startup" };
  } catch (err: any) {
    console.error("[submitBrandDossier]", err);
    return {
      success: false,
      error: "Failed to save your dossier. Please try again.",
    };
  }
}

// ── Creator dossier action ────────────────────────────────────────────────────

export async function submitCreatorDossier(
  payload: CreatorDossierPayload
): Promise<DossierResult> {
  // 1. Authenticate server-side.
  const session = await auth();

  if (!session?.user) {
    return { success: false, error: "You must be signed in to continue." };
  }

  const userId = (session.user as any).id as string;
  if (!userId) {
    return { success: false, error: "Session is missing a user ID." };
  }

  // 2. Validate required dossier fields.
  if (!payload.aestheticVibe?.trim()) {
    return { success: false, error: "Please select your visual aesthetic (Step 2)." };
  }
  if (!payload.primaryPlatforms?.length) {
    return { success: false, error: "Please select at least one platform (Step 3)." };
  }

  try {
    // 3. Write CreatorProfile dossier fields + update User.role.
    //    The register route creates a stub profile with placeholder defaults.
    //    We upsert so this works whether or not the stub already exists.
    await prisma.$transaction(async (tx) => {
      await tx.creatorProfile.upsert({
        where:  { userId },
        create: {
          userId,
          // Preserve required stub fields with sensible defaults.
          niche:          payload.aestheticVibe.trim(),
          platforms:      payload.primaryPlatforms,
          followerCount:  0,
          engagementRate: 0,
          // Dossier-specific fields.
          aestheticVibe:    payload.aestheticVibe.trim(),
          primaryPlatforms: payload.primaryPlatforms,
          minimumRate:      payload.minimumRate?.trim() || null,
        },
        update: {
          aestheticVibe:    payload.aestheticVibe.trim(),
          primaryPlatforms: payload.primaryPlatforms,
          minimumRate:      payload.minimumRate?.trim() || null,
          // Keep niche + platforms in sync with the canonical dossier values.
          niche:     payload.aestheticVibe.trim(),
          platforms: payload.primaryPlatforms,
        },
      });

      // Update User role to CREATOR + optionally update name.
      await tx.user.update({
        where: { id: userId },
        data: {
          role: "CREATOR",
          ...(payload.creatorName?.trim()
            ? { name: payload.creatorName.trim() }
            : {}),
        },
      });
    });

    return { success: true, redirectTo: "/dashboard/creator" };
  } catch (err: any) {
    console.error("[submitCreatorDossier]", err);
    return {
      success: false,
      error: "Failed to save your dossier. Please try again.",
    };
  }
}
