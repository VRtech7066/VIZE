/**
 * app/api/auth/set-role/route.ts
 * ─────────────────────────────────────────────────────────
 * POST /api/auth/set-role
 * Called by /auth/post-google after Google OAuth.
 * Updates the user's role and creates BrandStrategy or CreatorProfile.
 * ─────────────────────────────────────────────────────────
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { role } = await req.json() as { role: "FOUNDER" | "CREATOR" };

  if (!["FOUNDER", "CREATOR"].includes(role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  const email = session.user.email;

  // Update role on user
  const user = await prisma.user.update({
    where: { email },
    data: { role },
  });

  // Create the linked profile if it doesn't exist yet
  if (role === "FOUNDER") {
    const existing = await prisma.brandStrategy.findFirst({
      where: { userId: user.id },
    });
    if (!existing) {
      await prisma.brandStrategy.create({
        data: {
          userId:         user.id,
          brandName:      user.name ?? "My Brand",
          industry:       "Other",
          targetAudience: "",
          generatedJson:  {},
          logoUrls:       [],
        },
      });
    }
  } else {
    const existing = await prisma.creatorProfile.findUnique({
      where: { userId: user.id },
    });
    if (!existing) {
      await prisma.creatorProfile.create({
        data: {
          userId:          user.id,
          niche:           "General",
          platforms:       [],
          followerCount:   0,
          engagementRate:  0,
        },
      });
    }
  }

  return NextResponse.json({ role, dashboard: role === "FOUNDER" ? "/dashboard/startup" : "/dashboard/creator" });
}
