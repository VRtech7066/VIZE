"use server";
/**
 * app/actions/discovery.ts — Vize · Discovery Anonymizer & Conditional Reveal
 * ─────────────────────────────────────────────────────────────────────────────
 * SCHEMA MAPPING (real entities vs. prompt terminology):
 *
 *   Prompt "creator"    → prisma.creatorProfile
 *   Prompt "Deal"       → prisma.connection  (Connection model)
 *   Prompt "brandId"    → BrandProfile.id
 *   Prompt "creatorId"  → CreatorProfile.id
 *   PII (name, email)   → User model via creatorProfile.user relation
 *
 * DATA-GATING ARCHITECTURE:
 *   ┌─────────────────────────────────────────────────────────┐
 *   │  ANONYMOUS LAYER (always safe to send to client)        │
 *   │  CreatorProfile: id, niche, platforms, followerCount,   │
 *   │  engagementRate, aestheticVibe, primaryPlatforms,       │
 *   │  minimumRate, isVerified                                │
 *   │  + synthetic displayName: "Creator #XXXX"              │
 *   └──────────────────────────┬──────────────────────────────┘
 *                              │  Gate: Connection (non-REJECTED) exists?
 *                              ▼
 *   ┌─────────────────────────────────────────────────────────┐
 *   │  REVEALED LAYER (only after structural deal exists)     │
 *   │  + user.name, user.image                                │
 *   │  ⚠ user.email is NEVER returned — email stays gated    │
 *   │    even inside a deal, enforced at the DB select level  │
 *   └─────────────────────────────────────────────────────────┘
 *
 * ConnectionStatus enum: PENDING | ACCEPTED | REJECTED
 * Identity is unlocked when ANY non-REJECTED Connection exists.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { auth }   from "@/auth";
import { prisma } from "@/lib/prisma";
import { Prisma }  from "@/generated/prisma";

// ── Shared select objects — the physical DB-level firewall ─────────────────

/**
 * ANONYMOUS SELECT — zero PII.
 * The `user` relation is entirely excluded, which means name/email/image
 * never leave the database for un-gated requests.
 */
const ANON_SELECT = {
  id:              true,
  niche:           true,
  platforms:       true,
  followerCount:   true,
  engagementRate:  true,
  aestheticVibe:   true,
  primaryPlatforms:true,
  minimumRate:     true,
  isVerified:      true,
  createdAt:       true,
  // user relation: intentionally OMITTED — name/email never exposed
} as const;

/**
 * REVEALED SELECT — name + avatar unlocked, email still gated.
 * Even after a deal is formed, email stays server-only.
 */
const REVEALED_SELECT = {
  ...ANON_SELECT,
  user: {
    select: {
      name:  true,
      image: true,
      // email: intentionally OMITTED — never revealed, even post-deal
    },
  },
} as const;

// ── Types ─────────────────────────────────────────────────────────────────────

export interface DiscoveryFilters {
  niche?:              string;
  aestheticVibe?:      string;
  platform?:           string;    // must be in platforms[]
  minEngagementRate?:  number;
  maxEngagementRate?:  number;
  minFollowerCount?:   number;
  maxFollowerCount?:   number;
  isVerified?:         boolean;
  limit?:              number;    // default 20, max 50
  offset?:             number;
}

export type AnonCreatorResult = {
  id:              string;
  displayName:     string;  // "Creator #XXXX" — synthetic, not from DB
  niche:           string;
  platforms:       string[];
  followerCount:   number;
  engagementRate:  number;
  aestheticVibe:   string | null;
  primaryPlatforms:string[];
  minimumRate:     string | null;
  isVerified:      boolean;
  createdAt:       Date;
};

export type RevealedCreatorResult = AnonCreatorResult & {
  name:  string | null;
  image: string | null;
  // email: deliberately absent from this type — enforced by type system
};

export interface DiscoveryError {
  success: false;
  code:    "UNAUTHORIZED" | "FORBIDDEN" | "NOT_FOUND" | "DB_ERROR" | "VALIDATION_ERROR";
  message: string;
}

// ── Helper: brand ownership verification ─────────────────────────────────────

/**
 * Verifies that the authenticated session user owns the given BrandProfile.
 * Returns the BrandProfile.id on success, or a DiscoveryError on failure.
 * Prevents any user from querying on behalf of a different brand.
 */
