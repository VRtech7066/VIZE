import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AlignmentSection } from "@/components/dashboard/alignment-section";
import { getServerUserGate } from "@/lib/onboarding";
import { BrandStudioShell } from "./BrandStudioShell";

export const dynamic = "force-dynamic";

export default async function BrandCommandCentrePage() {
  const gate = await getServerUserGate();
  if (!gate) {
    redirect("/auth/signin?callbackUrl=/dashboard/startup");
  }
  if (!gate.onboardingCompleted) {
    redirect("/onboarding");
  }
  if (gate.isCreator) {
    redirect("/dashboard/creator");
  }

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
