"use client";
/**
 * components/ui/vize-logo.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Minimalist geometric architectural "V" monogram paired with the "VIZE"
 * serif wordmark. Uses React useId() so multiple instances never collide on
 * SVG <defs> IDs.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useId } from "react";
import { motion } from "framer-motion";

type LogoVariant = "blush" | "crimson" | "mono";

interface VizeLogoProps {
  size?: number;
  variant?: LogoVariant;
  /** If true, the SVG strokes draw in on mount (used in Preloader). */
  animate?: boolean;
  /** Whether to render the "VIZE" serif wordmark alongside the monogram. */
  showWordmark?: boolean;
  className?: string;
}

export function VizeLogo({
  size = 28,
  variant = "blush",
  animate = false,
  showWordmark = true,
  className = "",
}: VizeLogoProps) {
  const uid = useId().replace(/:/g, "");
  const gradId = `vize-v-grad-${variant}-${uid}`;

  const palette = {
    blush: {
      primary: "#FBE4E3",
      accent: "#D72638",
      wordmark: "#FBE4E3",
    },
    crimson: {
      primary: "#D72638",
      accent: "#FBE4E3",
      wordmark: "#FBE4E3",
    },
    mono: {
      primary: "#F4F4F5",
      accent: "#A1A1AA",
      wordmark: "#F4F4F5",
    },
  }[variant];

  const drawTransition = { duration: 1.0, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <span
      className={`inline-flex items-center gap-2.5 select-none ${className}`}
      style={{ lineHeight: 1 }}
    >
      <svg
        viewBox="0 0 36 36"
        width={size}
        height={size}
        fill="none"
        aria-label="Vize logo mark"
        style={{ flexShrink: 0 }}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.primary} />
            <stop offset="100%" stopColor={palette.accent} />
          </linearGradient>
        </defs>

        {/* Architectural left wing of the V */}
        <motion.path
          d="M 5 6 L 18 30 L 31 6"
          stroke={`url(#${gradId})`}
          strokeWidth={2.4}
          strokeLinecap="square"
          strokeLinejoin="miter"
          initial={animate ? { pathLength: 0, opacity: 0 } : undefined}
          animate={animate ? { pathLength: 1, opacity: 1 } : undefined}
          transition={animate ? drawTransition : undefined}
        />

        {/* Inner precision facet */}
        <motion.path
          d="M 11.5 6 L 18 18.5 L 24.5 6"
          stroke={palette.accent}
          strokeWidth={1.6}
          strokeLinecap="square"
          strokeLinejoin="miter"
          initial={animate ? { pathLength: 0, opacity: 0 } : undefined}
          animate={animate ? { pathLength: 1, opacity: 1 } : undefined}
          transition={animate ? { ...drawTransition, delay: 0.25 } : undefined}
        />

        {/* Crimson apex anchor */}
        <motion.rect
          x="16.5"
          y="4.5"
          width="3"
          height="3"
          transform="rotate(45 18 6)"
          fill={palette.accent}
          initial={animate ? { scale: 0, opacity: 0 } : undefined}
          animate={animate ? { scale: 1, opacity: 1 } : undefined}
          transition={animate ? { duration: 0.4, delay: 0.55 } : undefined}
        />
      </svg>

      {showWordmark && (
        <span
          style={{
            fontFamily: "var(--font-cormorant, ui-serif, Georgia, serif)",
            fontSize: `${Math.max(16, Math.round(size * 0.72))}px`,
            fontWeight: 400,
            letterSpacing: "0.24em",
            textTransform: "uppercase",
            color: palette.wordmark,
            lineHeight: 1,
          }}
        >
          VIZE
        </span>
      )}
    </span>
  );
}
