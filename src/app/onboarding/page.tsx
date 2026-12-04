"use client";
/**
 * app/onboarding/page.tsx — Vize · The Concierge Onboarding Flow
 * ───────────────────────────────────────────────────────────────────
 * "The Dossier" — Premium paper dossier on a dark desk.
 *
 * Palette (strict):
 *   #3F0D12 Deep Bordeaux — desk, card text, active pill BG
 *   #FBE4E3 Soft Blush    — dossier card surface
 *   #D72638 Crimson Silk  — diamond, Continue CTA, focus underlines
 *
 * Rules: No rounded corners. No shadows. No checkmark steppers.
 *        Underline-only inputs. Sharp-cornered selection pills.
 *
 * Logic:
 *   • Reads ?role= search param ("brand" | "creator")
 *   • 4-step state machine per role
 *   • Suspense wrapper required for useSearchParams (App Router rule)
 * ───────────────────────────────────────────────────────────────────
 */

import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
} from "next/font/google";
import {
  submitBrandDossier,
  submitCreatorDossier,
} from "@/app/actions/onboarding";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-jakarta",
  display: "swap",
});

// ── Types ─────────────────────────────────────────────────────────────────────
type Role = "brand" | "creator";

interface StepData {
  label: string;         // e.g. "BRAND CONTEXT"
  question: string;
  subtext: string;
  type: "pills" | "inputs";
  options?: string[];    // for pills
  fields?: { id: string; placeholder: string; label: string }[]; // for inputs
}

// ── Step Definitions ──────────────────────────────────────────────────────────
const BRAND_STEPS: StepData[] = [
  {
    label: "BRAND CONTEXT",
    question: "What defines your brand's core aesthetic?",
    subtext:
      "This helps our engine map you to creators with perfectly aligned visual identities.",
    type: "pills",
    options: [
      "Minimalist", "Bold & Graphic", "Playful", "Luxury",
      "Streetwear", "Editorial", "Documentary", "Cinematic",
    ],
  },
  {
    label: "CAMPAIGN OBJECTIVE",
    question: "What is your primary campaign objective?",
    subtext:
      "We'll filter creators by content format, audience intent, and platform strength.",
    type: "pills",
    options: [
      "Brand Awareness", "Product Launch", "Content Creation",
      "Community Building", "Long-term Partnership", "Event Coverage",
    ],
  },
  {
    label: "BUDGET RANGE",
    question: "What is your campaign investment range?",
    subtext:
      "Used to match creators at the appropriate tier. Confidential — never shared publicly.",
    type: "pills",
    options: [
      "₹50K – ₹1L", "₹1L – ₹5L", "₹5L – ₹20L",
      "₹20L – ₹50L", "₹50L+", "To be discussed",
    ],
  },
  {
    label: "BRAND IDENTITY",
    question: "Let's put a name to your vision.",
    subtext:
      "Final details before we build your match dossier.",
    type: "inputs",
    fields: [
      { id: "brandName", placeholder: "e.g. House of Honey", label: "Brand Name" },
      { id: "website", placeholder: "e.g. www.yourbrand.com", label: "Website" },
      { id: "email", placeholder: "e.g. partnerships@yourbrand.com", label: "Contact Email" },
    ],
  },
];

const CREATOR_STEPS: StepData[] = [
  {
    label: "CREATIVE NICHE",
    question: "What is your primary creative niche?",
    subtext:
      "Our engine goes beyond category tags — but this gives us a strong starting signal.",
    type: "pills",
    options: [
      "Fashion", "Lifestyle", "Technology", "Food & Drink",
      "Travel", "Fitness & Wellness", "Art & Design", "Music & Culture",
    ],
  },
  {
    label: "VISUAL IDENTITY",
    question: "Describe your signature visual aesthetic.",
    subtext:
      "Brands get matched to you based on this — be specific. 'Cinematic' beats 'Nice'.",
    type: "pills",
    options: [
      "Dark & Moody", "Light & Airy", "Bold & Saturated",
      "Minimal & Clean", "Documentary", "Cinematic & Filmic",
    ],
  },
  {
    label: "PLATFORM PRESENCE",
    question: "Where does your primary audience live?",
    subtext:
      "Select all that apply. We'll weight matches toward your strongest platform.",
    type: "pills",
    options: [
      "Instagram", "YouTube", "TikTok", "Pinterest",
      "LinkedIn", "X / Twitter",
    ],
  },
  {
    label: "YOUR IDENTITY",
    question: "Your name is your brand.",
    subtext:
      "Final step. Your dossier is almost ready.",
    type: "inputs",
    fields: [
      { id: "creatorName", placeholder: "e.g. Ishaan Verma", label: "Your Name" },
      { id: "handle", placeholder: "e.g. @ishaanverma", label: "Primary Handle" },
      { id: "email", placeholder: "e.g. hello@ishaanverma.com", label: "Contact Email" },
    ],
  },
];

