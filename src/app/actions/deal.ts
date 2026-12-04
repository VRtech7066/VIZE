"use server";
/**
 * app/actions/deal.ts — Vize · Deal Room Override Protocol
 * ─────────────────────────────────────────────────────────────────────────────
 * Schema mapping:
 *   brandId    → BrandProfile.id    (the brand-side actor)
 *   creatorId  → CreatorProfile.id  (the creator-side actor)
 *   campaignId → BrandStrategy.id   (the specific campaign brief driving this deal)
 *
 * The "Deal Room" in Vize is a Connection record (Phase 3) that gates a
 * ChatRoom (Phase 4). A Connection is uniquely constrained on
 * [brandStrategyId, creatorProfileId] — so a clean-slate override must:
 *
 *   Step A — PURGE  : deleteMany on Connection WHERE brandStrategyId +
 *                     creatorProfileId matches. Cascade rules in the schema
 *                     automatically destroy the linked ChatRoom, Messages,
 *                     Transactions, and Deliverables.
 *
 *   Step B — CREATE : A fresh Connection (PENDING) → then a fresh ChatRoom
 *                     linked to the new Connection. Both are created inside
 *                     a Prisma $transaction for atomicity.
 *
 *   Step C — ROUTE  : redirect() to /dashboard/deal-room?creator=&brand=
 *                     (the existing Term Sheet page expects these query params)
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { redirect }  from "next/navigation";
import { auth }      from "@/auth";
import { prisma }    from "@/lib/prisma";

// ── Types ─────────────────────────────────────────────────────────────────────

/** Returned when the action fails non-fatally (instead of throwing). */
export interface DealActionError {
  success:  false;
  code:     "UNAUTHORIZED" | "NOT_FOUND" | "DB_ERROR" | "VALIDATION_ERROR";
  message:  string;
}

/** Returned on a dry-run success path (no redirect — only used internally). */
export interface DealActionSuccess {
  success:     true;
  connectionId: string;
  chatRoomId:  string;
}

// ── forceCreateDealRoom ────────────────────────────────────────────────────────

/**
 * THE OVERRIDE PROTOCOL — Clean Slate Deal Room Initialization
 *
 * Deletes any prior Connection between a specific Brand + Creator + Campaign,
 * then creates a brand-new Connection and ChatRoom. Redirects the user into
 * the fresh Deal Room on success.
 *
 * @param brandId    BrandProfile.id   — the brand actor
 * @param creatorId  CreatorProfile.id — the creator actor
 * @param campaignId BrandStrategy.id  — the campaign brief driving the deal
 *
 * @throws {DealActionError} on validation, auth, or database failure
 */
