/**
 * app/dashboard/page.tsx — Vize · Role-based Dashboard Router
 */

import { redirect } from "next/navigation";
import { auth } from "@/auth";

export const dynamic = "force-dynamic";

export default async function DashboardRootPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/auth/signin?callbackUrl=/dashboard");
  }

  const role = (session.user as { role?: string | null }).role;
  if (role === "CREATOR") {
    redirect("/dashboard/creator");
  }

  redirect("/dashboard/startup");
}
