/**
 * app/dashboard/startup/page.tsx
 * Brand Command Centre — House-of-Honey editorial design.
 *
 * Tab architecture:
 *   [BRAND STUDIO]  — existing CreativeBrief → AiProcessing → MatchBlueprint flow
 *   [CREATOR MATCHES] — live AlignmentSection fed from FastAPI engine
 *
 * CRITICAL: We do NOT alter the existing "use client" strategy form flow.
 * AlignmentSection is a Server Component imported directly — Next.js App
 * Router allows mixing server and client components in the same page tree
 * as long as the Server Component is not rendered inside a client-side
 * conditional that causes it to be treated as a client component.
 *
 * Pattern used: the page itself is a client component (for tab state).
 * AlignmentSection is imported and wrapped in a <Suspense> so it streams
 * independently without blocking the tab UI render.
 */
/**
 * page.tsx — Server Component shell
 * Composes the Client shell + AlignmentSection (also a Server Component).
 * AlignmentSection is passed as a React node slot so it never enters the
 * client bundle — avoids the fs/net/tls "Module not found" errors.
 */
import { Suspense }         from "react";
import { AlignmentSection } from "@/components/dashboard/alignment-section";
import { BrandStudioShell } from "./BrandStudioShell";

export const dynamic = "force-dynamic";

export default function BrandCommandCentrePage() {
  return (
    <BrandStudioShell
      matchesSlot={
        <Suspense fallback={<MatchesSkeleton />}>
          <AlignmentSection />
        </Suspense>
      }
    />
  );
}

// ── Matches skeleton (server-safe, no useState needed) ─────────────────────────
function MatchesSkeleton() {
  return (
    <div style={{ maxWidth: "720px", margin: "0 auto" }}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            backgroundColor: "rgba(251,228,227,0.06)",
            height: 180,
            marginBottom: "1.5rem",
            borderTop: "2px solid rgba(251,228,227,0.06)",
          }}
        />
      ))}
    </div>
  );
}

