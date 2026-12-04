/**
 * app/api/auth/get-token/route.ts
 * Returns the encoded JWT string for WebSocket authentication.
 * Access gated — only authenticated sessions receive a token.
 */
import { auth } from "@/auth";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ token: null }, { status: 401 });
  }

  // In NextAuth v5 with JWT strategy, the session cookie IS the JWT.
  // We return a signed payload the backend can verify with NEXTAUTH_SECRET.
  // We use a minimal approach: encode user metadata as a plain signed token
  // by constructing the header.payload.signature manually via jose.
  const { SignJWT } = await import("jose");

  const secret = new TextEncoder().encode(process.env.NEXTAUTH_SECRET!);

  const token = await new SignJWT({
    sub: (session.user as any).id,
    role: (session.user as any).role,
    name: session.user.name,
    email: session.user.email,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(secret);

  return NextResponse.json({ token });
}
