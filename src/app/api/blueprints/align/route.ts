/**
 * app/api/blueprints/align/route.ts
 * ─────────────────────────────────────────────────────────────────────
 * POST /api/blueprints/align
 * Called by TermSheetActions when the brand accepts the match.
 *
 * Steps:
 *   1. Verify JWT session.
 *   2. Update AlignmentBlueprint.status = ALIGNED.
 *   3. Look up or create the ChatRoom for this pair (for the Deal Room [id] route).
 *   4. Return { roomId } so the client can redirect to /dashboard/deal-room/{roomId}.
 * ─────────────────────────────────────────────────────────────────────
 */
import { NextRequest, NextResponse } from "next/server";
import { auth }   from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  // 1. Auth
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as any).id as string;

  // 2. Parse body
  const { brandId, creatorId } = (await req.json()) as {
    brandId:   string;
    creatorId: string;
  };

  if (!brandId || !creatorId) {
    return NextResponse.json(
      { error: "brandId and creatorId are required." },
      { status: 400 }
    );
  }

  try {
    // 3. Verify the brand belongs to the calling user
    const brand = await prisma.brandProfile.findUnique({
      where:  { id: brandId },
      select: { userId: true },
    });

    if (!brand || brand.userId !== userId) {
      return NextResponse.json(
        { error: "You may only accept matches on your own brand profile." },
        { status: 403 }
      );
    }

    // 4. Update blueprint status to ALIGNED in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // 4a. Update AlignmentBlueprint
      await tx.alignmentBlueprint.update({
        where:  { brandId_creatorId: { brandId, creatorId } },
        data:   { status: "ALIGNED", updatedAt: new Date() },
      });

      // 4b. Resolve creatorProfile.userId for ChatRoom
      const creatorProfile = await tx.creatorProfile.findUnique({
        where:  { id: creatorId },
        select: { userId: true },
      });

      if (!creatorProfile) throw new Error("Creator profile not found.");

      // 4c. Find or create a Connection record (required by ChatRoom)
      //     We look for an existing Connection between any BrandStrategy
      //     owned by this brand's user and this creator. If none exists,
      //     we use a synthetic placeholder — in production, the brand would
      //     select a specific BrandStrategy to link here.
      let connection = await tx.connection.findFirst({
        where: {
          creatorProfileId: creatorId,
          brandStrategy: { userId },
        },
        select: { id: true },
      });

      if (!connection) {
        // Get or create the brand's first BrandStrategy as a placeholder
        const brandStrategy = await tx.brandStrategy.findFirst({
          where:  { userId },
          select: { id: true },
        });

        if (!brandStrategy) {
          // Create a minimal BrandStrategy stub so the ChatRoom can proceed
          const newStrategy = await tx.brandStrategy.create({
            data: {
              userId,
              brandName:      "Unnamed Brand",
              industry:       "Other",
              targetAudience: "",
              generatedJson:  {},
              logoUrls:       [],
            },
          });
          connection = await tx.connection.create({
            data: {
              brandStrategyId:  newStrategy.id,
              creatorProfileId: creatorId,
              status:           "ACCEPTED",
            },
            select: { id: true },
          });
        } else {
          // Upsert connection for existing strategy
          connection = await tx.connection.upsert({
            where: {
              brandStrategyId_creatorProfileId: {
                brandStrategyId:  brandStrategy.id,
                creatorProfileId: creatorId,
              },
            },
            create: {
              brandStrategyId:  brandStrategy.id,
              creatorProfileId: creatorId,
              status:           "ACCEPTED",
            },
            update: { status: "ACCEPTED", updatedAt: new Date() },
            select: { id: true },
          });
        }
      }

      // 4d. Find or create ChatRoom
      const chatRoom = await tx.chatRoom.upsert({
        where:  { connectionId: connection.id },
        create: {
          connectionId: connection.id,
          startupId:    userId,
          creatorId:    creatorProfile.userId,
        },
        update: {},   // Idempotent — don't overwrite existing room
        select: { id: true },
      });

      return { roomId: chatRoom.id };
    });

    return NextResponse.json({ roomId: result.roomId }, { status: 200 });
  } catch (err: any) {
    console.error("[blueprints/align]", err);
    return NextResponse.json(
      { error: "Failed to initialize partnership. Please try again." },
      { status: 500 }
    );
  }
}
