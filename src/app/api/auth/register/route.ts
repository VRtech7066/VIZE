/**
 * app/api/auth/register/route.ts
 * ─────────────────────────────────────────────────────────────────
 * POST /api/auth/register
 * Creates a new User + BrandStrategy or CreatorProfile in Prisma.
 * Called by the signup page BEFORE NextAuth signIn().
 * ─────────────────────────────────────────────────────────────────
 */

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, password, role } = body as {
      name: string;
      email: string;
      password: string;
      role: "FOUNDER" | "CREATOR";
    };

    // ── Validation ──────────────────────────────────────────────
    if (!name?.trim() || !email?.trim() || !password || !role) {
      return NextResponse.json(
        { error: "All fields are required." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }

    if (!["FOUNDER", "CREATOR"].includes(role)) {
      return NextResponse.json({ error: "Invalid role." }, { status: 400 });
    }

    // ── Check for existing user ──────────────────────────────────
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    // ── Hash password ────────────────────────────────────────────
    const hashedPassword = await bcrypt.hash(password, 12);

    // ── Create User + Profile in a transaction ───────────────────
    const user = await prisma.$transaction(async (tx) => {
      // Create the base User
      const newUser = await tx.user.create({
        data: {
          name: name.trim(),
          email: email.toLowerCase().trim(),
          password: hashedPassword,
          role,
        },
      });

      // Create linked profile based on role
      if (role === "FOUNDER") {
        await tx.brandStrategy.create({
          data: {
            userId: newUser.id,
            brandName: name.trim(),
            industry: "Other",
            targetAudience: "",
            generatedJson: {},
            logoUrls: [],
          },
        });
      } else {
        await tx.creatorProfile.create({
          data: {
            userId:        newUser.id,
            niche:         "General",
            platforms:     [],
            followerCount: 0,
            engagementRate: 0,
          },
        });
      }

      return newUser;
    });

    return NextResponse.json(
      { id: user.id, email: user.email, role: user.role },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("[register]", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
