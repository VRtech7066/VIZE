"use client";
/**
 * components/review/asset-viewer.tsx
 * ─────────────────────────────────────────────────────────────
 * Cinematic asset renderer for the Review Studio.
 *
 * VIDEO  → Custom-styled HTML5 <video> with minimalist controls
 * IMAGE  → Next.js <Image> with Framer Motion zoom-lightbox
 * DOCUMENT / LINK → Floating preview card with external link
 * ─────────────────────────────────────────────────────────────
 */

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import { FileText, Link2, Volume2, VolumeX } from "lucide-react";

export type AssetType = "VIDEO" | "IMAGE" | "DOCUMENT" | "LINK";

export interface Asset {
  id: string;
  fileUrl: string;
  fileName: string;
  fileType: AssetType;
  fileSizeBytes: number;
  createdAt: string;
}

interface AssetViewerProps {
  asset: Asset;
}

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

function resolveUrl(fileUrl: string): string {
  // Local uploads start with /uploads/ — prefix with backend host
  if (fileUrl.startsWith("/uploads/")) return `${BACKEND}${fileUrl}`;
  return fileUrl;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}

// ── Video Viewer ──────────────────────────────────────────────
function VideoViewer({ asset }: { asset: Asset }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) { v.play(); setPlaying(true); }
    else { v.pause(); setPlaying(false); }
  };

  const onTimeUpdate = () => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    setProgress((v.currentTime / v.duration) * 100);
  };

  const onLoadedMetadata = () => {
    if (videoRef.current) setDuration(videoRef.current.duration);
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const v = videoRef.current;
    if (!v) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    v.currentTime = ratio * v.duration;
  };

  const fmt = (s: number) =>
    `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  return (
    <div className="relative w-full rounded-2xl overflow-hidden bg-black group">
      <video
        ref={videoRef}
        src={resolveUrl(asset.fileUrl)}
        className="w-full max-h-[70vh] object-contain"
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onLoadedMetadata}
        onEnded={() => setPlaying(false)}
        muted={muted}
        playsInline
      />

      {/* Minimalist control bar — appears on hover */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent px-5 pb-5 pt-12 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      >
        {/* Progress bar */}
        <div
          className="w-full h-1 bg-white/20 rounded-full cursor-pointer mb-3"
          onClick={seek}
        >
          <div
            className="h-full bg-violet-400 rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Play / Pause */}
            <button
              onClick={togglePlay}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-white transition-all"
            >
              {playing ? (
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                  <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current ml-0.5">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              )}
            </button>

            {/* Mute */}
            <button
              onClick={() => setMuted((m) => !m)}
              className="text-white/50 hover:text-white text-xs transition-colors inline-flex items-center"
              aria-label={muted ? "Unmute" : "Mute"}
            >
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>

            <span className="text-white/40 text-xs font-mono">
              {fmt((progress / 100) * duration)} / {fmt(duration)}
            </span>
          </div>

          <span className="text-white/30 text-xs truncate max-w-[180px]">{asset.fileName}</span>
        </div>
      </motion.div>

      {/* Center play button overlay when paused */}
      <AnimatePresence>
        {!playing && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={togglePlay}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center shadow-[0_0_40px_rgba(124,58,237,0.3)]">
              <svg viewBox="0 0 24 24" className="w-8 h-8 fill-white ml-1">
                <path d="M8 5v14l11-7z"/>
              </svg>
            </div>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Image Viewer with lightbox ────────────────────────────────
function ImageViewer({ asset }: { asset: Asset }) {
  const [lightbox, setLightbox] = useState(false);
  const url = resolveUrl(asset.fileUrl);

  return (
    <>
      <motion.div
        whileHover={{ scale: 1.01 }}
        className="relative w-full rounded-2xl overflow-hidden cursor-zoom-in bg-neutral-900 border border-white/5"
        onClick={() => setLightbox(true)}
      >
        <img
          src={url}
          alt={asset.fileName}
          className="w-full max-h-[70vh] object-contain"
        />
        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur text-[10px] text-white/50">
          Click to expand
        </div>
      </motion.div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(false)}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-8 cursor-zoom-out"
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="max-w-6xl max-h-[90vh] relative"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={url}
                alt={asset.fileName}
                className="max-w-full max-h-[90vh] object-contain rounded-xl"
              />
              <button
                onClick={() => setLightbox(false)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/10 backdrop-blur border border-white/10 text-white/60 hover:text-white transition-colors flex items-center justify-center text-xl"
              >
                ×
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ── Document / Link Card ──────────────────────────────────────
function DocLinkViewer({ asset }: { asset: Asset }) {
  const url = resolveUrl(asset.fileUrl);
  const isLink = asset.fileType === "LINK";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative w-full rounded-3xl border border-white/8 bg-white/[0.03] backdrop-blur-2xl p-8 flex flex-col items-center gap-6"
    >
      {/* Ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-24 bg-violet-600/10 blur-3xl rounded-full" />

      <div className="relative w-20 h-20 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center text-white/75 shadow-[0_0_40px_rgba(124,58,237,0.15)]">
        {isLink ? <Link2 size={28} /> : <FileText size={28} />}
      </div>

      <div className="text-center">
        <p className="text-white font-semibold text-lg">{asset.fileName}</p>
        {!isLink && (
          <p className="text-white/35 text-sm mt-1">
            {formatBytes(asset.fileSizeBytes)} · {asset.fileType}
          </p>
        )}
        {isLink && (
          <p className="text-violet-400/70 text-xs mt-1 break-all max-w-sm">{url}</p>
        )}
      </div>

      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-all shadow-[0_0_24px_rgba(124,58,237,0.35)]"
      >
        {isLink ? "Open Link" : "Download File"}
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
          <path d="M19 19H5V5h7V3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/>
        </svg>
      </a>
    </motion.div>
  );
}

// ── Main Component ────────────────────────────────────────────
export function AssetViewer({ asset }: AssetViewerProps) {
  return (
    <div className="w-full">
      {asset.fileType === "VIDEO" && <VideoViewer asset={asset} />}
      {asset.fileType === "IMAGE" && <ImageViewer asset={asset} />}
      {(asset.fileType === "DOCUMENT" || asset.fileType === "LINK") && (
        <DocLinkViewer asset={asset} />
      )}
    </div>
  );
}
