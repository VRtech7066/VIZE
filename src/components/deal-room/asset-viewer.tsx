"use client";
/**
 * components/deal-room/asset-viewer.tsx — Vize · Darkroom Asset Viewer
 * ─────────────────────────────────────────────────────────────────────
 * Centre column of the Darkroom Studio. Handles:
 *
 *   ✦ Drag-and-drop or file-input triggered upload
 *   ✦ Real XHR upload to POST /api/upload with xhr.upload.onprogress
 *   ✦ State machine: pending → uploading (X%) → uploaded → reviewing
 *   ✦ On success: fires sendMessage() so the Ledger auto-prints:
 *       [YYYY.MM.DD HH:MM] — SYSTEM: Asset {filename} securely committed to vault.
 *
 * Design rules (strict):
 *   No rounded corners. No shadows. No glow. No glassmorphism.
 *   Borders exclusively at rgba(251,228,227,0.10–0.30).
 * ─────────────────────────────────────────────────────────────────────
 */

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ── Types ─────────────────────────────────────────────────────────────────────
export type AssetStatus =
  | "pending"
  | "uploading"
  | "uploaded"
  | "reviewing"
  | "approved"
  | "rejected";

export interface StagedFile {
  id:         string;
  name:       string;
  sizeLabel:  string;
  mimeType:   string;
  addedAt:    string;
  status:     AssetStatus;
  progress:   number;   // 0–100
  assetId:    string | null;   // Prisma Asset.id once written
  localPath:  string | null;   // .vize_asset_vault/... path
  error:      string | null;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatBytes(bytes: number): string {
  if (bytes < 1024)              return `${bytes}B`;
  if (bytes < 1024 * 1024)       return `${(bytes / 1024).toFixed(1)}KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)}GB`;
}

function ledgerTimestamp(): string {
  const d = new Date();
  return [
    d.getFullYear(), ".",
    String(d.getMonth() + 1).padStart(2, "0"), ".",
    String(d.getDate()).padStart(2, "0"), " ",
    String(d.getHours()).padStart(2, "0"), ":",
    String(d.getMinutes()).padStart(2, "0"),
  ].join("");
}

// ── Status badge ─────────────────────────────────────────────────────────────
function AssetBadge({ file }: { file: StagedFile }) {
  const map: Record<AssetStatus, { label: string; color: string }> = {
    pending:   { label: "Staged",         color: "rgba(251,228,227,0.25)" },
    uploading: { label: `${file.progress}%`,  color: "#D72638"           },
    uploaded:  { label: "Committed",      color: "rgba(251,228,227,0.55)" },
    reviewing: { label: "Under Review",   color: "#FBE4E3"                },
    approved:  { label: "Approved",       color: "#FBE4E3"                },
    rejected:  { label: "Rejected",       color: "rgba(215,38,56,0.60)"   },
  };
  const { label, color } = map[file.status];

  return (
    <span
      style={{
        fontFamily:    "var(--font-jakarta)",
        fontSize:      "8px",
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        color,
        border:        `1px solid ${color}`,
        padding:       "2px 8px",
        flexShrink:    0,
        transition:    "color 0.3s, border-color 0.3s",
        minWidth:      "4.5rem",
        textAlign:     "center",
      }}
    >
      {label}
    </span>
  );
}

// ── Progress bar (thin crimson line under file row) ───────────────────────────
function ProgressBar({ progress, active }: { progress: number; active: boolean }) {
  if (!active) return null;
  return (
    <div
      style={{
        position:        "absolute",
        bottom:          0,
        left:            0,
        height:          "1px",
        backgroundColor: "rgba(215,38,56,0.25)",
        width:           "100%",
      }}
    >
      <motion.div
        animate={{ width: `${progress}%` }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        style={{
          height:          "1px",
          backgroundColor: "#D72638",
        }}
      />
    </div>
  );
}

// ── XHR Upload controller ─────────────────────────────────────────────────────
/**
 * Uploads a single File via XMLHttpRequest so we get granular onprogress
 * events — fetch() does not expose upload progress natively.
 */
function uploadFileXHR(
  file:       File,
  roomId:     string,
  onProgress: (pct: number) => void
): Promise<{ assetId: string | null; fileName: string; localPath: string; sizeBytes: number }> {
  return new Promise((resolve, reject) => {
    const xhr  = new XMLHttpRequest();
    const form = new FormData();
    form.append("file", file, file.name);

    const url = `/api/upload?roomId=${encodeURIComponent(roomId)}`;
    xhr.open("POST", url, true);

    // ── Progress tracking ──────────────────────────────────────────────────
    xhr.upload.onprogress = (e: ProgressEvent) => {
      if (e.lengthComputable) {
        const pct = Math.round((e.loaded / e.total) * 100);
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status === 201) {
        try {
          const data = JSON.parse(xhr.responseText);
          resolve(data);
        } catch {
          reject(new Error("Invalid JSON response from upload route."));
        }
      } else {
        try {
          const err = JSON.parse(xhr.responseText);
          reject(new Error(err.error ?? `Upload failed with status ${xhr.status}`));
        } catch {
          reject(new Error(`Upload failed with status ${xhr.status}`));
        }
      }
    };

    xhr.onerror   = () => reject(new Error("Network error during upload."));
    xhr.ontimeout = () => reject(new Error("Upload timed out."));

    xhr.timeout = 10 * 60 * 1000; // 10-minute timeout for large cinematic files
    xhr.send(form);
  });
}

// ── Main component ────────────────────────────────────────────────────────────
export function AssetViewer({
  roomId,
  sendMessage,
}: {
  roomId:      string;
  sendMessage: (content: string) => void;
}) {
  const [files, setFiles]           = useState<StagedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef                = useRef<HTMLInputElement>(null);

  // ── Update a single file's fields by id ─────────────────────────────────
  const updateFile = useCallback(
    (id: string, patch: Partial<StagedFile>) => {
      setFiles((prev) =>
        prev.map((f) => (f.id === id ? { ...f, ...patch } : f))
      );
    },
    []
  );

  // ── Upload pipeline for a batch of native File objects ───────────────────
  const processFiles = useCallback(
    (fileList: FileList) => {
      const incoming = Array.from(fileList);

      // 1. Stage all files immediately as "pending"
      const staged: StagedFile[] = incoming.map((f) => ({
        id:        crypto.randomUUID(),
        name:      f.name,
        sizeLabel: formatBytes(f.size),
        mimeType:  f.type || "application/octet-stream",
        addedAt:   new Date().toISOString(),
        status:    "pending",
        progress:  0,
        assetId:   null,
        localPath: null,
        error:     null,
      }));

      setFiles((prev) => [...prev, ...staged]);

      // 2. Upload each file sequentially (avoids saturating the dev server)
      staged.forEach((staged, idx) => {
        // Small stagger so the UI doesn't flash all at once
        setTimeout(() => {
          // Mark as uploading
          updateFile(staged.id, { status: "uploading", progress: 0 });

          uploadFileXHR(
            incoming[idx],
            roomId,
            (pct) => updateFile(staged.id, { progress: pct })
          )
            .then((result) => {
              // Upload complete — mark uploaded + Prisma asset ID
              updateFile(staged.id, {
                status:    "uploaded",
                progress:  100,
                assetId:   result.assetId,
                localPath: result.localPath,
                error:     null,
              });

              // ── Ledger notification ───────────────────────────────────
              const ts  = ledgerTimestamp();
              const msg = `[${ts}] — SYSTEM: Asset "${staged.name}" (${staged.sizeLabel}) securely committed to vault.`;
              sendMessage(msg);
            })
            .catch((err: Error) => {
              updateFile(staged.id, {
                status:  "rejected",
                progress: 0,
                error:   err.message,
              });

              // Notify ledger of failure too
              const ts  = ledgerTimestamp();
              const msg = `[${ts}] — SYSTEM: Upload failed for "${staged.name}": ${err.message}`;
              sendMessage(msg);
            });
        }, idx * 150); // 150ms stagger between files
      });
    },
    [roomId, updateFile, sendMessage]
  );

  // ── Drag handlers ─────────────────────────────────────────────────────────
  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(true);
  }
  function handleDragLeave() { setIsDragging(false); }
  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files.length) processFiles(e.dataTransfer.files);
  }

  const activeUploads = files.filter((f) => f.status === "uploading").length;
  const totalProgress = activeUploads > 0
    ? Math.round(
        files
          .filter((f) => f.status === "uploading")
          .reduce((sum, f) => sum + f.progress, 0) / activeUploads
      )
    : null;

  return (
    <section
      style={{
        flex:          1,
        display:       "flex",
        flexDirection: "column",
        padding:       "3rem",
        overflowY:     "auto",
        scrollbarWidth:"none",
        fontFamily:    "var(--font-jakarta)",
      }}
    >
      {/* ── Header row ── */}
      <div
        style={{
          display:        "flex",
          alignItems:     "center",
          justifyContent: "space-between",
          marginBottom:   "2.5rem",
        }}
      >
        <p
          style={{
            fontSize:      "9px",
            letterSpacing: "0.30em",
            textTransform: "uppercase",
            color:         "rgba(251,228,227,0.35)",
          }}
        >
          Asset Viewer
        </p>

        <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
          {/* Live upload aggregate progress */}
          {totalProgress !== null && (
            <p
              style={{
                fontSize:      "9px",
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color:         "#D72638",
              }}
            >
              ↑ {totalProgress}% · {activeUploads} active
            </p>
          )}
          <p
            style={{
              fontSize:      "9px",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color:         "rgba(251,228,227,0.18)",
            }}
          >
            {files.length} {files.length === 1 ? "file" : "files"} staged
          </p>
        </div>
      </div>

      {/* ── Drop zone ── */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        style={{
          border:         `1px dashed ${isDragging ? "rgba(215,38,56,0.65)" : "rgba(251,228,227,0.18)"}`,
          width:          "100%",
          maxWidth:       "640px",
          margin:         "0 auto",
          minHeight:      files.length === 0 ? "22rem" : "auto",
          display:        "flex",
          flexDirection:  "column",
          alignItems:     "center",
          justifyContent: files.length === 0 ? "center" : "flex-start",
          padding:        "2.5rem",
          transition:     "border-color 0.25s",
          cursor:         "default",
          position:       "relative",
        }}
      >
        {/* Corner bracket accents — printed paper feel */}
        {(["top-left", "top-right", "bottom-left", "bottom-right"] as const).map((pos) => (
          <div
            key={pos}
            style={{
              position: "absolute",
              width:    16,
              height:   16,
              ...(pos.includes("top")    ? { top:    -1 } : { bottom: -1 }),
              ...(pos.includes("left")   ? { left:   -1 } : { right:  -1 }),
              borderTop:    pos.includes("top")    ? "1px solid rgba(251,228,227,0.28)" : undefined,
              borderBottom: pos.includes("bottom") ? "1px solid rgba(251,228,227,0.28)" : undefined,
              borderLeft:   pos.includes("left")   ? "1px solid rgba(251,228,227,0.28)" : undefined,
              borderRight:  pos.includes("right")  ? "1px solid rgba(251,228,227,0.28)" : undefined,
            }}
          />
        ))}

        {files.length === 0 ? (
          /* ── Empty state ── */
          <>
            <div
              style={{
                width:        8,
                height:       8,
                border:       "1px solid rgba(251,228,227,0.22)",
                transform:    "rotate(45deg)",
                marginBottom: "2rem",
              }}
            />
            <p
              style={{
                fontFamily:   "var(--font-cormorant)",
                fontSize:     "clamp(1.2rem, 2.2vw, 1.65rem)",
                fontWeight:   300,
                fontStyle:    "italic",
                color:        "rgba(251,228,227,0.38)",
                textAlign:    "center",
                lineHeight:   1.4,
                marginBottom: "2rem",
                maxWidth:     "360px",
              }}
            >
              Drop cinematic assets here for review.
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={{
                fontFamily:      "var(--font-jakarta)",
                fontSize:        "9px",
                fontWeight:      700,
                letterSpacing:   "0.25em",
                textTransform:   "uppercase",
                color:           "#FBE4E3",
                backgroundColor: "#D72638",
                border:          "none",
                padding:         "0.9rem 2.5rem",
                cursor:          "pointer",
                transition:      "background-color 0.2s",
              }}
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLElement).style.backgroundColor = "#98111E")
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLElement).style.backgroundColor = "#D72638")
              }
            >
              Initialize Upload
            </button>
          </>
        ) : (
          /* ── File list ── */
          <div style={{ width: "100%" }}>
            <AnimatePresence initial={false}>
              {files.map((file) => (
                <motion.div
                  key={file.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.28, ease: "easeOut" }}
                  style={{
                    position:      "relative",
                    display:       "flex",
                    alignItems:    "center",
                    justifyContent:"space-between",
                    padding:       "0.85rem 0",
                    borderBottom:  "1px solid rgba(251,228,227,0.07)",
                    gap:           "1rem",
                    overflow:      "hidden",
                  }}
                >
                  {/* File info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p
                      style={{
                        fontSize:     "11px",
                        color:        file.error ? "rgba(215,38,56,0.70)" : "#FBE4E3",
                        overflow:     "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace:   "nowrap",
                        marginBottom: "0.2rem",
                      }}
                    >
                      {file.name}
                    </p>
                    <p
                      style={{
                        fontSize:      "8px",
                        letterSpacing: "0.12em",
                        color:         file.error
                          ? "rgba(215,38,56,0.50)"
                          : "rgba(251,228,227,0.22)",
                        textTransform: "uppercase",
                      }}
                    >
                      {file.sizeLabel}
                      {file.localPath && (
                        <span style={{ color: "rgba(251,228,227,0.15)" }}>
                          {" "}· vault/{file.localPath.split("/").slice(-2).join("/")}
                        </span>
                      )}
                      {file.error && (
                        <span style={{ color: "rgba(215,38,56,0.55)" }}>
                          {" "}· {file.error}
                        </span>
                      )}
                    </p>
                  </div>

                  <AssetBadge file={file} />

                  {/* Per-file progress bar */}
                  <ProgressBar
                    progress={file.progress}
                    active={file.status === "uploading"}
                  />
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Stage more */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={{
                fontFamily:    "var(--font-jakarta)",
                fontSize:      "9px",
                letterSpacing: "0.20em",
                textTransform: "uppercase",
                color:         "rgba(251,228,227,0.25)",
                background:    "none",
                border:        "none",
                cursor:        "pointer",
                marginTop:     "1.5rem",
                padding:       0,
                transition:    "color 0.2s",
              }}
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLElement).style.color = "#FBE4E3")
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLElement).style.color = "rgba(251,228,227,0.25)")
              }
            >
              + Stage additional asset
            </button>
          </div>
        )}
      </div>

      {/* ── Hidden native file input ── */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="video/*,image/*,.pdf,.ai,.psd,.fig,.mp4,.mov,.avi,.mkv"
        style={{ display: "none" }}
        onChange={(e) => {
          if (e.target.files) processFiles(e.target.files);
          // Reset so the same file can be re-selected after an error
          e.target.value = "";
        }}
      />
    </section>
  );
}
