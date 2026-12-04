import { interpolate, Easing } from "remotion";

/**
 * Returns a transform + opacity + blur pair for a fast horizontal
 * "whip-pan" entrance. Call with the *local* frame of the scene that is
 * being whipped into view (i.e. frame relative to that Sequence's start).
 *
 * durationInFrames controls how long the whip lasts — keep it short
 * (8-14 frames) for a punchy, energetic cut.
 */
export const whipPanIn = (
  frame: number,
  durationInFrames: number = 10
) => {
  const progress = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const translateX = interpolate(progress, [0, 1], [400, 0]);
  const blur = interpolate(progress, [0, 1], [24, 0]);
  const opacity = interpolate(frame, [0, durationInFrames * 0.6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return {
    transform: `translateX(${translateX}px)`,
    filter: `blur(${blur}px)`,
    opacity,
  };
};
