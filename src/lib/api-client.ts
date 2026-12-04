/**
 * lib/api-client.ts
 * Universal authenticated fetch utility.
 * Works on both client and server (Next.js App Router).
 * Injects the NextAuth v5 JWT as Authorization: Bearer <token>.
 */
import { getSession } from "next-auth/react";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

async function getToken(): Promise<string | null> {
  // Client-side: use next-auth/react
  if (typeof window !== "undefined") {
    const session = await getSession();
    return (session as any)?.token ?? null;
  }
  // Server-side: import dynamically to avoid client bundle contamination
  const { auth } = await import("@/auth");
  const session = await auth();
  return (session as any)?.token ?? null;
}

type ApiOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

export async function apiFetch<T = unknown>(
  path: string,
  options: ApiOptions = {}
): Promise<T> {
  const token = await getToken();

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string> ?? {}),
  };

  const res = await fetch(`${BACKEND_URL}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(error.detail ?? "API request failed");
  }

  return res.json() as Promise<T>;
}

// Typed helpers
export const apiPost = <T = unknown>(path: string, body: unknown) =>
  apiFetch<T>(path, { method: "POST", body });

export const apiGet = <T = unknown>(path: string) =>
  apiFetch<T>(path, { method: "GET" });