async function verifyBrandOwnership(
  sessionUserId: string,
  brandId:       string,
): Promise<true | DiscoveryError> {

  const brand = await prisma.brandProfile.findUnique({
    where:  { id: brandId },
    select: { id: true, userId: true },
  });

  if (!brand) {
    return {
      success: false,
      code:    "NOT_FOUND",
      message: "Brand profile not found.",
    };
  }

  if (brand.userId !== sessionUserId) {
    return {
      success: false,
      code:    "FORBIDDEN",
      message: "You do not have access to this brand profile.",
    };
  }

  return true;
}

// ── Helper: synthetic display name injection ─────────────────────────────────

function makeDisplayName(creatorId: string): string {
  // Last 4 chars of cuid, uppercased — reproducible but non-identifying
  return `Creator #${creatorId.slice(-4).toUpperCase()}`;
}

function toAnonResult(raw: {
  id: string;
  niche: string;
  platforms: string[];
  followerCount: number;
  engagementRate: number;
  aestheticVibe: string | null;
  primaryPlatforms: string[];
  minimumRate: string | null;
  isVerified: boolean;
  createdAt: Date;
}): AnonCreatorResult {
  return {
    ...raw,
    displayName: makeDisplayName(raw.id),
  };
}

// ── 1. searchCreators — STRICT ANONYMITY ─────────────────────────────────────

/**
 * Returns a paginated, anonymized list of creators matching the given filters.
 * NO PII is ever included in the response — the `user` relation is excluded
 * at the Prisma select level, acting as a DB-level firewall.
 *
 * @param brandId  BrandProfile.id — must match the authenticated session
 * @param filters  Optional discovery filters
 */
export async function searchCreators(
  brandId: string,
  filters: DiscoveryFilters = {},
): Promise<{ data: AnonCreatorResult[] } | DiscoveryError> {

  // ── Auth guard ────────────────────────────────────────────────────────────
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, code: "UNAUTHORIZED", message: "Authentication required." };
  }

  // ── Brand ownership check ─────────────────────────────────────────────────
  const ownerCheck = await verifyBrandOwnership(session.user.id, brandId);
  if (ownerCheck !== true) return ownerCheck;

  // ── Sanitize pagination params ────────────────────────────────────────────
  const limit  = Math.min(filters.limit  ?? 20, 50);  // cap at 50
  const offset = Math.max(filters.offset ?? 0,  0);

  // ── Build where clause ────────────────────────────────────────────────────
  const where: Prisma.CreatorProfileWhereInput = {};

  if (filters.niche)
    where.niche = { contains: filters.niche, mode: "insensitive" };

  if (filters.aestheticVibe)
    where.aestheticVibe = { contains: filters.aestheticVibe, mode: "insensitive" };

  if (filters.platform)
    where.platforms = { has: filters.platform };

  if (filters.isVerified !== undefined)
    where.isVerified = filters.isVerified;

  if (filters.minEngagementRate !== undefined || filters.maxEngagementRate !== undefined) {
    where.engagementRate = {
      ...(filters.minEngagementRate !== undefined && { gte: filters.minEngagementRate }),
      ...(filters.maxEngagementRate !== undefined && { lte: filters.maxEngagementRate }),
    };
  }

  if (filters.minFollowerCount !== undefined || filters.maxFollowerCount !== undefined) {
    where.followerCount = {
      ...(filters.minFollowerCount !== undefined && { gte: filters.minFollowerCount }),
      ...(filters.maxFollowerCount !== undefined && { lte: filters.maxFollowerCount }),
    };
  }

  // ── Query — ANONYMOUS select only ────────────────────────────────────────
  try {
    const creators = await prisma.creatorProfile.findMany({
      where,
      select: ANON_SELECT,
      orderBy: [
        { isVerified:      "desc" },   // verified creators surface first
        { engagementRate:  "desc" },
      ],
      take: limit,
      skip: offset,
    });

    // Inject synthetic displayName — real name never touches the response
    const data: AnonCreatorResult[] = creators.map(toAnonResult);

    return { data };

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Database error.";
    console.error("[searchCreators] DB_ERROR:", message);
    return { success: false, code: "DB_ERROR", message };
  }
}

// ── 2. getCreatorProfile — CONDITIONAL REVEAL ────────────────────────────────