// ── Underline text input ──────────────────────────────────────────────────────
function DossierInput({
  id,
  label,
  placeholder,
  value,
  onChange,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <div style={{ marginBottom: "2.25rem" }}>
      <label
        htmlFor={id}
        style={{
          fontFamily: "var(--font-jakarta)",
          fontSize: "9px",
          letterSpacing: "0.28em",
          textTransform: "uppercase",
          color: focused ? "#D72638" : "rgba(63,13,18,0.45)",
          display: "block",
          marginBottom: "0.5rem",
          transition: "color 0.2s",
        }}
      >
        {label}
      </label>
      <input
        id={id}
        type={id === "email" ? "email" : id === "website" ? "url" : "text"}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width: "100%",
          background: "transparent",
          border: "none",
          borderBottom: `1px solid ${focused ? "#D72638" : "rgba(63,13,18,0.22)"}`,
          borderRadius: 0,
          padding: "0.75rem 0",
          fontSize: "clamp(1rem, 2vw, 1.2rem)",
          color: "#3F0D12",
          outline: "none",
          fontFamily: "var(--font-jakarta)",
          fontWeight: 300,
          transition: "border-color 0.2s",
        }}
        // Remove all browser chrome
        className="placeholder:text-[#3F0D12]/25"
      />
    </div>
  );
}

// ── Selection pill ────────────────────────────────────────────────────────────
function Pill({
  label,
  active,
  onClick,
  multi,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  multi?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        padding: "0.75rem 1.5rem",
        borderRadius: 0,
        border: `1px solid ${active ? "#3F0D12" : "rgba(63,13,18,0.20)"}`,
        backgroundColor: active ? "#3F0D12" : "transparent",
        color: active ? "#FBE4E3" : "#3F0D12",
        fontFamily: "var(--font-jakarta)",
        fontSize: "10px",
        fontWeight: 600,
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        cursor: "pointer",
        transition: "background-color 0.18s, border-color 0.18s, color 0.18s",
      }}
    >
      {label}
    </button>
  );
}

