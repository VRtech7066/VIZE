"use client";
/**
 * components/deal-room/CreatorDropzone.tsx — Vize · Draft Upload Canvas
 * ─────────────────────────────────────────────────────────────────────────────
 * Creator-only component that handles:
 *   ✦ Native HTML5 drag-and-drop with DragEnter / DragLeave / Drop
 *   ✦ Click-to-browse via a hidden <input type="file"> ref
 *   ✦ Client-side MIME + size validation before any network call
 *   ✦ Secure FormData transmission to the uploadDraft Server Action
 *   ✦ Three visual states: RESTING → DRAGGING → UPLOADING → SUCCESS / ERROR
 *
 * Design rules (strict — inherits from deal-room/[id]/page.tsx):
 *   #3F0D12  Deep Bordeaux — base background
 *   #FBE4E3  Soft Blush    — all text, borders at /10–/20 opacity
 *   #D72638  Crimson Silk  — active drag border, spinner, error accent
 *   No rounded corners. No shadows. No glassmorphism. No Tailwind classes.
 *   All layout via inline styles.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useState, useRef, useCallback, useEffect } from "react";
import { uploadDraft } from "@/app/actions/upload";

// ── Props ─────────────────────────────────────────────────────────────────────

export interface CreatorDropzoneProps {
  /** Connection.id that scopes this upload — passed to the server action */
  connectionId: string;
  /** Called with the returned assetId on a successful upload */
  onSuccess?:   (assetId: string) => void;
  /** Called when an error occurs (after all retries) */
  onError?:     (message: string) => void;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const ACCEPTED_TYPES  = ["video/mp4", "video/quicktime", "video/webm"];
const MAX_BYTES       = 500 * 1024 * 1024; // 500 MB — matches server-side ceiling

// ── Inline style tokens ────────────────────────────────────────────────────────

const TOKEN = {
  bordeaux:    "#0d0d12",
  blush:       "#f4f4f5",
  crimson:     "#D72638",
  blush10:     "rgba(255,255,255,0.08)",
  blush15:     "rgba(255,255,255,0.12)",
  blush20:     "rgba(255,255,255,0.22)",
  blush35:     "#a1a1aa",
  blush50:     "#d4d4d8",
  crimson08:   "rgba(215,38,56,0.10)",
  crimson18:   "rgba(215,38,56,0.18)",
  crimson40:   "rgba(215,38,56,0.40)",
} as const;

// ── Shared typography token ───────────────────────────────────────────────────

const monoLabel: React.CSSProperties = {
  fontFamily:    "var(--font-jakarta, ui-sans-serif, system-ui)",
  fontSize:      "9px",
  fontWeight:    700,
  letterSpacing: "0.28em",
  textTransform: "uppercase" as const,
};

// ── Sub-components ────────────────────────────────────────────────────────────

/** Minimal up-arrow constructed purely from div borders — no SVG, no images */
function UpArrowIcon({ color }: { color: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0" }}>
      {/* Chevron head: two lines forming a ∧ shape */}
      <div
        style={{
          width:        0,
          height:       0,
          borderLeft:   "10px solid transparent",
          borderRight:  "10px solid transparent",
          borderBottom: `12px solid ${color}`,
        }}
      />
      {/* Shaft */}
      <div
        style={{
          width:           2,
          height:          14,
          backgroundColor: color,
        }}
      />
    </div>
  );
}

