/**
 * app/under-development/page.tsx — Vize · Parked Feature Page
 * Server Component — uses async searchParams (Next.js 16).
 */

import { LandingNav } from "@/components/landing/nav";
import { UnderDevelopment } from "@/components/ui/under-development";

export const dynamic = "force-dynamic";

export default async function UnderDevelopmentPage({
  searchParams,
}: {
  searchParams: Promise<{ feature?: string }>;
}) {
  const { feature } = await searchParams;

  return (
    <div style={{ backgroundColor: "#0d0d12", minHeight: "100vh" }}>
      <LandingNav />
      <UnderDevelopment feature={feature} />
    </div>
  );
}
