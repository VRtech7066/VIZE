"use server";
/**
 * app/actions/review.ts — Vize · Review Studio State Machine
 * ─────────────────────────────────────────────────────────────────────────────
 * Drives the two terminal state transitions in the asset review flow:
 *
 *   approveDraft(connectionId)
 *     DRAFT_REVIEW → COMPLETED
 *     Injects SYSTEM_EVENT: "Draft Approved. Funds releasing to Creator."
 *
 *   requestRevision(connectionId, feedback)
 *     DRAFT_REVIEW → REVISION_REQUESTED
 *     Optionally clears draftAssetId (forces fresh upload on next cycle)
 *     Injects SYSTEM_EVENT: "Revision Requested."
 *     Injects TEXT message: <feedback> (so creator sees exact notes)
 *
 * AUTHORIZATION: Both actions are Brand-only. The session user must own the
 *   BrandProfile attached to the Connection via:
 *   Connection → BrandStrategy → User → BrandProfile
 *
 * SYSTEM EVENT SENDER: Both actions inject messages as the brand user
 *   (session.user.id) — there is no separate "bot" user in this schema.
 *   SYSTEM_EVENT type visually differentiates these from chat messages in the UI.
 *
 * SCHEMA PATH for event injection:
 *   Connection → ChatRoom (1:1 via connectionId) → Message[]
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { revalidatePath } from "next/cache";
import { auth }           from "@/auth";
import { prisma }         from "@/lib/prisma";
import { sanitizeMessage } from "@/lib/sanitizer";

// ── Return types ──────────────────────────────────────────────────────────────

export interface ReviewSuccess {
  success:      true;
  connectionId: string;
  newStatus:    "COMPLETED" | "REVISION_REQUESTED";
}

export interface ReviewError {
  success: false;
  code:
    | "UNAUTHORIZED"
    | "FORBIDDEN"
    | "NOT_FOUND"
    | "INVALID_STATE"
    | "FEEDBACK_EMPTY"
    | "DB_ERROR";
  message: string;
}

export type ReviewResult = ReviewSuccess | ReviewError;

// ── Shared: resolve & authorize Connection ─────────────────────────────────

interface ResolvedConnection {
  id:            string;
  status:        string;
  draftAssetId:  string | null;
  chatRoom:      { id: string } | null;
  brandUserId:   string;
  creatorUserId: string;
}

interface ResolveSuccess {
  ok:         true;
  connection: ResolvedConnection;
}

type ResolveResult = ResolveSuccess | ReviewError;

function isResolveSuccess(r: ResolveResult): r is ResolveSuccess {
  return (r as ResolveSuccess).ok === true;
}

/**
 * Fetches the Connection with all fields needed for both actions.
 * Verifies:
 *   1. Connection exists
 *   2. Session user owns the Brand attached via BrandStrategy → User
 *   3. Connection is in a reviewable state (DRAFT_REVIEW)
 */
async function resolveAndAuthorize(
  connectionId:  string,
  sessionUserId: string,
): Promise<ResolveResult> {
  const connection = await prisma.connection.findUnique({
    where:  { id: connectionId },
    select: {
      id:           true,
      status:       true,
      draftAssetId: true,
      chatRoom: {
        select: { id: true },
      },
      brandStrategy: {
        select: {
          user: { select: { id: true } },   // Brand's User.id
        },
      },
      creatorProfile: {
        select: {
          userId: true,                      // Creator's User.id
        },
      },
    },
  });

  if (!connection) {
    return { success: false, code: "NOT_FOUND", message: "Connection not found." };
  }

  const brandUserId    = connection.brandStrategy.user.id;
  const creatorUserId  = connection.creatorProfile.userId;

  // Only the Brand may perform review actions
  if (sessionUserId !== brandUserId) {
    return {
      success: false,
      code:    "FORBIDDEN",
      message: "Only the brand attached to this connection may approve or request revisions.",
    };
  }

  // Guard: must be in DRAFT_REVIEW to take action
  if (connection.status !== "DRAFT_REVIEW") {
    return {
      success: false,
      code:    "INVALID_STATE",
      message: `Action not permitted. Connection is currently "${connection.status}", expected "DRAFT_REVIEW".`,
    };
  }

  return {
    ok: true,
    connection: {
      id:            connection.id,
      status:        connection.status,
      draftAssetId:  connection.draftAssetId,
      chatRoom:      connection.chatRoom,
      brandUserId,
      creatorUserId,
    },
  };
}

// ── Shared: inject a message into the ChatRoom event log ──────────────────

async function injectMessage(
  chatRoomId: string,
  senderId:   string,
  content:    string,
  type:       "SYSTEM_EVENT" | "TEXT",
): Promise<void> {
  await prisma.message.create({
    data: {
      chatRoomId,
      senderId,
      content,
      type,
      isRead: type === "SYSTEM_EVENT",   // System events pre-marked read
    },
  });
}

// ── approveDraft ──────────────────────────────────────────────────────────────

