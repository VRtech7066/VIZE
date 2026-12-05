/**
 * app/auth/post-google/page.tsx
 * Post-Google OAuth onboarding entry — delegates to the editorial 2-step flow.
 */

import { Suspense } from "react";
import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";

export const dynamic = "force-dynamic";

export default function PostGooglePage() {
  return (
    <Suspense fallback={<div className="min-h-screen" style={{ backgroundColor: "#3F0D12" }} />}>
      <OnboardingFlow />
    </Suspense>
  );
}
