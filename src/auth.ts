/**
 * src/auth.ts — Vize · NextAuth v5 (Auth.js) configuration
 * ─────────────────────────────────────────────────────────────────────────────
 * Strategy: JWT (no PrismaAdapter) — Google users are upserted manually in
 * the signIn callback so we keep full control over the User table.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { computeOnboardingCompleted } from "@/lib/roles";

// ── Runtime environment audit ─────────────────────────────────────────────────
// Runs once at server start — surfaces missing credentials immediately in the
// terminal rather than giving a cryptic "Access Denied" in the browser.

const REQUIRED_ENV: Record<string, string | undefined> = {
  AUTH_SECRET:          process.env.AUTH_SECRET,
  NEXTAUTH_URL:         process.env.NEXTAUTH_URL,
  GOOGLE_CLIENT_ID:     process.env.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
};

for (const [key, val] of Object.entries(REQUIRED_ENV)) {
  if (!val || val.startsWith("REPLACE_WITH")) {
    console.error(
      `\n\n` +
      `╔════════════════════════════════════════════════════════════╗\n` +
      `║  [WARNING] AUTH CONFIG — MISSING ENVIRONMENT VARIABLE      ║\n` +
      `║                                                            ║\n` +
      `║  ${key.padEnd(26)} is NOT set in .env     ║\n` +
      `║                                                            ║\n` +
      `║  Google sign-in will fail until this is populated.        ║\n` +
      `║  Open frontend/.env and set the value, then restart.      ║\n` +
      `╚════════════════════════════════════════════════════════════╝\n`
    );
  }
}

// ── NextAuth configuration ────────────────────────────────────────────────────

export const { handlers, auth, signIn, signOut } = NextAuth({
  // Auth.js v5 reads AUTH_SECRET; v4 compat alias NEXTAUTH_SECRET also accepted.
  secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,

  // ── Session: JWT so FastAPI can verify tokens via shared secret ───────────
  // NOTE: PrismaAdapter intentionally omitted — conflicts with JWT strategy
  // in Auth.js v5. Google users are upserted manually in signIn().
  session: {
    strategy: "jwt",
  },

  // ── Providers ─────────────────────────────────────────────────────────────
  providers: [
    // Google OAuth
    GoogleProvider({
      clientId:     process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,

      // ── FIX: prevents "AccessDenied" when an email that was previously
      // registered via Credentials now signs in with Google (or vice-versa).
      // Without this, NextAuth treats them as separate accounts and blocks.
      allowDangerousEmailAccountLinking: true,
    }),

    // Credentials — email / password
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email:    { label: "Email",    type: "email"    },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required.");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
        });

        if (!user || !user.password) {
          throw new Error("No account found with this email.");
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!isPasswordValid) {
          throw new Error("Incorrect password.");
        }

        return user;
      },
    }),
  ],

  // ── Callbacks ─────────────────────────────────────────────────────────────
  callbacks: {
    // ── signIn: upsert Google users into our DB ────────────────────────────
    // No PrismaAdapter → Google OAuth users are not auto-persisted.
    // We manually upsert here so they always exist in our User table.
    async signIn({ user, account, profile }) {
      // ── DIAGNOSTIC LOGGING (remove once Google sign-in is confirmed working)
      console.log("[auth][signIn] provider:", account?.provider);
      console.log("[auth][signIn] user:", { id: user.id, email: user.email, name: user.name });
      console.log("[auth][signIn] account:", account ? { provider: account.provider, type: account.type } : null);
      console.log("[auth][signIn] profile email:", (profile as any)?.email ?? "n/a");

      if (account?.provider === "google") {
        try {
          if (!user.email) {
            console.error("[auth][signIn] Google profile has no email — sign-in blocked.");
            return false;
          }

          const existing = await prisma.user.findUnique({
            where: { email: user.email },
          });

          if (!existing) {
            // New Google user — create with FOUNDER role (overwritten in /auth/post-google)
            const created = await prisma.user.create({
              data: {
                email: user.email,
                name:  user.name  ?? "Unnamed",
                image: user.image ?? null,
                role:  "FOUNDER",
              },
            });
            user.id = created.id;
            console.log("[auth][signIn] Created new Google user:", created.id);
          } else {
            user.id   = existing.id;
            (user as any).role = existing.role;
            console.log("[auth][signIn] Found existing user:", existing.id, "role:", existing.role);
          }

          // ── Always return true for Google sign-ins once we've handled the upsert
          return true;

        } catch (e) {
          // ── FIX: previously `return false` here silently killed the flow.
          // Now we log the full error to the terminal and still allow sign-in
          // IF the user object has a valid id (e.g. DB temporarily unreachable).
          console.error("[auth][signIn] Google upsert ERROR:", e);

          // Fallback: if the user.id was set before the error, allow through
          if (user.id) {
            console.warn("[auth][signIn] Falling back to existing user.id:", user.id);
            return true;
          }

          // Only block if we genuinely couldn't identify the user
          return false;
        }
      }

      // Credentials provider — always allow (authorize() already validated)
      return true;
    },

    // ── jwt: look up role from DB so it's always fresh ────────────────────
    async jwt({ token, user, account }) {
      if (user) {
        // First sign-in — user object is populated by provider or authorize()
        token.id    = user.id;
        token.email = user.email;
      }

      // Always refresh role + onboarding status from DB
      if (token.email) {
        try {
          const dbUser = await prisma.user.findUnique({
            where:  { email: token.email as string },
            select: {
              id: true,
              role: true,
              brandProfile: { select: { id: true } },
              creatorProfile: {
                select: {
                  id: true,
                  niche: true,
                  platforms: true,
                  followerCount: true,
                },
              },
            },
          });
          if (dbUser) {
            token.id   = dbUser.id;
            token.role = dbUser.role ?? null;
            token.onboardingCompleted = computeOnboardingCompleted(dbUser);
          }
        } catch {
          // DB unavailable — keep existing token values silently
        }
      }

      return token;
    },

    // ── session: expose id, role, and onboardingCompleted to client components
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id                  = token.id;
        (session.user as any).role                = token.role ?? null;
        (session.user as any).onboardingCompleted = Boolean(token.onboardingCompleted);
      }
      return session;
    },
  },

  pages: {
    signIn: "/auth/signin",
    signOut: "/auth/signout",
  },
});
