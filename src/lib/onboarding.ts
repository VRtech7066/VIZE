/**
 * lib/onboarding.ts — Vize · Server-Only Onboarding Gate Helper
 * ─────────────────────────────────────────────────────────────────────────────
 * Strictly server-side: uses NextAuth (`@/auth`) and Prisma (`@/lib/prisma`).
 * Never import this file from Client Components — use `@/lib/roles` instead.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  computeOnboardingCompleted,
  getDashboardForRole,
  isBrandRole,
  isCreatorRole,
} from "@/lib/roles";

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
