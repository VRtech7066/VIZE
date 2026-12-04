"use client";
/**
 * hooks/use-local-upload.ts
 * ──────────────────────────────────────────────────────────────────────
 * Vize Local Asset Upload Hook
 *
 * Uploads files directly to FastAPI /api/assets/upload via XMLHttpRequest.
 * XHR is required because fetch() has NO upload progress events.
 *
 * Pipeline:
 *   1. Get JWT from /api/auth/get-token (server-side signed token)
 *   2. POST FormData {file, deliverable_id} via XHR with JWT in header
 *   3. Track upload.onprogress → expose uploadProgress (0–100)
 *   4. On success → parse Asset response, update state
 *
 * States: idle → uploading → success | error
 * ──────────────────────────────────────────────────────────────────────
 */

import { useCallback, useRef, useState } from "react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export type LocalUploadStatus = "idle" | "uploading" | "success" | "error";

export interface LocalUploadedAsset {
  assetId: string;
  fileUrl: string;
  fileName: string;
  fileType: string;
  fileSizeBytes: number;
  deliverableStatus: string;
}

export interface UseLocalUploadReturn {
  upload: (file: File, deliverableId: string) => Promise<void>;
  uploadLink: (url: string, label: string, deliverableId: string) => Promise<void>;
  cancel: () => void;
  reset: () => void;
  status: LocalUploadStatus;
  uploadProgress: number;       // 0–100
  uploadedAsset: LocalUploadedAsset | null;
  error: string | null;
}

// ---------------------------------------------------------------------------
// Helper: format bytes for display
// ---------------------------------------------------------------------------
export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------
export function useLocalUpload(): UseLocalUploadReturn {
  const [status, setStatus] = useState<LocalUploadStatus>("idle");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedAsset, setUploadedAsset] = useState<LocalUploadedAsset | null>(null);
  const [error, setError] = useState<string | null>(null);
  const xhrRef = useRef<XMLHttpRequest | null>(null);

  const reset = useCallback(() => {
    setStatus("idle");
    setUploadProgress(0);
    setUploadedAsset(null);
    setError(null);
  }, []);

  const cancel = useCallback(() => {
    xhrRef.current?.abort();
    xhrRef.current = null;
    setStatus("idle");
    setUploadProgress(0);
    setError("Upload cancelled.");
  }, []);

  // ── Core upload function ──
  const upload = useCallback(
    async (file: File, deliverableId: string): Promise<void> => {
      reset();
      setStatus("uploading");
      setUploadProgress(0);

      // ── 1. Fetch JWT (signed by NextAuth, verified by FastAPI) ──
      let token = "";
      try {
        const tokenRes = await fetch("/api/auth/get-token");
        if (!tokenRes.ok) throw new Error("Could not retrieve auth token");
        const tokenData = await tokenRes.json();
        token = tokenData.token;
      } catch (e: any) {
        setError(e.message ?? "Auth error");
        setStatus("error");
        return;
      }

      // ── 2. Build FormData ──
      const formData = new FormData();
      formData.append("file", file);
      formData.append("deliverable_id", deliverableId);

      // ── 3. Upload via XHR (only API with upload progress events) ──
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhrRef.current = xhr;

        // Real-time progress
        xhr.upload.onprogress = (event: ProgressEvent) => {
          if (event.lengthComputable) {
            const pct = Math.round((event.loaded / event.total) * 100);
            setUploadProgress(pct);
          }
        };

        xhr.onload = () => {
          xhrRef.current = null;
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const data = JSON.parse(xhr.responseText);
              setUploadedAsset({
                assetId: data.asset_id,
                fileUrl: data.file_url,
                fileName: data.file_name,
                fileType: data.file_type,
                fileSizeBytes: data.file_size_bytes,
                deliverableStatus: data.deliverable_status,
              });
              setUploadProgress(100);
              setStatus("success");
              resolve();
            } catch {
              reject(new Error("Invalid server response"));
            }
          } else {
            try {
              const err = JSON.parse(xhr.responseText);
              reject(new Error(err.detail ?? `HTTP ${xhr.status}`));
            } catch {
              reject(new Error(`Upload failed: HTTP ${xhr.status}`));
            }
          }
        };

        xhr.onerror = () => {
          xhrRef.current = null;
          reject(new Error("Network error. Check your connection and try again."));
        };

        xhr.onabort = () => {
          xhrRef.current = null;
          reject(new Error("Upload cancelled."));
        };

        // Target the FastAPI backend directly (or via Next.js proxy for auth)
        const backendUrl =
          process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

        xhr.open("POST", `${backendUrl}/api/assets/upload`);
        xhr.setRequestHeader("Authorization", `Bearer ${token}`);
        xhr.send(formData);
      }).catch((e: Error) => {
        setError(e.message);
        setStatus("error");
      });
    },
    [reset],
  );

  // ── Link asset (no file, just POST JSON) ──
  const uploadLink = useCallback(
    async (url: string, label: string, deliverableId: string): Promise<void> => {
      reset();
      setStatus("uploading");
      try {
        const tokenRes = await fetch("/api/auth/get-token");
        const { token } = await tokenRes.json();

        const backendUrl =
          process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

        const res = await fetch(`${backendUrl}/api/assets/add-link`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ deliverable_id: deliverableId, url, label }),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({ detail: "Unknown error" }));
          throw new Error(err.detail ?? `HTTP ${res.status}`);
        }

        const data = await res.json();
        setUploadedAsset({
          assetId: data.asset_id,
          fileUrl: data.file_url,
          fileName: label,
          fileType: "LINK",
          fileSizeBytes: 0,
          deliverableStatus: data.deliverable_status,
        });
        setUploadProgress(100);
        setStatus("success");
      } catch (e: any) {
        setError(e.message ?? "Failed to add link");
        setStatus("error");
      }
    },
    [reset],
  );

  return {
    upload,
    uploadLink,
    cancel,
    reset,
    status,
    uploadProgress,
    uploadedAsset,
    error,
  };
}
