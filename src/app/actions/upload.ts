"use server";
/**
 * app/actions/upload.ts — Vize · Secure Draft Ingestion Pipeline
 * ─────────────────────────────────────────────────────────────────────────────
 * STORAGE ARCHITECTURE:
 *   Files land in  <project-root>/storage/drafts/<uuid>.mp4
 *   This directory is OUTSIDE /public — never directly accessible by URL.
 *   All delivery is auth-gated through /api/assets/[assetId]/route.ts.
 *
 * SCHEMA MAPPING:
 *   connectionId  → Connection.id
 *   draftAssetId  → UUID filename (without extension) stored on Connection
 *   DRAFT_REVIEW  → new ConnectionStatus value signalling pending brand review
 *
 * AUTHORIZATION MODEL:
 *   Only the Creator linked to the Connection may upload. Brand is read-only
 *   at this stage (they receive the draft for review, they cannot write it).
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { revalidatePath }         from "next/cache";
import { randomUUID }             from "crypto";
import { writeFile, mkdir }       from "fs/promises";
import path                       from "path";
import { auth }                   from "@/auth";
import { prisma }                 from "@/lib/prisma";

// ── Storage root — private, never served from /public ─────────────────────
// process.cwd() resolves to the Next.js project root at runtime.
const STORAGE_ROOT = path.join(process.cwd(), "storage", "drafts");

// ── Allowed MIME types ─────────────────────────────────────────────────────
const ALLOWED_TYPES = new Set(["video/mp4", "video/quicktime", "video/webm"]);
const MAX_BYTES     = 500 * 1024 * 1024; // 500 MB hard ceiling

// ── Return types ──────────────────────────────────────────────────────────────

export interface UploadSuccess {
  success:     true;
  assetId:     string;   // UUID — used to build the /api/assets/[assetId] URL
  connectionId:string;
}

export interface UploadError {
  success: false;
  code:
    | "UNAUTHORIZED"
    | "FORBIDDEN"
    | "NOT_FOUND"
    | "INVALID_FILE"
    | "FILE_TOO_LARGE"
    | "DB_ERROR"
    | "IO_ERROR";
  message: string;
}

export type UploadResult = UploadSuccess | UploadError;

// ── uploadDraft ────────────────────────────────────────────────────────────────

/**
 * Ingests a creator's draft video from a FormData POST.
 *
 * Expected FormData fields:
 *   file         — Blob/File (.mp4 / .mov / .webm)
 *   connectionId — Connection.id that scopes this upload
 *
 * Authorization: The authenticated user must be the Creator linked to
 * the Connection. Brands cannot upload drafts.
 *
 * On success:
 *   1. File is written to storage/drafts/<uuid>.mp4
 *   2. Connection.draftAssetId = uuid
 *   3. Connection.status      = DRAFT_REVIEW
 *   4. revalidatePath fires to refresh the Deal Room UI
 */
export async function uploadDraft(formData: FormData): Promise<UploadResult> {

  // ── 0. Auth guard ─────────────────────────────────────────────────────────
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, code: "UNAUTHORIZED", message: "Authentication required." };
  }

  // ── 0b. Extract and validate FormData fields ──────────────────────────────
  const file         = formData.get("file");
  const connectionId = formData.get("connectionId");

  if (typeof connectionId !== "string" || !connectionId.trim()) {
    return { success: false, code: "INVALID_FILE", message: "connectionId is required." };
  }

  if (!(file instanceof Blob)) {
    return { success: false, code: "INVALID_FILE", message: "No valid file was uploaded." };
  }

  // ── 0c. MIME type validation ──────────────────────────────────────────────
  const mimeType = (file as File).type ?? "application/octet-stream";
  if (!ALLOWED_TYPES.has(mimeType)) {
    return {
      success: false,
      code:    "INVALID_FILE",
      message: `File type "${mimeType}" is not allowed. Upload MP4, MOV, or WebM.`,
    };
  }

  // ── 0d. Size guard ────────────────────────────────────────────────────────
  if (file.size > MAX_BYTES) {
    return {
      success: false,
      code:    "FILE_TOO_LARGE",
      message: `File exceeds the 500 MB limit (received ${(file.size / 1024 / 1024).toFixed(1)} MB).`,
    };
  }

  // ── 1. Fetch Connection and verify creator ownership ──────────────────────
  const connection = await prisma.connection.findUnique({
    where:  { id: connectionId },
    select: {
      id:     true,
      status: true,
      brandStrategy: {
        select: {
          id:     true,
          userId: true,   // Brand's User.id
        },
      },
      creatorProfile: {
        select: {
          id:     true,
          userId: true,   // Creator's User.id — must match session
        },
      },
    },
  });

  if (!connection) {
    return { success: false, code: "NOT_FOUND", message: "Connection not found." };
  }

  // AUTHORIZATION: Only the creator of this Connection may upload.
  if (connection.creatorProfile.userId !== session.user.id) {
    return {
      success: false,
      code:    "FORBIDDEN",
      message: "Only the creator linked to this connection may upload a draft.",
    };
  }

  // ── 2. STEP A — Prepare storage directory (idempotent) ───────────────────
  try {
    await mkdir(STORAGE_ROOT, { recursive: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown IO error.";
    console.error("[uploadDraft] mkdir failed:", msg);
    return { success: false, code: "IO_ERROR", message: `Storage init failed: ${msg}` };
  }

  // ── 2b. Generate a secure, unguessable UUID filename ─────────────────────
  // UUID v4 via Node crypto — cryptographically random, no sequential IDs.
  const assetId  = randomUUID();                      // e.g. "a1b2c3d4-..."
  const ext      = mimeType === "video/quicktime" ? "mov" : mimeType === "video/webm" ? "webm" : "mp4";
  const fileName = `${assetId}.${ext}`;
  const filePath = path.join(STORAGE_ROOT, fileName);

  // ── 2c. Write file buffer to disk ─────────────────────────────────────────
  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(filePath, buffer);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown IO error.";
    console.error("[uploadDraft] writeFile failed:", msg);
    return { success: false, code: "IO_ERROR", message: `File write failed: ${msg}` };
  }

  // ── 3. STEP B — State transition in the database ─────────────────────────
  // Atomically write the UUID and flip status to DRAFT_REVIEW.
  try {
    await prisma.connection.update({
      where: { id: connectionId },
      data: {
        draftAssetId: assetId,       // UUID only (no extension) — extension is derived at stream time
        status:       "DRAFT_REVIEW",
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown DB error.";
    console.error("[uploadDraft] prisma.connection.update failed:", msg);

    // Clean up the orphaned file so storage stays consistent.
    try {
      const { unlink } = await import("fs/promises");
      await unlink(filePath);
    } catch { /* best-effort cleanup, non-fatal */ }

    return { success: false, code: "DB_ERROR", message: `Database update failed: ${msg}` };
  }

  // ── 4. STEP C — Revalidate the Deal Room UI ───────────────────────────────
  revalidatePath("/dashboard/deal-room");

  console.log(
    `[uploadDraft] ✓ Draft uploaded: assetId=${assetId} ` +
    `connection=${connectionId} creator=${session.user.id}`
  );

  return { success: true, assetId, connectionId };
}
