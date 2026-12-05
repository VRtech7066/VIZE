/**
 * app/dashboard/page.tsx — Vize · Role & Onboarding Dashboard Router
 */

import { redirect } from "next/navigation";
import { getServerUserGate } from "@/lib/onboarding";

export const dynamic = "force-dynamic";

export default async function DashboardRootPage() {
  const gate = await getServerUserGate();
  if (!gate) {
    redirect("/auth/signin?callbackUrl=/dashboard");
  }
  if (!gate.onboardingCompleted) {
    redirect("/onboarding");
  }
  redirect(gate.homeDashboard);
}
