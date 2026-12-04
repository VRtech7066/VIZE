/**
 * app/api/assets/generate-upload-url/route.ts
 * Next.js proxy — forwards presigned URL request to FastAPI.
 * Keeps file never touching this server; just forwards auth + metadata.
 */
import { auth } from "@/auth";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const backendUrl = process.env.BACKEND_URL ?? "http://localhost:8000";
  const tokenRes = await fetch(`${req.nextUrl.origin}/api/auth/get-token`);
  const { token } = await tokenRes.json();

  const res = await fetch(`${backendUrl}/api/assets/generate-upload-url`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
