"use server";
/**
 * app/actions/chat.ts — Vize · Deal Room Event Log
 * ─────────────────────────────────────────────────────────────────────────────
 * Schema mapping (real entities, not prompt aliases):
 *   "dealId"   in the user-facing API → chatRoomId in the database
 *   "senderId"                        → User.id of the message author
 *
 * Architecture:
 *   ChatRoom (1) ──→ Message[] (the event log)
 *
 * The three action types:
 *   sendDealMessage       — human TEXT message, fully sanitized
 *   injectSystemEvent     — server-authored lifecycle event (SYSTEM_EVENT)
 *   broadcastMilestone    — deliverable state change (MILESTONE_UPDATE)
 *
 * Only sendDealMessage runs through sanitizeMessage(). The other two are
 * server-authored and bypass the sanitizer by design.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { revalidatePath } from "next/cache";
import { auth }           from "@/auth";
import { prisma }         from "@/lib/prisma";
import { sanitizeMessage } from "@/lib/sanitizer";

// ── Return types ──────────────────────────────────────────────────────────────

export interface ChatActionSuccess {
  success:   true;
  messageId: string;
}

export interface ChatActionError {
  success: false;
  code:    "UNAUTHORIZED" | "FORBIDDEN" | "NOT_FOUND" | "DB_ERROR" | "EMPTY_MESSAGE";
  message: string;
}

export type ChatActionResult = ChatActionSuccess | ChatActionError;

// ── sendDealMessage ───────────────────────────────────────────────────────────

/**
 * Intercepts raw user input, sanitizes it through the 3-pass regex engine,
 * persists the cleaned message, and revalidates the Deal Room path.
 *
 * Public API name uses "dealId" to match the Term Sheet's URL language;
 * internally this maps to ChatRoom.id in the Prisma schema.
 *
 * @param dealId     ChatRoom.id — the Deal Room this message belongs to
 * @param senderId   User.id of the authenticated sender (verified server-side)
 * @param rawContent The unprocessed string from the client text field
 */
export async function sendDealMessage(
  dealId:     string,
  senderId:   string,
  rawContent: string,
): Promise<ChatActionResult> {

  // ── 0. Input validation ─────────────────────────────────────────────────
  if (!dealId || !senderId || !rawContent?.trim()) {
    return {
      success: false,
      code:    "EMPTY_MESSAGE",
      message: "Message content cannot be empty.",
    };
  }

  // ── 0b. Auth guard — re-verify session server-side ───────────────────────
  // Never trust senderId coming from the client alone.
  const session = await auth();
  if (!session?.user?.id) {
    return {
      success: false,
      code:    "UNAUTHORIZED",
      message: "You must be signed in to send a message.",
    };
  }

  // Enforce that the authenticated user matches the declared senderId.
  if (session.user.id !== senderId) {
    return {
      success: false,
      code:    "FORBIDDEN",
      message: "Sender identity mismatch. Request rejected.",
    };
  }

  // ── 0c. Verify the ChatRoom exists and the sender is a participant ────────
  const chatRoom = await prisma.chatRoom.findUnique({
    where:  { id: dealId },
    select: { id: true, startupId: true, creatorId: true },
  });

  if (!chatRoom) {
    return {
      success: false,
      code:    "NOT_FOUND",
      message: "Deal Room not found.",
    };
  }

  const isParticipant =
    chatRoom.startupId === senderId || chatRoom.creatorId === senderId;

  if (!isParticipant) {
    return {
      success: false,
      code:    "FORBIDDEN",
      message: "You are not a participant in this Deal Room.",
    };
  }

  // ── STEP A: THE SANITIZER — strip all contact / platform leakage ──────────
  const sanitizedContent = sanitizeMessage(rawContent);

  // Edge case: sanitization may reduce the message to empty (e.g. a message
  // that was ONLY an email address). Reject silently rather than persisting
  // an empty string.
  if (!sanitizedContent.trim()) {
    return {
      success: false,
      code:    "EMPTY_MESSAGE",
      message: "Message was empty after contact information was removed.",
    };
  }

  // ── STEP B: PERSIST to the database ──────────────────────────────────────
  try {
    const newMessage = await prisma.message.create({
      data: {
        chatRoomId: dealId,         // maps to ChatRoom.id
        senderId:   senderId,
        content:    sanitizedContent,
        type:       "TEXT",         // human-authored — always TEXT
        isRead:     false,
      },
      select: { id: true },
    });

    // ── STEP C: REVALIDATE — push new state to the client ──────────────────
    // The Deal Room page URL uses query params: /dashboard/deal-room
    // Revalidate the layout path so any server component reading messages
    // gets the fresh row without a full page reload.
    revalidatePath("/dashboard/deal-room");

    return { success: true, messageId: newMessage.id };

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown database error.";
    console.error("[sendDealMessage] DB_ERROR:", message);
    return {
      success: false,
      code:    "DB_ERROR",
      message: `Failed to send message: ${message}`,
    };
  }
}

