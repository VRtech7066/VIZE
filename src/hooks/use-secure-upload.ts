"use client";
/**
 * hooks/use-secure-upload.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Vize Asset Upload Pipeline — Direct-to-Cloud via Pre-signed POST
 *
 * Flow:
 *   1. Request pre-signed POST URL from FastAPI
 *   2. Upload file DIRECTLY to S3 via XHR (XMLHttpRequest — required for progress)
 *   3. Notify FastAPI to confirm the upload and write to PostgreSQL
 *
 * States:
 *   idle → requesting_url → uploading_to_cloud → confirming_db → success | error
 *
 * Why XHR instead of fetch:
 *   fetch() does NOT expose upload progress events.
 *   XHR's upload.onprogress is the only browser API for real-time upload tracking.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useCallback, useRef, useState } from "react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export type UploadStatus =
  | "idle"
  | "requesting_url"
  | "uploading_to_cloud"
  | "confirming_db"
  | "success"
  | "error";

export interface UploadedAsset {
  assetId: string;
  fileUrl: string;
  fileName: string;
  fileType: string;
  fileSizeBytes: number;
  deliverableStatus: string;
}

export interface UseSecureUploadReturn {
  upload: (file: File, deliverableId: string) => Promise<void>;
  uploadLink: (url: string, label: string, deliverableId: string) => Promise<void>;
  cancel: () => void;
  status: UploadStatus;
  uploadProgress: number;   // 0–100
  uploadedAsset: UploadedAsset | null;
  error: string | null;
  reset: () => void;
}

// ---------------------------------------------------------------------------
// Utility: Format file size for display
// ---------------------------------------------------------------------------
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------
export function useSecureUpload(): UseSecureUploadReturn {
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedAsset, setUploadedAsset] = useState<UploadedAsset | null>(null);
  const [error, setError] = useState<string | null>(null);

  // XHR ref for cancel support
  const xhrRef = useRef<XMLHttpRequest | null>(null);

  const reset = useCallback(() => {
    setStatus("idle");
    setUploadProgress(0);
    setUploadedAsset(null);
    setError(null);
  }, []);

  const cancel = useCallback(() => {
    if (xhrRef.current) {
      xhrRef.current.abort();
      xhrRef.current = null;
    }
    setStatus("idle");
    setUploadProgress(0);
    setError("Upload cancelled");
  }, []);

  // ── Main upload function ──
  const upload = useCallback(async (file: File, deliverableId: string): Promise<void> => {
    reset();

    // ── Step 1: Request pre-signed POST URL ──
    setStatus("requesting_url");

    let presigned: {
      url: string;
      fields: Record<string, string>;
      object_key: string;
    };

    try {
      const res = await fetch("/api/assets/generate-upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deliverable_id: deliverableId,
          file_name: file.name,
          content_type: file.type,
          file_size_bytes: file.size,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: "Unknown error" }));
        throw new Error(err.detail ?? `HTTP ${res.status}`);
      }

      presigned = await res.json();
    } catch (e: any) {
      setError(e.message ?? "Failed to generate upload URL");
      setStatus("error");
      return;
    }

    // ── Step 2: Upload directly to S3 via XHR (with progress tracking) ──
    setStatus("uploading_to_cloud");
    setUploadProgress(0);

    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhrRef.current = xhr;

      // Build multipart form data — S3 pre-signed POST requires form fields FIRST, file LAST
      const formData = new FormData();
      Object.entries(presigned.fields).forEach(([key, value]) => {
        formData.append(key, value);
      });
      formData.append("file", file); // MUST be the last field

      // Progress tracking
      xhr.upload.onprogress = (event: ProgressEvent) => {
        if (event.lengthComputable) {
          const pct = Math.round((event.loaded / event.total) * 100);
          setUploadProgress(pct);
        }
      };

      xhr.onload = () => {
        xhrRef.current = null;
        // S3 pre-signed POST returns 204 on success, NOT 200
        if (xhr.status === 204 || xhr.status === 200) {
          resolve();
        } else {
          reject(new Error(`S3 upload failed: HTTP ${xhr.status}`));
        }
      };

      xhr.onerror = () => {
        xhrRef.current = null;
        reject(new Error("Network error during S3 upload. Check your connection."));
      };

      xhr.onabort = () => {
        xhrRef.current = null;
        reject(new Error("Upload aborted"));
      };

      xhr.open("POST", presigned.url);
      xhr.send(formData);
    }).catch((e: Error) => {
      setError(e.message);
      setStatus("error");
      throw e; // re-throw to stop the flow
    });

    // ── Step 3: Confirm the upload with FastAPI ──
    setStatus("confirming_db");
    setUploadProgress(100);

    try {
      const confirmRes = await fetch("/api/assets/confirm-upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deliverable_id: deliverableId,
          object_key: presigned.object_key,
          file_name: file.name,
          content_type: file.type,
          file_size_bytes: file.size,
        }),
      });

      if (!confirmRes.ok) {
        const err = await confirmRes.json().catch(() => ({ detail: "Confirmation failed" }));
        throw new Error(err.detail ?? `HTTP ${confirmRes.status}`);
      }

      const confirmed = await confirmRes.json();
      setUploadedAsset({
        assetId: confirmed.asset_id,
        fileUrl: confirmed.file_url,
        fileName: confirmed.file_name,
        fileType: confirmed.file_type,
        fileSizeBytes: confirmed.file_size_bytes,
        deliverableStatus: confirmed.deliverable_status,
      });
      setStatus("success");
    } catch (e: any) {
      setError(e.message ?? "Failed to confirm upload");
      setStatus("error");
    }
  }, [reset]);

  // ── Upload a URL link (no S3, just DB) ──
  const uploadLink = useCallback(
    async (url: string, label: string, deliverableId: string): Promise<void> => {
      reset();
      setStatus("confirming_db");
      try {
        const res = await fetch("/api/assets/add-link", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            deliverable_id: deliverableId,
            url,
            label,
          }),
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
    status,
    uploadProgress,
    uploadedAsset,
    error,
    reset,
  };
}
