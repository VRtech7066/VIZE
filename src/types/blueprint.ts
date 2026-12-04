/**
 * types/blueprint.ts — Vize · Alignment Blueprint TypeScript interfaces
 * ─────────────────────────────────────────────────────────────────────
 * Strict reflection of the Python Pydantic output from:
 *   GET /api/v1/engine/blueprints/{brand_id}
 *
 * Keep in sync with api/engine.py → list_blueprints() SQL projection.
 */

// ── Score breakdown (matches Python ScoreResult.breakdown dict) ────────────────
export interface DimensionBreakdown {
  awarded:   number;    // Points awarded for this dimension
  max:       number;    // Maximum possible (40 | 30 | 30)
  weight:    string;    // Human label e.g. "40%"
  reasoning: string;    // Why points were awarded or lost
}

export interface ScoreBreakdown {
  aesthetic: DimensionBreakdown;
  budget:    DimensionBreakdown;
  objective: DimensionBreakdown;
}

// ── Single blueprint row (SQL JOIN across AlignmentBlueprint + CreatorProfile + User) ───
export interface BlueprintRow {
  // AlignmentBlueprint fields
  id:             string;
  brandId:        string;
  creatorId:      string;
  alignmentScore: number;           // 0–100
  status:         BlueprintStatus;
  scoreBreakdown: ScoreBreakdown | null;
  engineVersion:  string | null;
  createdAt:      string;           // ISO timestamp
  updatedAt:      string;

  // CreatorProfile dossier fields
  aestheticVibe:    string | null;
  primaryPlatforms: string[];
  minimumRate:      string | null;
  niche:            string;

  // User fields (via JOIN)
  creator_name:  string | null;
  creator_image: string | null;
}

export type BlueprintStatus =
  | "PENDING"
  | "ALIGNED"
  | "REJECTED"
  | "CONTRACTED";

// ── Engine evaluation response (POST /evaluate) ───────────────────────────────
export interface EvaluateResponse {
  brand_id:        string;
  total_creators:  number;
  evaluated:       number;
  above_threshold: number;
  threshold:       number;
  engine_version:  string;
  blueprints:      BlueprintResult[];
}

export interface BlueprintResult {
  creator_id:      string;
  creator_user_id: string;
  score:           number;
  status:          string;
  written_to_db:   boolean;
  breakdown:       ScoreBreakdown;
}
