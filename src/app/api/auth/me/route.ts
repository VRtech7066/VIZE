/**
 * app/api/auth/me/route.ts
 * ──────────────────────────────────────────────────
 * GET /api/auth/me
 * Returns the current user's role, onboarding completion state,
 * and strict role-based dashboard path.
 */

import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  computeOnboardingCompleted,
  getDashboardForRole,
  isBrandRole,
  isCreatorRole,
} from "@/lib/onboarding";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: {
      id: true,
      role: true,
      name: true,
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

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const onboardingCompleted = computeOnboardingCompleted(user);

  return NextResponse.json({
    role: user.role,
    isBrand: isBrandRole(user.role),
    isCreator: isCreatorRole(user.role),
    hasProfile: onboardingCompleted,
    onboardingCompleted,
    dashboard: getDashboardForRole(user.role),
  });
}
