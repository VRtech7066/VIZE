"use server";
/**
 * app/actions/profile.ts — Vize · Profile Customization Actions
 * ─────────────────────────────────────────────────────────────────────────────
 * Two server actions powering the universal Settings > Profile page:
 *
 *   updateBio(formData)
 *     Sanitizes the bio text through the 3-pass regex engine (eliminates
 *     off-platform contact sharing), then writes to User.bio.
 *     Works for all roles — the bio lives on User, not BrandStrategy/CreatorProfile.
 *
 *   uploadAvatar(formData)
 *     Validates image MIME type (jpg/png/webp) and size (≤5 MB).
 *     Writes the file to public/avatars/<uuid>.<ext> — intentionally PUBLIC
 *     (unlike draft videos which live in private storage/drafts/).
 *     Updates User.image to /avatars/<uuid>.<ext>.
 *     Deletes the previous avatar file from disk (garbage collection).
 *
 * STORAGE NOTE:
 *   public/avatars/ is served at /avatars/<filename> by Next.js static serving.
 *   No auth gate needed — avatars are intentionally public-facing.
 *
 * SCHEMA:
 *   User.bio   String? @db.Text
 *   User.image String? (existing NextAuth field — reused for custom avatars)
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { revalidatePath }           from "next/cache";
import { randomUUID }               from "crypto";
import { writeFile, mkdir, unlink } from "fs/promises";
import path                         from "path";
import { auth }                     from "@/auth";
import { prisma }                   from "@/lib/prisma";
import { sanitizeMessage }          from "@/lib/sanitizer";

// ── Constants ─────────────────────────────────────────────────────────────────

const AVATAR_ROOT    = path.join(process.cwd(), "public", "avatars");
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;   // 5 MB
const MAX_BIO_CHARS    = 500;

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

// ── Return types ──────────────────────────────────────────────────────────────

export interface ProfileSuccess {
  success: true;
  message: string;
}

export interface ProfileError {
  success: false;
  code:
    | "UNAUTHORIZED"
    | "INVALID_INPUT"
    | "FILE_TOO_LARGE"
    | "INVALID_TYPE"
    | "IO_ERROR"
    | "DB_ERROR";
  message: string;
}

export type ProfileResult = ProfileSuccess | ProfileError;

// ── updateBio ─────────────────────────────────────────────────────────────────

/**
 * Sanitizes and saves the user's bio to User.bio.
 *
 * FormData fields:
 *   bio  — raw text (max 500 chars)
 *
 * The sanitizer strips all emails, phone numbers, and URLs before persisting.
 */
export async function updateBio(formData: FormData): Promise<ProfileResult> {
  // ── Auth ───────────────────────────────────────────────────────────────────
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, code: "UNAUTHORIZED", message: "Authentication required." };
  }

  // ── Extract + validate ─────────────────────────────────────────────────────
  const raw = (formData.get("bio") ?? "") as string;

  if (raw.length > MAX_BIO_CHARS) {
    return {
      success: false,
      code:    "INVALID_INPUT",
      message: `Bio must be ${MAX_BIO_CHARS} characters or fewer (got ${raw.length}).`,
    };
  }

  // ── Sanitize — strip contact info & URLs ──────────────────────────────────
  const sanitized = sanitizeMessage(raw);

  // ── Persist ────────────────────────────────────────────────────────────────
  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data:  { bio: sanitized || null },   // empty string → null
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown DB error.";
    console.error("[updateBio] DB_ERROR:", msg);
    return { success: false, code: "DB_ERROR", message: `Failed to save bio: ${msg}` };
  }

  // ── Revalidate ─────────────────────────────────────────────────────────────
  revalidatePath("/settings/profile");
  revalidatePath("/dashboard");

  return { success: true, message: "Bio updated." };
}

// ── uploadAvatar ──────────────────────────────────────────────────────────────