/**
 * Brand approves the uploaded draft.
 *
 * State transition: DRAFT_REVIEW → COMPLETED
 *
 * Event log (into ChatRoom):
 *   SYSTEM_EVENT — "Draft Approved. Funds releasing to Creator."
 *
 * @param connectionId  Connection.id of the deal being approved
 */
export async function approveDraft(connectionId: string): Promise<ReviewResult> {

  // ── Auth ───────────────────────────────────────────────────────────────────
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, code: "UNAUTHORIZED", message: "Authentication required." };
  }

  // ── Resolve + authorize ────────────────────────────────────────────────────
  const resolved = await resolveAndAuthorize(connectionId, session.user.id);
  if (!isResolveSuccess(resolved)) return resolved;

  const { connection } = resolved;

  // ── Database transaction: status update + event log ────────────────────────
  try {
    await prisma.$transaction(async (tx) => {

      // 1. Flip status to COMPLETED
      await tx.connection.update({
        where: { id: connectionId },
        data:  { status: "COMPLETED" },
      });

      // 2. Inject SYSTEM_EVENT into the event log (if ChatRoom exists)
      if (connection.chatRoom) {
        await tx.message.create({
          data: {
            chatRoomId: connection.chatRoom.id,
            senderId:   session.user!.id as string,
            content:    "Draft Approved. Funds releasing to Creator.",
            type:       "SYSTEM_EVENT",
            isRead:     true,
          },
        });
      }
    });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown database error.";
    console.error("[approveDraft] DB_ERROR:", message);
    return { success: false, code: "DB_ERROR", message: `Approval failed: ${message}` };
  }

  // ── Revalidate the Deal Room UI ────────────────────────────────────────────
  revalidatePath(`/dashboard/deal-room/${connectionId}`);
  revalidatePath("/dashboard/deal-room");

  console.log(
    `[approveDraft] ✓ Connection=${connectionId} → COMPLETED ` +
    `brand=${session.user.id}`
  );

  return { success: true, connectionId, newStatus: "COMPLETED" };
}

// ── requestRevision ───────────────────────────────────────────────────────────

/**
 * Brand rejects the draft and sends structured feedback to the Creator.
 *
 * State transition: DRAFT_REVIEW → REVISION_REQUESTED
 * Clears draftAssetId so the creator is forced to upload fresh content.
 *
 * Event log (into ChatRoom, two messages):
 *   SYSTEM_EVENT — "Revision Requested."
 *   TEXT         — <sanitized feedback text>
 *
 * @param connectionId  Connection.id of the deal being reviewed
 * @param feedback      Brand's revision notes (sanitized before persisting)
 */
export async function requestRevision(
  connectionId: string,
  feedback:     string,
): Promise<ReviewResult> {

  // ── Auth ───────────────────────────────────────────────────────────────────
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, code: "UNAUTHORIZED", message: "Authentication required." };
  }

  // ── Validate feedback ──────────────────────────────────────────────────────
  const cleanFeedback = sanitizeMessage(feedback ?? "");
  if (!cleanFeedback.trim()) {
    return {
      success: false,
      code:    "FEEDBACK_EMPTY",
      message: "Revision feedback cannot be empty. Please describe the changes needed.",
    };
  }

  // ── Resolve + authorize ────────────────────────────────────────────────────
  const resolved = await resolveAndAuthorize(connectionId, session.user.id);
  if (!isResolveSuccess(resolved)) return resolved;

  const { connection } = resolved;

  // ── Database transaction: status update + event log ────────────────────────
  try {
    await prisma.$transaction(async (tx) => {

      // 1. Flip status to REVISION_REQUESTED, clear the draft asset
      //    so the creator must upload a fresh file for the next review cycle.
      await tx.connection.update({
        where: { id: connectionId },
        data: {
          status:       "REVISION_REQUESTED",
          draftAssetId: null,   // force re-upload — old file remains on disk for audit
        },
      });

      // 2. Inject event log messages (only if ChatRoom exists)
      if (connection.chatRoom) {
        const chatRoomId = connection.chatRoom.id;
        const senderId   = session.user!.id as string;

        // 2a. System event banner
        await tx.message.create({
          data: {
            chatRoomId,
            senderId,
            content: "Revision Requested.",
            type:    "SYSTEM_EVENT",
            isRead:  true,
          },
        });

        // 2b. Structured feedback as a TEXT message (already sanitized)
        await tx.message.create({
          data: {
            chatRoomId,
            senderId,
            content: cleanFeedback,
            type:    "TEXT",
            isRead:  false,
          },
        });
      }
    });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown database error.";
    console.error("[requestRevision] DB_ERROR:", message);
    return { success: false, code: "DB_ERROR", message: `Revision request failed: ${message}` };
  }

  // ── Revalidate the Deal Room UI ────────────────────────────────────────────
  revalidatePath(`/dashboard/deal-room/${connectionId}`);
  revalidatePath("/dashboard/deal-room");

  console.log(
    `[requestRevision] ✓ Connection=${connectionId} → REVISION_REQUESTED ` +
    `brand=${session.user.id}`
  );

  return { success: true, connectionId, newStatus: "REVISION_REQUESTED" };
}