// ── injectSystemEvent ─────────────────────────────────────────────────────────

/**
 * Writes a server-authored SYSTEM_EVENT message to the event log.
 * Used for automated lifecycle events: "Contract signed", "Escrow funded", etc.
 * NOT sanitized — content is 100% server-controlled.
 *
 * @param chatRoomId  The target ChatRoom
 * @param content     The system message text (e.g. "Deal accepted by Brand")
 * @param systemUserId The User.id representing the platform (admin/bot user)
 */
export async function injectSystemEvent(
  chatRoomId:   string,
  content:      string,
  systemUserId: string,
): Promise<ChatActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, code: "UNAUTHORIZED", message: "Authentication required." };
  }

  if (!chatRoomId || !content?.trim()) {
    return { success: false, code: "EMPTY_MESSAGE", message: "System event content is required." };
  }

  try {
    const msg = await prisma.message.create({
      data: {
        chatRoomId,
        senderId: systemUserId,
        content:  content.trim(),
        type:     "SYSTEM_EVENT",
        isRead:   true,   // System events are pre-marked as read
      },
      select: { id: true },
    });

    revalidatePath("/dashboard/deal-room");

    return { success: true, messageId: msg.id };

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error.";
    console.error("[injectSystemEvent] DB_ERROR:", message);
    return { success: false, code: "DB_ERROR", message };
  }
}

// ── broadcastMilestone ────────────────────────────────────────────────────────

/**
 * Broadcasts a MILESTONE_UPDATE to the event log when a Deliverable changes state.
 * Also server-authored — bypasses sanitizer.
 *
 * @param chatRoomId     The target ChatRoom
 * @param milestoneText  Human-readable milestone description (e.g. "Draft 1 approved")
 * @param systemUserId   The User.id of the platform system user
 */
export async function broadcastMilestone(
  chatRoomId:    string,
  milestoneText: string,
  systemUserId:  string,
): Promise<ChatActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, code: "UNAUTHORIZED", message: "Authentication required." };
  }

  if (!chatRoomId || !milestoneText?.trim()) {
    return { success: false, code: "EMPTY_MESSAGE", message: "Milestone text is required." };
  }

  try {
    const msg = await prisma.message.create({
      data: {
        chatRoomId,
        senderId: systemUserId,
        content:  milestoneText.trim(),
        type:     "MILESTONE_UPDATE",
        isRead:   true,
      },
      select: { id: true },
    });

    revalidatePath("/dashboard/deal-room");

    return { success: true, messageId: msg.id };

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error.";
    console.error("[broadcastMilestone] DB_ERROR:", message);
    return { success: false, code: "DB_ERROR", message };
  }
}

// ── getChatMessages ────────────────────────────────────────────────────────────

/**
 * Read-only helper — fetches the full event log for a Deal Room, newest last.
 * Used by Server Components to hydrate the chat UI without a Client fetch.
 */
export async function getChatMessages(chatRoomId: string) {
  const session = await auth();
  if (!session?.user?.id) return [];

  return prisma.message.findMany({
    where:   { chatRoomId },
    orderBy: { createdAt: "asc" },
    select: {
      id:        true,
      content:   true,
      type:      true,
      isRead:    true,
      createdAt: true,
      senderId:  true,
      sender:    {
        select: {
          id:    true,
          name:  true,
          image: true,
          role:  true,
        },
      },
    },
  });
}