/** Thin spinning ring — no external animation library */
function SpinnerRing() {
  const spinnerStyle: React.CSSProperties = {
    width:        40,
    height:       40,
    borderRadius: "50%",
    border:       `2px solid ${TOKEN.blush10}`,
    borderTop:    `2px solid ${TOKEN.crimson}`,
    animation:    "vize-spin 0.9s linear infinite",
  };

  return (
    <>
      {/* Inject the keyframe once into the document */}
      <style>{`
        @keyframes vize-spin {
          to { transform: rotate(360deg); }
        }
        @keyframes vize-pulse-blush {
          0%, 100% { opacity: 0.35; }
          50%       { opacity: 0.70; }
        }
      `}</style>
      <div style={spinnerStyle} aria-hidden />
    </>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export function CreatorDropzone({
  connectionId,
  onSuccess,
  onError,
}: CreatorDropzoneProps) {

  const [isDragging,  setIsDragging]  = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadDone,  setUploadDone]  = useState<string | null>(null); // assetId on success

  // Track drag-enter depth to avoid flicker when hovering child elements
  const dragCounter = useRef(0);
  const inputRef    = useRef<HTMLInputElement>(null);

  // ── Drag event handlers ─────────────────────────────────────────────────────

  const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current += 1;
    if (dragCounter.current === 1) setIsDragging(true);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    // Set the dropEffect so the OS cursor shows a copy icon
    e.dataTransfer.dropEffect = "copy";
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current -= 1;
    if (dragCounter.current === 0) setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      dragCounter.current = 0;
      setIsDragging(false);

      const file = e.dataTransfer.files?.[0];
      if (file) processFile(file);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [connectionId],
  );

  // ── Click-to-browse fallback ────────────────────────────────────────────────

  const handleZoneClick = useCallback(() => {
    if (isUploading || uploadDone) return;
    inputRef.current?.click();
  }, [isUploading, uploadDone]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
      // Reset so the same file can be re-selected after an error
      e.target.value = "";
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [connectionId],
  );

  // ── Core upload logic ────────────────────────────────────────────────────────

  async function processFile(file: File) {
    setUploadError(null);

    // ── Client-side MIME guard ─────────────────────────────────────────────
    if (!ACCEPTED_TYPES.includes(file.type)) {
      const msg = `"${file.name}" is not a supported video format. Please upload MP4, MOV, or WebM.`;
      setUploadError(msg);
      onError?.(msg);
      return;
    }

    // ── Client-side size guard ─────────────────────────────────────────────
    if (file.size > MAX_BYTES) {
      const sizeMB = (file.size / 1024 / 1024).toFixed(1);
      const msg    = `File is ${sizeMB} MB — exceeds the 500 MB limit.`;
      setUploadError(msg);
      onError?.(msg);
      return;
    }

    // ── Construct FormData ─────────────────────────────────────────────────
    const formData = new FormData();
    formData.append("file",         file);
    formData.append("connectionId", connectionId);

    // ── Execute server action ──────────────────────────────────────────────
    setIsUploading(true);

    try {
      const result = await uploadDraft(formData);

      if (result.success) {
        setUploadDone(result.assetId);
        onSuccess?.(result.assetId);
      } else {
        const msg = result.message ?? "Upload failed. Please try again.";
        setUploadError(msg);
        onError?.(msg);
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "An unexpected error occurred during upload.";
      setUploadError(msg);
      onError?.(msg);
    } finally {
      setIsUploading(false);
    }
  }

  // ── Prevent default browser file-open on drag over the page ───────────────
  // (Handles drags that miss the dropzone entirely)
  useEffect(() => {
    const noop = (e: DragEvent) => e.preventDefault();
    window.addEventListener("dragover", noop);
    window.addEventListener("drop",     noop);
    return () => {
      window.removeEventListener("dragover", noop);
      window.removeEventListener("drop",     noop);
    };
  }, []);

  // ── Derived display state ────────────────────────────────────────────────────

  const isInteractive = !isUploading && !uploadDone;

  // ── Computed border style based on state ──────────────────────────────────

  const borderStyle: React.CSSProperties =
    isDragging
      ? { border: `1px solid ${TOKEN.crimson}` }
      : uploadDone
      ? { border: `1px solid rgba(215,38,56,0.30)` }
      : uploadError
      ? { border: `1px solid rgba(215,38,56,0.40)` }
      : { border: `1px dashed ${TOKEN.blush20}` };

  const backgroundStyle: React.CSSProperties =
    isDragging
      ? { backgroundColor: "rgba(0,0,0,0.55)", backdropFilter: "blur(12px)" }
      : { backgroundColor: "rgba(255,255,255,0.03)" };

  // ── Container ────────────────────────────────────────────────────────────────

  return (
    <div
      role="region"
      aria-label="Video draft upload zone"
      onDragEnter={isInteractive ? handleDragEnter : undefined}
      onDragOver={isInteractive  ? handleDragOver  : undefined}
      onDragLeave={isInteractive ? handleDragLeave : undefined}
      onDrop={isInteractive      ? handleDrop      : undefined}
      onClick={isInteractive     ? handleZoneClick : undefined}
      style={{
        /* 16:9 aspect ratio via padding-top trick */
        position:     "relative",
        width:        "100%",
        paddingTop:   "56.25%",
        cursor:       isInteractive ? "pointer" : "default",
        transition:   "background-color 200ms, border-color 200ms, backdrop-filter 200ms",
        userSelect:   "none",
        ...borderStyle,
        ...backgroundStyle,
      }}
    >
      {/* Inner absolute layer — all content lives here */}
      <div
        style={{
          position:       "absolute",
          inset:          0,
          display:        "flex",
          flexDirection:  "column",
          alignItems:     "center",
          justifyContent: "center",
          gap:            "1.25rem",
          padding:        "2rem",
        }}
      >

        {/* ── UPLOADING STATE ─────────────────────────────────────────────── */}
        {isUploading && (
          <>
            <SpinnerRing />
            <p
              style={{
                ...monoLabel,
                color:     TOKEN.blush50,
                animation: "vize-pulse-blush 1.6s ease-in-out infinite",
              }}
            >
              Encoding asset…
            </p>
          </>
        )}

        {/* ── SUCCESS STATE ────────────────────────────────────────────────── */}
        {!isUploading && uploadDone && (
          <>
            {/* Crimson approval diamond */}
            <div
              aria-hidden
              style={{
                width:           12,
                height:          12,
                backgroundColor: TOKEN.crimson,
                transform:       "rotate(45deg)",
              }}
            />
            <div style={{ textAlign: "center" }}>
              <p style={{ ...monoLabel, color: TOKEN.crimson, marginBottom: "0.5rem" }}>
                Draft committed
              </p>
              <p
                style={{
                  fontFamily:    "var(--font-jakarta, ui-sans-serif)",
                  fontSize:      "10px",
                  color:         TOKEN.blush50,
                  letterSpacing: "0.08em",
                }}
              >
                Asset ID: {uploadDone.slice(-8).toUpperCase()}
              </p>
            </div>
          </>
        )}

        {/* ── DEFAULT / DRAGGING STATE ─────────────────────────────────────── */}
        {!isUploading && !uploadDone && (
          <>
            {/* Animated border overlay when dragging */}
            {isDragging && (
              <div
                aria-hidden
                style={{
                  position:     "absolute",
                  inset:        0,
                  border:       `1px solid ${TOKEN.crimson}`,
                  pointerEvents:"none",
                  animation:    "none",
                  opacity:      0.6,
                }}
              />
            )}

            {/* Up-arrow icon */}
            <UpArrowIcon
              color={isDragging ? TOKEN.crimson : TOKEN.blush20}
            />

            {/* Primary label */}
            <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: "0.625rem" }}>
              <p
                style={{
                  ...monoLabel,
                  color:      isDragging ? TOKEN.blush : TOKEN.blush35,
                  transition: "color 200ms",
                  fontSize:   "10px",
                }}
              >
                {isDragging ? "Release to upload" : "Drag & drop high-res draft"}
              </p>

              {/* Subtext */}
              <p
                style={{
                  fontFamily:    "var(--font-jakarta, ui-sans-serif)",
                  fontSize:      "10px",
                  letterSpacing: "0.10em",
                  color:         isDragging ? TOKEN.blush35 : TOKEN.blush20,
                  transition:    "color 200ms",
                }}
              >
                MP4 or MOV&nbsp;&nbsp;·&nbsp;&nbsp;Max 500 MB
              </p>

              {/* Divider */}
              <div
                aria-hidden
                style={{
                  width:           "2rem",
                  height:          "1px",
                  backgroundColor: TOKEN.blush10,
                  margin:          "0 auto",
                }}
              />

              {/* Click hint */}
              <p
                style={{
                  fontFamily:    "var(--font-jakarta, ui-sans-serif)",
                  fontSize:      "9px",
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color:         TOKEN.blush15,
                }}
              >
                or click to browse
              </p>
            </div>

            {/* Error banner */}
            {uploadError && (
              <div
                role="alert"
                style={{
                  position:        "absolute",
                  bottom:          "1.25rem",
                  left:            "1.25rem",
                  right:           "1.25rem",
                  backgroundColor: TOKEN.crimson08,
                  border:          `1px solid ${TOKEN.crimson40}`,
                  padding:         "0.625rem 0.875rem",
                  display:         "flex",
                  alignItems:      "flex-start",
                  gap:             "0.5rem",
                }}
              >
                {/* Error diamond indicator */}
                <div
                  aria-hidden
                  style={{
                    width:           6,
                    height:          6,
                    backgroundColor: TOKEN.crimson,
                    transform:       "rotate(45deg)",
                    flexShrink:      0,
                    marginTop:       "2px",
                  }}
                />
                <p
                  style={{
                    fontFamily:    "var(--font-jakarta, ui-sans-serif)",
                    fontSize:      "10px",
                    color:         TOKEN.crimson,
                    letterSpacing: "0.06em",
                    lineHeight:    1.5,
                  }}
                >
                  {uploadError}
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Hidden file input — triggered by handleZoneClick */}
      <input
        ref={inputRef}
        type="file"
        accept="video/mp4,video/quicktime,video/webm"
        style={{ display: "none" }}
        aria-hidden
        tabIndex={-1}
        onChange={handleInputChange}
      />
    </div>
  );
}
