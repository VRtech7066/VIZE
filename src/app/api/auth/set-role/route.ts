/**
 * app/api/auth/set-role/route.ts
 * ─────────────────────────────────────────────────────────
 * POST /api/auth/set-role
 * Called by the 2-step onboarding flow (/onboarding & /auth/post-google).
 * Persists the user's exclusive role (BRAND or CREATOR) and their full
 * role-specific profile + requirements to Prisma.
 * ─────────────────────────────────────────────────────────
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

interface BrandSetupPayload {
  brandName: string;
  industry: string;
  website?: string;
  budgetTier: string;
  requirements: string;
}

interface CreatorSetupPayload {
  displayName: string;
  handle: string;
  niche: string;
  primaryPlatform: string;
  followerCount: number;
  engagementRate: number;
  bio?: string;
}

interface SetRoleBody {
  role: "BRAND" | "CREATOR" | "FOUNDER";
  brand?: BrandSetupPayload;
  creator?: CreatorSetupPayload;
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: SetRoleBody;
  try {
    body = (await req.json()) as SetRoleBody;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const rawRole = body.role;
  if (!["BRAND", "FOUNDER", "CREATOR"].includes(rawRole)) {
    return NextResponse.json({ error: "Invalid role." }, { status: 400 });
  }

  const normalizedRole = rawRole === "CREATOR" ? "CREATOR" : "BRAND";
  const email = session.user.email;

  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true },
  });

  if (!existingUser) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  if (normalizedRole === "BRAND") {
    const b = body.brand;
    const brandName = b?.brandName?.trim() ?? "";
    const industry = b?.industry?.trim() ?? "";
    const budgetTier = b?.budgetTier?.trim() ?? "";
    const requirements = b?.requirements?.trim() ?? "";
    const website = b?.website?.trim() || null;

    if (!brandName) {
      return NextResponse.json({ error: "Brand name is required." }, { status: 400 });
    }
    if (!industry) {
      return NextResponse.json({ error: "Industry / category is required." }, { status: 400 });
    }
    if (!budgetTier) {
      return NextResponse.json({ error: "Target budget range is required." }, { status: 400 });
    }
    if (!requirements) {
      return NextResponse.json(
        { error: "Campaign requirements / goals are required." },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: existingUser.id },
        data: {
          role: "BRAND",
          name: brandName,
        },
      });

      await tx.brandProfile.upsert({
        where: { userId: existingUser.id },
        create: {
          userId: existingUser.id,
          brandName,
          aestheticNiche: industry,
          website,
          budgetTier,
          objective: requirements,
        },
        update: {
          brandName,
          aestheticNiche: industry,
          website,
          budgetTier,
          objective: requirements,
        },
      });

      const existingStrategy = await tx.brandStrategy.findFirst({
        where: { userId: existingUser.id },
        select: { id: true },
      });

      const strategyJson = {
        objective: requirements,
        budgetTier,
        website: website ?? "",
      };

      if (existingStrategy) {
        await tx.brandStrategy.update({
          where: { id: existingStrategy.id },
          data: {
            brandName,
            industry,
            targetAudience: requirements,
            generatedJson: strategyJson,
          },
        });
      } else {
        await tx.brandStrategy.create({
          data: {
            userId: existingUser.id,
            brandName,
            industry,
            targetAudience: requirements,
            generatedJson: strategyJson,
            logoUrls: [],
          },
        });
      }
    });

    return NextResponse.json({
      role: "BRAND",
      onboardingCompleted: true,
      dashboard: "/dashboard/startup",
    });
  }

  // CREATOR validation & write
  const c = body.creator;
  const displayName = c?.displayName?.trim() ?? "";
  const handle = c?.handle?.trim() ?? "";
  const niche = c?.niche?.trim() ?? "";
  const primaryPlatform = c?.primaryPlatform?.trim() ?? "";
  const followerCount = Number(c?.followerCount ?? 0);
  const engagementRate = Number(c?.engagementRate ?? 0);
  const bio = c?.bio?.trim();

  if (!displayName) {
    return NextResponse.json({ error: "Display name is required." }, { status: 400 });
  }
  if (!handle) {
    return NextResponse.json({ error: "Primary handle is required." }, { status: 400 });
  }
  if (!niche) {
    return NextResponse.json({ error: "Primary niche is required." }, { status: 400 });
  }
  if (!primaryPlatform) {
    return NextResponse.json({ error: "Primary platform is required." }, { status: 400 });
  }
  if (!Number.isFinite(followerCount) || followerCount < 0) {
    return NextResponse.json({ error: "Follower count must be a valid non-negative number." }, { status: 400 });
  }
  if (!Number.isFinite(engagementRate) || engagementRate < 0 || engagementRate > 100) {
    return NextResponse.json(
      { error: "Engagement rate must be between 0 and 100." },
      { status: 400 }
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: existingUser.id },
      data: {
        role: "CREATOR",
        name: displayName,
        ...(bio !== undefined ? { bio: bio || null } : {}),
      },
    });

    await tx.creatorProfile.upsert({
      where: { userId: existingUser.id },
      create: {
        userId: existingUser.id,
        niche,
        platforms: [primaryPlatform],
        primaryPlatforms: [primaryPlatform],
        followerCount: Math.round(followerCount),
        engagementRate,
        aestheticVibe: handle,
      },
      update: {
        niche,
        platforms: [primaryPlatform],
        primaryPlatforms: [primaryPlatform],
        followerCount: Math.round(followerCount),
        engagementRate,
        aestheticVibe: handle,
      },
    });
  });

  return NextResponse.json({
    role: "CREATOR",
    onboardingCompleted: true,
    dashboard: "/dashboard/creator",
  });
}
