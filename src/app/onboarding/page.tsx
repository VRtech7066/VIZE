/**
 * app/onboarding/page.tsx
 * Canonical 2-step onboarding route for both Brand and Creator accounts.
 */

import { Suspense } from "react";
import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";

export const dynamic = "force-dynamic";

export default function OnboardingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" style={{ backgroundColor: "#3F0D12" }} />}>
      <OnboardingFlow />
    </Suspense>
  );
}