/**
 * Returns either an anonymized or a revealed creator profile depending on
 * whether a structural Deal (Connection) exists between the brand and creator.
 *
 * GATE CHECK: A non-REJECTED Connection through ANY of the brand's campaigns
 * qualifies as a deal — identity is then unlocked.
 *
 * @param brandId    BrandProfile.id — must match authenticated session
 * @param creatorId  CreatorProfile.id — the creator being viewed
 */
export async function getCreatorProfile(
  brandId:   string,
  creatorId: string,
): Promise<
  | { revealed: false;  profile: AnonCreatorResult }
  | { revealed: true;   profile: RevealedCreatorResult }
  | DiscoveryError
> {

  // ── Auth guard ────────────────────────────────────────────────────────────
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, code: "UNAUTHORIZED", message: "Authentication required." };
  }

  // ── Brand ownership check ─────────────────────────────────────────────────
  const ownerCheck = await verifyBrandOwnership(session.user.id, brandId);
  if (ownerCheck !== true) return ownerCheck;

  // ── Input validation ──────────────────────────────────────────────────────
  if (!creatorId) {
    return { success: false, code: "VALIDATION_ERROR", message: "creatorId is required." };
  }

  try {

    // ── STEP A: THE GATE CHECK ────────────────────────────────────────────
    // A Connection is the structural "Deal" — it gates identity reveal.
    // We traverse: BrandProfile → (userId) → User → BrandStrategy → Connection
    // and check whether any non-REJECTED Connection exists to this creator.
    const existingDeal = await prisma.connection.findFirst({
      where: {
        // Link back to this brand through any of their campaign strategies
        brandStrategy: {
          user: {
            brandProfile: { id: brandId },
          },
        },
        creatorProfileId: creatorId,
        // A deal "exists" if it hasn't been REJECTED.
        // PENDING = brand expressed interest, ACCEPTED = mutual agreement.
        status: {
          not: "REJECTED",
        },
      },
      select: {
        id:     true,
        status: true,
      },
    });

    const dealExists = existingDeal !== null;

    // ── STEP B: BRANCHING LOGIC ───────────────────────────────────────────

    if (!dealExists) {
      // ── NO DEAL — return anonymized profile ──────────────────────────────
      const creator = await prisma.creatorProfile.findUnique({
        where:  { id: creatorId },
        select: ANON_SELECT,          // user relation EXCLUDED at DB level
      });

      if (!creator) {
        return { success: false, code: "NOT_FOUND", message: "Creator not found." };
      }

      return {
        revealed: false,
        profile:  toAnonResult(creator),
      };

    } else {
      // ── DEAL EXISTS — return revealed profile ────────────────────────────
      // name + image are unlocked. email stays EXCLUDED even here.
      const creator = await prisma.creatorProfile.findUnique({
        where:  { id: creatorId },
        select: REVEALED_SELECT,      // includes user.name, user.image ONLY
      });

      if (!creator) {
        return { success: false, code: "NOT_FOUND", message: "Creator not found." };
      }

      const revealed: RevealedCreatorResult = {
        ...toAnonResult(creator),
        // Override displayName with real name if available, keep synthetic fallback
        displayName: creator.user?.name ?? makeDisplayName(creator.id),
        name:        creator.user?.name  ?? null,
        image:       creator.user?.image ?? null,
      };

      return { revealed: true, profile: revealed };
    }

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Database error.";
    console.error("[getCreatorProfile] DB_ERROR:", message);
    return { success: false, code: "DB_ERROR", message };
  }
}

// ── 3. checkDealGate — lightweight boolean gate for UI rendering ──────────────

/**
 * Returns only whether a deal exists between a brand and creator.
 * Used by UI components to decide whether to render "Connect" vs
 * "View Full Profile" — no creator data is exposed.
 *
 * @param brandId    BrandProfile.id
 * @param creatorId  CreatorProfile.id
 */
export async function checkDealGate(
  brandId:   string,
  creatorId: string,
): Promise<{ gated: boolean } | DiscoveryError> {

  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, code: "UNAUTHORIZED", message: "Authentication required." };
  }

  const ownerCheck = await verifyBrandOwnership(session.user.id, brandId);
  if (ownerCheck !== true) return ownerCheck;

  try {
    const deal = await prisma.connection.findFirst({
      where: {
        brandStrategy: {
          user: { brandProfile: { id: brandId } },
        },
        creatorProfileId: creatorId,
        status: { not: "REJECTED" },
      },
      select: { id: true },
    });

    return { gated: deal === null };

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Database error.";
    return { success: false, code: "DB_ERROR", message };
  }
}
