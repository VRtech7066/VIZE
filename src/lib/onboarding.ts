/**
 * lib/onboarding.ts — Vize · Role & Onboarding Gate Helpers
 * ─────────────────────────────────────────────────────────────────────────────
 * Single source of truth for:
 *   • Role normalization (BRAND / FOUNDER vs CREATOR)
 *   • Onboarding completion checks against Prisma User relations
 *   • Server-side gate helper for protected dashboard routes
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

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

export interface ServerUserGate {
  userId: string;
  role: string;
  isBrand: boolean;
  isCreator: boolean;
  onboardingCompleted: boolean;
  homeDashboard: string;
}

/**
 * Server-side auth + role + onboarding gate helper for App Router pages.
 */
export async function getServerUserGate(): Promise<ServerUserGate | null> {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) return null;

  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      role: true,
      brandProfile: { select: { id: true } },
      creatorProfile: {
        select: {
          id: true,
          niche: true,
          platforms: true,
          followerCount: true,
        },
      },
    },
  });

  if (!dbUser) return null;

  const isBrand = isBrandRole(dbUser.role);
  const isCreator = isCreatorRole(dbUser.role);
  const onboardingCompleted = computeOnboardingCompleted(dbUser);
  const homeDashboard = getDashboardForRole(dbUser.role);

  return {
    userId: dbUser.id,
    role: dbUser.role,
    isBrand,
    isCreator,
    onboardingCompleted,
    homeDashboard,
  };
}
