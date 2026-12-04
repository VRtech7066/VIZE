// app/providers.tsx — client-side providers wrapper
// Keeps root layout.tsx a Server Component while enabling client-side hooks
"use client";
import { SessionProvider } from "next-auth/react";

export function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
