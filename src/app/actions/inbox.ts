"use server";
/**
 * app/actions/inbox.ts — Vize · Creator Inbound Inbox Actions
 * ─────────────────────────────────────────────────────────────────────────────
 * Two state transitions driven by the Creator from the inbox triage view:
 *
 *   acceptProposal(connectionId)
 *     PENDING → ACCEPTED
 *     Redirects creator into the Deal Room at /deal-room/{connectionId}
 *
 *   declineProposal(connectionId)
 *     PENDING → REJECTED
 *     Revalidates the inbox — card disappears from the list
 *
 * AUTHORIZATION MODEL (both actions):
 *   The session user must be the Creator whose creatorProfile is attached
 *   to this Connection. Brands cannot manipulate proposal responses.
 *
 * SCHEMA PATH:
 *   Connection → creatorProfile → userId === session.user.id
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { redirect }       from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth }           from "@/auth";
import { prisma }         from "@/lib/prisma";

// ── Return types ──────────────────────────────────────────────────────────────

export interface InboxActionError {
  success: false;
  code:
    | "UNAUTHORIZED"
    | "FORBIDDEN"
    | "NOT_FOUND"
    | "INVALID_STATE"
    | "DB_ERROR";
  message: string;
}

export type InboxActionResult = { success: true } | InboxActionError;

// ── Shared: load + verify ownership ──────────────────────────────────────────

async function loadAndVerify(
  connectionId:  string,
  sessionUserId: string,
  requireStatus: "PENDING" | null = "PENDING",
): Promise<{ connection: { id: string; status: string } } | InboxActionError> {
  const connection = await prisma.connection.findUnique({
    where:  { id: connectionId },
    select: {
      id:     true,
      status: true,
      creatorProfile: {
        select: { userId: true },
      },
    },
  });

  if (!connection) {
    return { success: false, code: "NOT_FOUND", message: "Connection not found." };
  }

  // Only the Creator linked to this Connection may respond to proposals
  if (connection.creatorProfile.userId !== sessionUserId) {
    return {
      success: false,
      code:    "FORBIDDEN",
      message: "Only the creator linked to this proposal may accept or decline it.",
    };
  }

  if (requireStatus && connection.status !== requireStatus) {
    return {
      success: false,
      code:    "INVALID_STATE",
      message: `Proposal is "${connection.status}" — action only valid on PENDING proposals.`,
    };
  }

  return { connection: { id: connection.id, status: connection.status } };
}

// ── acceptProposal ────────────────────────────────────────────────────────────

/**
 * Creator accepts a PENDING proposal.
 *
 * State transition: PENDING → ACCEPTED
 *
 * On success: injects a ChatRoom (if none exists), revalidates the inbox,
 * and redirects the creator directly into /deal-room/{connectionId}.
 *
 * Note: redirect() throws internally in Next.js — it must NOT be inside
 * a try/catch. The DB work is done first, then redirect() is called.
 */
export async function acceptProposal(connectionId: string): Promise<InboxActionError | never> {
  // ── Auth ────────────────────────────────────────────────────────────────────
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, code: "UNAUTHORIZED", message: "Authentication required." };
  }

  // ── Verify ──────────────────────────────────────────────────────────────────
  const verified = await loadAndVerify(connectionId, session.user.id, "PENDING");
  if ("success" in verified && !verified.success) return verified as InboxActionError;

  // ── Fetch brand user ID for ChatRoom creation ─────────────────────────────
  const full = await prisma.connection.findUnique({
    where:  { id: connectionId },
    select: {
      brandStrategy: {
        select: {
          user: { select: { id: true } },
        },
      },
    },
  });

  if (!full) {
    return { success: false, code: "NOT_FOUND", message: "Connection data unavailable." };
  }

  const brandUserId   = full.brandStrategy.user.id;
  const creatorUserId = session.user.id;

  // ── DB transaction: accept + ensure ChatRoom exists ───────────────────────
  try {
    await prisma.$transaction(async (tx) => {
      // 1. Flip status to ACCEPTED
      await tx.connection.update({
        where: { id: connectionId },
        data:  { status: "ACCEPTED" },
      });

      // 2. Create the ChatRoom (1:1) if it doesn't exist yet
      //    upsert avoids duplicate-key errors on double-submit
      await tx.chatRoom.upsert({
        where:  { connectionId },
        update: {},   // already exists — no-op
        create: {
          connectionId,
          startupId:  brandUserId,
          creatorId:  creatorUserId,
        },
      });

      // 3. Inject a SYSTEM_EVENT into the new ChatRoom
      const chatRoom = await tx.chatRoom.findUnique({
        where:  { connectionId },
        select: { id: true },
      });

      if (chatRoom) {
        await tx.message.create({
          data: {
            chatRoomId: chatRoom.id,
            senderId:   creatorUserId,
            content:    "Proposal accepted. Deal Room is now open.",
            type:       "SYSTEM_EVENT",
            isRead:     true,
          },
        });
      }
    });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error.";
    console.error("[acceptProposal] DB_ERROR:", message);
    return { success: false, code: "DB_ERROR", message: `Could not accept proposal: ${message}` };
  }

  // ── Revalidate then redirect ───────────────────────────────────────────────
  revalidatePath("/dashboard/creator");
  revalidatePath(`/deal-room/${connectionId}`);

  // redirect() throws a special Next.js error — must be OUTSIDE try/catch
  redirect(`/deal-room/${connectionId}`);
}

// ── declineProposal ───────────────────────────────────────────────────────────

/**
 * Creator declines a PENDING proposal.
 *
 * State transition: PENDING → REJECTED
 *
 * Card disappears from the inbox on the next render.
 */
export async function declineProposal(connectionId: string): Promise<InboxActionResult> {
  // ── Auth ────────────────────────────────────────────────────────────────────
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, code: "UNAUTHORIZED", message: "Authentication required." };
  }

  // ── Verify ──────────────────────────────────────────────────────────────────
  const verified = await loadAndVerify(connectionId, session.user.id, "PENDING");
  if ("success" in verified && !verified.success) return verified as InboxActionError;

  // ── Mutation ─────────────────────────────────────────────────────────────────
  try {
    await prisma.connection.update({
      where: { id: connectionId },
      data:  { status: "REJECTED" },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error.";
    console.error("[declineProposal] DB_ERROR:", message);
    return { success: false, code: "DB_ERROR", message: `Could not decline proposal: ${message}` };
  }

  // ── Revalidate ────────────────────────────────────────────────────────────
  revalidatePath("/dashboard/creator");

  console.log(
    `[declineProposal] ✓ Connection=${connectionId} → REJECTED ` +
    `creator=${session.user.id}`
  );

  return { success: true };
}
