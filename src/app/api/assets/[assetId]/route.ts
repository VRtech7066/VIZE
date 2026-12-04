/**
 * app/api/assets/[assetId]/route.ts — Vize · Auth-Gated Video Streaming
 * ─────────────────────────────────────────────────────────────────────────────
 * GET /api/assets/<uuid>
 *
 * Streams a draft video file from the private storage/drafts/ directory.
 * The file is NEVER served directly — every byte passes through this
 * authenticated route handler.
 *
 * AUTHORIZATION MODEL (two-party gate):
 *   ALLOWED  → Creator whose creatorProfile.userId matches the session
 *   ALLOWED  → Brand whose brandStrategy.user.id matches the session
 *   BLOCKED  → Anyone else → 403 Forbidden
 *
 * RANGE REQUEST SUPPORT:
 *   Implements HTTP 206 Partial Content so <video> scrubbing works.
 *   Falls back to full-file 200 when no Range header is present.
 *
 * SECURITY PROPERTIES:
 *   · assetId is a UUID — unguessable without DB access
 *   · Session is verified server-side on every request
 *   · File path is built from DB-stored UUID + known root — no path traversal
 *     possible (UUID format is validated before fs access)
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { type NextRequest, NextResponse } from "next/server";
import { createReadStream, statSync }     from "fs";
import { access }                         from "fs/promises";
import path                               from "path";
import { Readable }                       from "stream";
import { auth }                           from "@/auth";
import { prisma }                         from "@/lib/prisma";

// ── Storage root — must match upload.ts ───────────────────────────────────
const STORAGE_ROOT = path.join(process.cwd(), "storage", "drafts");

// ── UUID format guard — prevents path traversal attacks ───────────────────
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// ── Helper: 403 shorthand ─────────────────────────────────────────────────
const forbidden = (msg = "Access denied.") =>
  NextResponse.json({ error: msg }, { status: 403 });

const notFound = (msg = "Asset not found.") =>
  NextResponse.json({ error: msg }, { status: 404 });

// ── GET handler ────────────────────────────────────────────────────────────

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ assetId: string }> },
) {
  const { assetId } = await params;

  // ── 0. Auth guard ─────────────────────────────────────────────────────────
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  // ── 0b. UUID format validation — blocks path traversal before any FS call ──
  if (!UUID_RE.test(assetId)) {
    return notFound("Invalid asset identifier.");
  }

  // ── 1. THE GATEKEEPER — find Connection by draftAssetId ──────────────────
  const connection = await prisma.connection.findFirst({
    where:  { draftAssetId: assetId },
    select: {
      id:     true,
      status: true,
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
    return notFound("No asset found for this identifier.");
  }

  // ── 2. AUTH CHECK — session user must be Creator OR Brand ─────────────────
  const brandUserId   = connection.brandStrategy.user.id;
  const creatorUserId = connection.creatorProfile.userId;
  const requesterId   = session.user.id;

  const isCreator = requesterId === creatorUserId;
  const isBrand   = requesterId === brandUserId;

  if (!isCreator && !isBrand) {
    console.warn(
      `[asset-stream] FORBIDDEN: user=${requesterId} attempted to access ` +
      `assetId=${assetId} (connection=${connection.id})`
    );
    return forbidden("You do not have access to this asset.");
  }

  // ── 3. Resolve file path — try common extensions ─────────────────────────
  // The upload action stores the UUID without extension on the DB row.
  // We try the three allowed extensions in order.
  let resolvedPath: string | null = null;
  let detectedMime                = "video/mp4";

  for (const [ext, mime] of [
    ["mp4",  "video/mp4"        ],
    ["mov",  "video/quicktime"  ],
    ["webm", "video/webm"       ],
  ] as const) {
    const candidate = path.join(STORAGE_ROOT, `${assetId}.${ext}`);
    try {
      await access(candidate);
      resolvedPath = candidate;
      detectedMime = mime;
      break;
    } catch { /* file doesn't exist with this extension — try next */ }
  }

  if (!resolvedPath) {
    console.error(`[asset-stream] File not found on disk: assetId=${assetId}`);
    return notFound("Asset file not found on server.");
  }

  // ── 4. Stat the file for size and range calculations ─────────────────────
  let fileSize: number;
  try {
    fileSize = statSync(resolvedPath).size;
  } catch {
    return NextResponse.json({ error: "Asset unavailable." }, { status: 503 });
  }

  // ── 5. HTTP Range Request handling (enables <video> scrubbing) ────────────
  const rangeHeader = request.headers.get("range");

  if (rangeHeader) {
    // Parse "bytes=start-end"
    const [startStr, endStr] = rangeHeader.replace(/bytes=/, "").split("-");
    const start = parseInt(startStr, 10);
    const end   = endStr ? parseInt(endStr, 10) : fileSize - 1;

    if (start >= fileSize || end >= fileSize || start > end) {
      return new NextResponse(null, {
        status:  416,
        headers: { "Content-Range": `bytes */${fileSize}` },
      });
    }

    const chunkSize = end - start + 1;
    const nodeStream = createReadStream(resolvedPath, { start, end });
    const webStream  = Readable.toWeb(nodeStream) as ReadableStream;

    return new NextResponse(webStream, {
      status: 206,
      headers: {
        "Content-Range":  `bytes ${start}-${end}/${fileSize}`,
        "Accept-Ranges":  "bytes",
        "Content-Length": chunkSize.toString(),
        "Content-Type":   detectedMime,
        // Prevent caching — each access requires a fresh auth check
        "Cache-Control":  "no-store, private",
      },
    });
  }

  // ── 6. Full-file stream (no Range header) ─────────────────────────────────
  const nodeStream = createReadStream(resolvedPath);
  const webStream  = Readable.toWeb(nodeStream) as ReadableStream;

  return new NextResponse(webStream, {
    status: 200,
    headers: {
      "Content-Length": fileSize.toString(),
      "Content-Type":   detectedMime,
      "Accept-Ranges":  "bytes",
      "Cache-Control":  "no-store, private",
    },
  });
}
