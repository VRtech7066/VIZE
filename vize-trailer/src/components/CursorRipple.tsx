import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

/**
 * Simulates a cursor arriving at (x, y) [percent of frame width/height],
 * then firing a click ripple starting at `clickFrame` (local frame).
 */
export const CursorRipple: React.FC<{
  x: number;
  y: number;
  arriveAtFrame: number;
  clickFrame: number;
}> = ({ x, y, arriveAtFrame, clickFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Cursor glides in from off-screen bottom-right toward the target.
  const arrival = spring({
    frame: Math.min(frame, arriveAtFrame),
    fps,
    config: { damping: 18, stiffness: 120, mass: 0.8 },
    durationInFrames: arriveAtFrame,
  });

  const cursorX = interpolate(arrival, [0, 1], [x + 18, x]);
  const cursorY = interpolate(arrival, [0, 1], [y + 14, y]);
  const cursorOpacity = interpolate(frame, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Click "press" — a quick scale-down/up punch on the cursor itself.
  const pressProgress = interpolate(
    frame,
    [clickFrame, clickFrame + 4, clickFrame + 10],
    [1, 0.8, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Ripple ring expanding outward from the click point.
  const rippleActive = frame >= clickFrame;
  const rippleProgress = interpolate(
    frame,
    [clickFrame, clickFrame + 24],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const rippleScale = interpolate(rippleProgress, [0, 1], [0.2, 3]);
  const rippleOpacity = interpolate(rippleProgress, [0, 1], [0.6, 0]);

  return (
    <>
      {rippleActive && (
        <div
          style={{
            position: "absolute",
            left: `${x}%`,
            top: `${y}%`,
            width: 60,
            height: 60,
            marginLeft: -30,
            marginTop: -30,
            borderRadius: "9999px",
            border: "2px solid #D72638",
            transform: `scale(${rippleScale})`,
            opacity: rippleOpacity,
            pointerEvents: "none",
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          left: `${cursorX}%`,
          top: `${cursorY}%`,
          opacity: cursorOpacity,
          transform: `scale(${pressProgress}) translate(-4px, -2px)`,
          pointerEvents: "none",
        }}
      >
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
          <path
            d="M4 2L20 12L12 13L9 21L4 2Z"
            fill="white"
            stroke="black"
            strokeWidth="1"
          />
        </svg>
      </div>
    </>
  );
};
