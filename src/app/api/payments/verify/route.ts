/**
 * app/api/payments/verify/route.ts
 * Next.js API proxy — forwards payment verification to the FastAPI backend.
 * Keeps RAZORPAY keys server-side; never exposed to the client.
 */
import { auth } from "@/auth";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  // Gate: must be authenticated
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

  // Forward to FastAPI /api/payments/verify with the session JWT
  const tokenRes = await fetch(`${req.nextUrl.origin}/api/auth/get-token`);
  const { token } = await tokenRes.json();

  const res = await fetch(`${backendUrl}/api/payments/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();

  if (!res.ok) {
    return NextResponse.json(data, { status: res.status });
  }

  return NextResponse.json(data);
}
