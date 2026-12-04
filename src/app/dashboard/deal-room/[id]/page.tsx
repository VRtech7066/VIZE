/**
 * app/dashboard/deal-room/[id]/page.tsx
 * Redirects legacy /dashboard/deal-room/[id] URLs to the Prisma-native
 * /deal-room/[connectionId] studio.
 */

import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function LegacyDealRoomRedirect({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/deal-room/${id}`);
}
