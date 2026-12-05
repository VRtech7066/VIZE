/**
 * lib/roles.ts — Vize · Client-Safe Role & Onboarding Helpers
 * ─────────────────────────────────────────────────────────────────────────────
 * Pure TypeScript only — zero Prisma, pg, auth, or Node.js imports.
 * Safe to import from both Client Components ("use client") and Server code.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export function isBrandRole(role?: string | null): boolean {
  return role === "BRAND" || role === "FOUNDER";
}

export function isCreatorRole(role?: string | null): boolean {
  return role === "CREATOR";
}

export function getDashboardForRole(role?: string | null): string {
  return isCreatorRole(role) ? "/dashboard/creator" : "/dashboard/startup";
}

export interface OnboardingUserShape {
  role: string;
  brandProfile?: { id: string } | null;
  creatorProfile?: {
    id: string;
    niche: string;
    platforms: string[];
    followerCount: number;
  } | null;
}

/**
 * Determines whether a user has completed the 2-step onboarding flow.
 * Note: Legacy BrandStrategy stub rows ("Other") or CreatorProfile stubs
 * ("General", 0 followers, no platforms) do NOT count as completed.
 */
export function computeOnboardingCompleted(user: OnboardingUserShape): boolean {
  if (isCreatorRole(user.role)) {
    const cp = user.creatorProfile;
    if (!cp) return false;
    return cp.niche !== "General" || cp.platforms.length > 0 || cp.followerCount > 0;
  }

  if (isBrandRole(user.role)) {
    return Boolean(user.brandProfile);
  }

  if (user.role === "ADMIN") {
    return true;
  }

  return false;
}