/**
 * Validates, writes, and registers a new avatar image.
 *
 * FormData fields:
 *   avatar — Blob/File (jpg / png / webp / gif, ≤ 5 MB)
 *
 * Storage: public/avatars/<uuid>.<ext>
 * URL path: /avatars/<uuid>.<ext>  (served by Next.js static assets)
 *
 * Previous avatar file (if any and locally managed) is deleted from disk.
 */
export async function uploadAvatar(formData: FormData): Promise<ProfileResult> {
  // ── Auth ───────────────────────────────────────────────────────────────────
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, code: "UNAUTHORIZED", message: "Authentication required." };
  }

  // ── Extract file ──────────────────────────────────────────────────────────
  const file = formData.get("avatar");
  if (!(file instanceof Blob)) {
    return { success: false, code: "INVALID_INPUT", message: "No image file was uploaded." };
  }

  // ── MIME type validation ───────────────────────────────────────────────────
  const mimeType = (file as File).type ?? "application/octet-stream";
  if (!ALLOWED_IMAGE_TYPES.has(mimeType)) {
    return {
      success: false,
      code:    "INVALID_TYPE",
      message: `File type "${mimeType}" is not allowed. Upload JPG, PNG, WebP, or GIF.`,
    };
  }

  // ── Size validation ───────────────────────────────────────────────────────
  if (file.size > MAX_AVATAR_BYTES) {
    const sizeMB = (file.size / 1024 / 1024).toFixed(1);
    return {
      success: false,
      code:    "FILE_TOO_LARGE",
      message: `Image is ${sizeMB} MB — exceeds the 5 MB limit.`,
    };
  }

  // ── Derive extension from MIME ─────────────────────────────────────────────
  const extMap: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png":  "png",
    "image/webp": "webp",
    "image/gif":  "gif",
  };
  const ext      = extMap[mimeType] ?? "jpg";
  const uuid     = randomUUID();
  const fileName = `${uuid}.${ext}`;
  const filePath = path.join(AVATAR_ROOT, fileName);
  const publicUrl = `/avatars/${fileName}`;

  // ── Fetch current image path for cleanup ──────────────────────────────────
  const currentUser = await prisma.user.findUnique({
    where:  { id: session.user.id },
    select: { image: true },
  });

  // ── Ensure avatars directory exists ───────────────────────────────────────
  try {
    await mkdir(AVATAR_ROOT, { recursive: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown IO error.";
    return { success: false, code: "IO_ERROR", message: `Storage init failed: ${msg}` };
  }

  // ── Write new avatar to disk ───────────────────────────────────────────────
  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(filePath, buffer);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown IO error.";
    console.error("[uploadAvatar] writeFile failed:", msg);
    return { success: false, code: "IO_ERROR", message: `Failed to write image: ${msg}` };
  }

  // ── Update DB ─────────────────────────────────────────────────────────────
  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data:  { image: publicUrl },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown DB error.";
    console.error("[uploadAvatar] DB_ERROR:", msg);

    // Clean up orphaned file
    try { await unlink(filePath); } catch { /* best-effort */ }

    return { success: false, code: "DB_ERROR", message: `Failed to save avatar URL: ${msg}` };
  }

  // ── Delete previous avatar (best-effort — only if locally managed) ─────────
  // We only delete if the previous image URL points to our /avatars/ directory.
  // OAuth-provided URLs (e.g. from Google) are external and must not be deleted.
  const prevImage = currentUser?.image ?? null;
  if (prevImage && prevImage.startsWith("/avatars/")) {
    const prevPath = path.join(process.cwd(), "public", prevImage);
    try { await unlink(prevPath); } catch { /* file may already be gone */ }
  }

  // ── Revalidate ─────────────────────────────────────────────────────────────
  revalidatePath("/settings/profile");
  revalidatePath("/dashboard");

  console.log(
    `[uploadAvatar] ✓ user=${session.user.id} → ${publicUrl}`
  );

  return { success: true, message: "Avatar updated." };
}