export async function forceCreateDealRoom(
  brandId:    string,
  creatorId:  string,
  campaignId: string,
): Promise<DealActionError | never> {

  // ── 0. Validate inputs ──────────────────────────────────────────────────────
  if (!brandId || !creatorId || !campaignId) {
    return {
      success: false,
      code:    "VALIDATION_ERROR",
      message: "brandId, creatorId, and campaignId are all required.",
    };
  }

  // ── 0b. Auth guard — server action must be called by an authenticated user ──
  const session = await auth();
  if (!session?.user?.id) {
    return {
      success: false,
      code:    "UNAUTHORIZED",
      message: "You must be signed in to initialize a Deal Room.",
    };
  }

  // ── 0c. Verify the campaign (BrandStrategy) belongs to the BrandProfile ─────
  //  This prevents a bad actor from supplying an arbitrary campaignId.
  const campaign = await prisma.brandStrategy.findFirst({
    where: {
      id:   campaignId,
      // BrandStrategy is linked to User.id (not BrandProfile.id directly),
      // so we verify via the brand profile's userId relationship.
      user: {
        brandProfile: { id: brandId },
      },
    },
    select: { id: true },
  });

  if (!campaign) {
    return {
      success: false,
      code:    "NOT_FOUND",
      message: "Campaign not found or does not belong to the provided brand.",
    };
  }

  // ── 0d. Verify the CreatorProfile exists ────────────────────────────────────
  const creatorExists = await prisma.creatorProfile.findUnique({
    where:  { id: creatorId },
    select: { id: true, userId: true },
  });

  if (!creatorExists) {
    return {
      success: false,
      code:    "NOT_FOUND",
      message: "Creator profile not found.",
    };
  }

  // ── A + B: PURGE then CREATE — wrapped in $transaction for atomicity ─────────
  try {
    const result = await prisma.$transaction(async (tx) => {

      // ── STEP A: THE PURGE ─────────────────────────────────────────────────
      // Delete all existing Connections for this brand campaign ↔ creator pair.
      // Cascade: ChatRoom → Messages, Transaction, Deliverables → Assets, Revisions
      // are all destroyed automatically by the onDelete: Cascade foreign-key rules.
      const purged = await tx.connection.deleteMany({
        where: {
          brandStrategyId:  campaignId,
          creatorProfileId: creatorId,
        },
      });

      console.log(
        `[forceCreateDealRoom] Purged ${purged.count} existing Connection(s) ` +
        `for campaign=${campaignId} × creator=${creatorId}`
      );

      // ── STEP B: THE INITIALIZATION ────────────────────────────────────────
      // Create a pristine Connection (status: PENDING — maps to the "PROPOSED"
      // deal state the user requested; our schema uses ConnectionStatus enum).
      const newConnection = await tx.connection.create({
        data: {
          brandStrategyId:  campaignId,
          creatorProfileId: creatorId,
          status:           "PENDING",   // ← PROPOSED / clean-slate state
        },
        select: { id: true },
      });

      // Immediately scaffold the ChatRoom for the new Connection so the
      // deal-room UI has a room to render into.
      const newChatRoom = await tx.chatRoom.create({
        data: {
          connectionId: newConnection.id,
          startupId:    session.user!.id as string,  // Brand is the initiating party
          creatorId:    creatorExists.userId,
        },
        select: { id: true },
      });

      return { connectionId: newConnection.id, chatRoomId: newChatRoom.id };
    });

    console.log(
      `[forceCreateDealRoom] ✓ New Connection=${result.connectionId} ` +
      `ChatRoom=${result.chatRoomId} — routing to deal room.`
    );

    // ── STEP C: THE ROUTE ─────────────────────────────────────────────────────
    // Redirect to the existing Term Sheet / Deal Room page.
    // URL contract: /dashboard/deal-room?brand=<brandId>&creator=<creatorId>
    redirect(`/dashboard/deal-room?brand=${brandId}&creator=${creatorId}`);

  } catch (err: unknown) {

    // redirect() internally throws a special Next.js error — re-throw it so
    // the framework can handle the navigation correctly.
    if (isNextRedirectError(err)) throw err;

    // All other errors are database / timeout failures.
    const message =
      err instanceof Error ? err.message : "Unknown database error.";

    console.error("[forceCreateDealRoom] DB_ERROR:", message);

    return {
      success: false,
      code:    "DB_ERROR",
      message: `Deal Room initialization failed: ${message}`,
    };
  }
}

// ── getDealRoomConnection ──────────────────────────────────────────────────────

/**
 * Lightweight read — returns the active Connection + ChatRoom for a
 * brand/creator pair without mutating anything. Used by the Term Sheet
 * page server component to hydrate the room.
 */
export async function getDealRoomConnection(
  brandId:   string,
  creatorId: string,
): Promise<{ connectionId: string; chatRoomId: string } | DealActionError> {

  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, code: "UNAUTHORIZED", message: "Unauthenticated." };
  }

  try {
    // Find the most recently created Connection for this brand ↔ creator pair
    // across any campaign (useful when brandId is a BrandProfile.id and we
    // need to map through BrandStrategy).
    const connection = await prisma.connection.findFirst({
      where: {
        brandStrategy: {
          user: { brandProfile: { id: brandId } },
        },
        creatorProfileId: creatorId,
      },
      orderBy: { createdAt: "desc" },
      select:  {
        id:       true,
        chatRoom: { select: { id: true } },
      },
    });

    if (!connection || !connection.chatRoom) {
      return {
        success: false,
        code:    "NOT_FOUND",
        message: "No active Deal Room found for this pair.",
      };
    }

    return {
      connectionId: connection.id,
      chatRoomId:   connection.chatRoom.id,
    };

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error.";
    return { success: false, code: "DB_ERROR", message };
  }
}

// ── Utility ───────────────────────────────────────────────────────────────────

/**
 * Detect the special "NEXT_REDIRECT" error thrown by Next.js redirect().
 * Must be re-thrown so the framework handles navigation correctly.
 */
function isNextRedirectError(err: unknown): boolean {
  if (typeof err !== "object" || err === null || !("digest" in err)) return false;
  const digest = (err as { digest?: unknown }).digest;
  return typeof digest === "string" && digest.startsWith("NEXT_REDIRECT");
}
