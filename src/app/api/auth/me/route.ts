/**
 * app/api/auth/me/route.ts
 * ──────────────────────────────────────────────────
 * GET /api/auth/me
 * Returns the current user's role + whether they have set up a profile.
 * Used by /auth/post-google to decide whether to show the role picker.
 */

import { NextResponse }  from "next/server";
import { auth }          from "@/auth";
import { prisma }        from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: {
      id:              true,
      role:            true,
      brandStrategies: { select: { id: true }, take: 1 },
      creatorProfile:  { select: { id: true } },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const hasProfile =
    user.brandStrategies.length > 0 || user.creatorProfile !== null;

  return NextResponse.json({
    role:       user.role,
    hasProfile,
    dashboard:
      user.role === "CREATOR"
        ? "/dashboard/creator"
        : "/dashboard/startup",
  });
}