// ── Dossier card ──────────────────────────────────────────────────────────────
function DossierCard() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const role: Role =
    searchParams.get("role") === "creator" ? "creator" : "brand";
  const steps = role === "brand" ? BRAND_STEPS : CREATOR_STEPS;
  const totalSteps = steps.length;

  const [currentStep, setCurrentStep] = useState(1); // 1-indexed
  const [pillSelections, setPillSelections] = useState<
    Record<number, string[]>
  >({});
  const [inputValues, setInputValues] = useState<
    Record<number, Record<string, string>>
  >({});

  // ── Submission state ────────────────────────────────────────────
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError]   = useState<string | null>(null);

  const step = steps[currentStep - 1];
  const stepNum = String(currentStep).padStart(2, "0");
  const totalNum = String(totalSteps).padStart(2, "0");

  // Multi-select for pills — platform step allows multiple
  const isMulti = step.label === "PLATFORM PRESENCE";

  function togglePill(option: string) {
    const current = pillSelections[currentStep] ?? [];
    if (isMulti) {
      setPillSelections((prev) => ({
        ...prev,
        [currentStep]: current.includes(option)
          ? current.filter((o) => o !== option)
          : [...current, option],
      }));
    } else {
      setPillSelections((prev) => ({ ...prev, [currentStep]: [option] }));
    }
  }

  function handleInputChange(fieldId: string, value: string) {
    setInputValues((prev) => ({
      ...prev,
      [currentStep]: { ...(prev[currentStep] ?? {}), [fieldId]: value },
    }));
  }

  async function handleContinue() {
    setSubmitError(null);

    if (currentStep < totalSteps) {
      setCurrentStep((s) => s + 1);
      return;
    }

    // ── Final step: fire the dossier server action ───────────────
    setIsSubmitting(true);

    try {
      let result;

      if (role === "brand") {
        // Accumulate brand payload from across all 4 steps.
        result = await submitBrandDossier({
          aestheticNiche: pillSelections[1]?.[0] ?? "",
          objective:      pillSelections[2]?.[0] ?? "",
          budgetTier:     pillSelections[3]?.[0] ?? "",
          brandName:      inputValues[4]?.["brandName"],
          website:        inputValues[4]?.["website"],
        });
      } else {
        // Accumulate creator payload from across all 4 steps.
        result = await submitCreatorDossier({
          aestheticVibe:    pillSelections[2]?.[0] ?? "",
          primaryPlatforms: pillSelections[3]       ?? [],
          minimumRate:      "", // creator flow has no budget step
          creatorName:      inputValues[4]?.["creatorName"],
          handle:           inputValues[4]?.["handle"],
        });
      }

      if (result.success) {
        // Soft navigation — JWT callback will refresh role on next request.
        router.push(result.redirectTo);
      } else {
        setSubmitError(result.error);
      }
    } catch (err) {
      console.error("[onboarding] unexpected error", err);
      setSubmitError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleBack() {
    if (currentStep > 1) setCurrentStep((s) => s - 1);
  }

  return (
    <div
      style={{
        backgroundColor: "#FBE4E3",
        borderRadius: 0,
        width: "100%",
        maxWidth: "720px",
        boxShadow: "none",
        padding: "clamp(2.5rem, 6vw, 5rem)",
        display: "flex",
        flexDirection: "column",
        minHeight: "540px",
      }}
    >
      {/* ── Editorial step counter ────────────────────────────── */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "3rem",
        }}
      >
        {/* Crimson diamond */}
        <div
          style={{
            width: "7px",
            height: "7px",
            backgroundColor: "#D72638",
            transform: "rotate(45deg)",
            flexShrink: 0,
          }}
        />

        {/* Step label */}
        <p
          style={{
            fontFamily: "var(--font-jakarta)",
            fontSize: "10px",
            letterSpacing: "0.28em",
            textTransform: "uppercase",
            fontWeight: 700,
            color: "rgba(63,13,18,0.35)",
          }}
        >
          STEP {stepNum} / {totalNum} — {step.label}
        </p>
      </div>

      {/* ── The question ──────────────────────────────────────── */}
      <h1
        style={{
          fontFamily: "var(--font-cormorant)",
          fontSize: "clamp(1.8rem, 4vw, 2.75rem)",
          fontWeight: 300,
          fontStyle: "italic",
          color: "#3F0D12",
          lineHeight: 1.15,
          marginBottom: "1rem",
          letterSpacing: "-0.01em",
        }}
      >
        {step.question}
      </h1>

      {/* ── Subtext ───────────────────────────────────────────── */}
      <p
        style={{
          fontFamily: "var(--font-jakarta)",
          fontSize: "clamp(0.8rem, 1.4vw, 0.875rem)",
          color: "rgba(63,13,18,0.52)",
          lineHeight: 1.7,
          marginBottom: "2.75rem",
          maxWidth: "480px",
        }}
      >
        {step.subtext}
      </p>

      {/* ── Input area ────────────────────────────────────────── */}
      <div style={{ flex: 1 }}>
        {step.type === "pills" && step.options && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.6rem",
            }}
          >
            {step.options.map((option) => (
              <Pill
                key={option}
                label={option}
                active={(pillSelections[currentStep] ?? []).includes(option)}
                onClick={() => togglePill(option)}
                multi={isMulti}
              />
            ))}
          </div>
        )}

        {step.type === "inputs" && step.fields && (
          <div>
            {step.fields.map((field) => (
              <DossierInput
                key={field.id}
                id={field.id}
                label={field.label}
                placeholder={field.placeholder}
                value={inputValues[currentStep]?.[field.id] ?? ""}
                onChange={(v) => handleInputChange(field.id, v)}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Navigation bar ────────────────────────────────────── */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: "3.5rem",
          borderTop: "1px solid rgba(63,13,18,0.10)",
          paddingTop: "2rem",
        }}
      >
        {/* Back link */}
        {currentStep > 1 ? (
          <button
            type="button"
            onClick={handleBack}
            style={{
              fontFamily: "var(--font-jakarta)",
              fontSize: "10px",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "rgba(63,13,18,0.35)",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 0,
              transition: "color 0.2s",
            }}
            onMouseEnter={(e) =>
              ((e.target as HTMLElement).style.color = "#3F0D12")
            }
            onMouseLeave={(e) =>
              ((e.target as HTMLElement).style.color = "rgba(63,13,18,0.35)")
            }
          >
            ← PREVIOUS
          </button>
        ) : (
          /* Home link on step 1 */
          <Link
            href="/"
            style={{
              fontFamily: "var(--font-jakarta)",
              fontSize: "10px",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "rgba(63,13,18,0.35)",
              textDecoration: "none",
              transition: "color 0.2s",
            }}
          >
            ← BACK TO VIZE
          </Link>
        )}

        {/* Continue / Submit */}
        <button
          type="button"
          onClick={handleContinue}
          disabled={isSubmitting}
          style={{
            backgroundColor: "#D72638",
            color: "#FBE4E3",
            fontFamily: "var(--font-jakarta)",
            fontSize: "10px",
            fontWeight: 600,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            border: "none",
            borderRadius: 0,
            padding: "1.1rem 2.75rem",
            cursor: isSubmitting ? "not-allowed" : "pointer",
            opacity: isSubmitting ? 0.55 : 1,
            transition: "background-color 0.2s, opacity 0.2s",
          }}
          onMouseEnter={(e) => {
            if (!isSubmitting)
              (e.target as HTMLElement).style.backgroundColor = "#98111E";
          }}
          onMouseLeave={(e) => {
            (e.target as HTMLElement).style.backgroundColor = "#D72638";
          }}
        >
          {isSubmitting
            ? "ENCRYPTING…"
            : currentStep === totalSteps
            ? "COMPLETE DOSSIER"
            : "CONTINUE →"}
        </button>
      </div>

      {/* ── Inline error message ───────────────────────────────── */}
      {submitError && (
        <p
          style={{
            fontFamily: "var(--font-jakarta)",
            fontSize: "10px",
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            color: "#D72638",
            marginTop: "1.25rem",
            textAlign: "right",
          }}
        >
          ✦ {submitError}
        </p>
      )}
    </div>
  );
}

// ── Page shell ────────────────────────────────────────────────────────────────
export default function OnboardingPage() {
  return (
    <div
      className={`${cormorant.variable} ${jakarta.variable}`}
      style={{
        backgroundColor: "#3F0D12",
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem",
        position: "relative",
      }}
    >
      {/* Vize brand mark — top-left */}
      <div
        style={{
          position: "absolute",
          top: "1.75rem",
          left: "2rem",
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
        }}
      >
        <div
          style={{
            width: "6px",
            height: "6px",
            backgroundColor: "#D72638",
            transform: "rotate(45deg)",
          }}
        />
        <span
          style={{
            fontFamily: "var(--font-cormorant)",
            fontSize: "1rem",
            fontWeight: 400,
            letterSpacing: "0.25em",
            color: "#FBE4E3",
            textTransform: "uppercase",
          }}
        >
          VIZE
        </span>
      </div>

      {/* Step indicator progress marks — top-right */}
      <div
        style={{
          position: "absolute",
          top: "1.75rem",
          right: "2rem",
          display: "flex",
          gap: "0.5rem",
          alignItems: "center",
        }}
      >
        {/* Rendered inside Suspense, so we don't have searchParams here.
            This is a visual flourish only — static 4 dots. */}
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            style={{
              width: "4px",
              height: "4px",
              backgroundColor: "rgba(251,228,227,0.18)",
              transform: "rotate(45deg)",
            }}
          />
        ))}
      </div>

      {/* Dossier card — wrapped in Suspense for useSearchParams (App Router) */}
      <Suspense
        fallback={
          <div
            style={{
              color: "#FBE4E3",
              fontFamily: "var(--font-jakarta)",
              fontSize: "10px",
              letterSpacing: "0.3em",
              textTransform: "uppercase",
            }}
          >
            Preparing your dossier…
          </div>
        }
      >
        <DossierCard />
      </Suspense>
    </div>
  );
}
