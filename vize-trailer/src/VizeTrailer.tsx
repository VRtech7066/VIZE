import React from "react";
import { AbsoluteFill, Sequence, CalculateMetadataFunction } from "remotion";
import { z } from "zod";

import { TheHook }           from "./scenes/KineticText";
import { DealRoomUI }        from "./scenes/DealRoomUI";
import { StudioShowcase }    from "./scenes/StudioShowcase";
import { MediaReviewStudio } from "./scenes/MediaReviewStudio";
import { BrandDashboard }    from "./scenes/BrandDashboard";
import { Outro }             from "./scenes/Outro";

// ── Props schema (Remotion zod-types) ────────────────────────────────────────
export const vizeTrailerSchema = z.object({
  headline: z.string(),
  logo:     z.string(),
  ctaLabel: z.string(),
});

type VizeTrailerProps = z.infer<typeof vizeTrailerSchema>;

// ── Scene timeline (30 fps) ──────────────────────────────────────────────────
// Single source of truth — calculateMetadata derives total duration from this.
export const SCENE = {
  hook:    { from:   0, durationInFrames: 120 }, // 0   – 120  (4s)
  inbox:   { from: 120, durationInFrames: 150 }, // 120 – 270  (5s)
  create:  { from: 270, durationInFrames: 240 }, // 270 – 510  (8s)
  review:  { from: 510, durationInFrames: 210 }, // 510 – 720  (7s)
  dash:    { from: 720, durationInFrames:  90 }, // 720 – 810  (3s)
  outro:   { from: 810, durationInFrames:  90 }, // 810 – 900  (3s)
  //                                                Total: 900 frames = 30s
} as const;

// ── calculateMetadata ─────────────────────────────────────────────────────────
// Per Remotion best-practices: compute duration from SCENE map so Root.tsx
// and the composition stay in sync via a single source of truth.
export const calculateVizeMetadata: CalculateMetadataFunction<VizeTrailerProps> =
  async ({ props }) => {
    const last = SCENE.outro;
    return {
      durationInFrames: last.from + last.durationInFrames, // 900
      props,
    };
  };

// ── Main composition ──────────────────────────────────────────────────────────
export const VizeTrailer: React.FC<VizeTrailerProps> = ({ headline, logo, ctaLabel }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#3F0D12", overflow: "hidden" }}>

      {/* Scene 1: The Hook — 0-120 */}
      <Sequence from={SCENE.hook.from} durationInFrames={SCENE.hook.durationInFrames}>
        <TheHook />
      </Sequence>

      {/* Scene 2: Inbound Deal Feed — 120-270 */}
      <Sequence from={SCENE.inbox.from} durationInFrames={SCENE.inbox.durationInFrames}>
        <DealRoomUI />
      </Sequence>

      {/* Scene 3: Deal Room Creation — 270-510 */}
      <Sequence from={SCENE.create.from} durationInFrames={SCENE.create.durationInFrames}>
        <StudioShowcase ctaLabel={ctaLabel} />
      </Sequence>

      {/* Scene 4: Media Review Studio — 510-720 */}
      <Sequence from={SCENE.review.from} durationInFrames={SCENE.review.durationInFrames}>
        <MediaReviewStudio />
      </Sequence>

      {/* Scene 5: Brand Dashboard — 720-810 */}
      <Sequence from={SCENE.dash.from} durationInFrames={SCENE.dash.durationInFrames}>
        <BrandDashboard />
      </Sequence>

      {/* Scene 6: Outro — 810-900 */}
      <Sequence from={SCENE.outro.from} durationInFrames={SCENE.outro.durationInFrames}>
        <Outro logo={logo} />
      </Sequence>

    </AbsoluteFill>
  );
};
