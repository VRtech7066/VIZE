/**
 * components/forms/creative-brief.tsx
 * Multi-step conversational form — House-of-Honey editorial design.
 * Underline-only inputs, crimson progress bar, bordeaux/blush palette.
 * Zero neon, zero glassmorphism.
 */
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { z } from "zod";
import { apiPost } from "@/lib/api-client";

// ── Schema ────────────────────────────────────────────────────────────────────
const schema = z.object({
  brand_name:      z.string().min(2, "Brand name must be at least 2 characters"),
  industry:        z.string().min(2, "Please specify an industry"),
  target_audience: z.string().min(5, "Describe your target audience"),
  location:        z.string().min(2, "Specify a target location"),
  budget:          z.string().min(1, "Budget range is required"),
  tone:            z.string().min(1, "Select a brand tone"),
});

type BriefForm = z.infer<typeof schema>;

// ── Step config ───────────────────────────────────────────────────────────────
const STEPS = [
  { id: 0, question: "What is your brand called?",            hint: "The name you want to build.",                            fields: ["brand_name"] as const },
  { id: 1, question: "Which industry are you disrupting?",    hint: "e.g. Health & Wellness, Fashion, FinTech, Gaming…",      fields: ["industry"] as const },
  { id: 2, question: "Who is your ideal customer?",           hint: "Age, interests, behaviours — paint a picture.",          fields: ["target_audience"] as const },
  { id: 3, question: "Where are you launching?",              hint: "City, country or region you are targeting.",             fields: ["location"] as const },
  { id: 4, question: "What is your campaign budget range?",   hint: "e.g. ₹5L–₹20L, $50K+, bootstrapped",                   fields: ["budget"] as const },
  { id: 5, question: "Choose your brand tone.",               hint: "The personality of your brand voice.",                   fields: ["tone"] as const },
] as const;

const TONES = ["Bold & Edgy", "Minimalist", "Playful", "Luxury", "Authentic", "Tech-Forward"];

const stepVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
  center: { x: 0, opacity: 1, transition: { duration: 0.38, ease: "easeOut" as const } },
  exit: (dir: number) => ({ x: dir > 0 ? -40 : 40, opacity: 0, transition: { duration: 0.25 } }),
};

interface CreativeBriefProps {
  onResult:  (data: unknown) => void;
  onLoading: (loading: boolean) => void;
}

// ── Shared underline input style ──────────────────────────────────────────────
const lineInput: React.CSSProperties = {
  background: "transparent",
  border: "none",
  borderBottom: "1px solid rgba(63,13,18,0.25)",
  borderRadius: 0,
  padding: "14px 0",
  color: "#3F0D12",
  fontSize: "15px",
  width: "100%",
  outline: "none",
};

export function CreativeBrief({ onResult, onLoading }: CreativeBriefProps) {
  const [step, setStep] = useState(0);
  const [dir,  setDir]  = useState(1);

  const { register, handleSubmit, trigger, watch, setValue, formState: { errors } } =
    useForm<BriefForm>({ resolver: zodResolver(schema) });

  const next = async () => {
    const valid = await trigger(STEPS[step].fields as any);
    if (!valid) return;
    setDir(1);
    setStep((s) => s + 1);
  };

  const back = () => { setDir(-1); setStep((s) => s - 1); };

  const onSubmit = async (data: BriefForm) => {
    onLoading(true);
    try {
      const result = await apiPost("/api/generate-business", data);
      onResult(result);
    } catch (e) {
      console.error(e);
    } finally {
      onLoading(false);
    }
  };

  const currentStep = STEPS[step];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="relative min-h-[320px]">

      {/* ── Progress bar — thin crimson segments ── */}
      <div className="flex gap-1 mb-10">
        {STEPS.map((_, i) => (
          <motion.div
            key={i}
            animate={{ backgroundColor: i <= step ? "#D72638" : "rgba(63,13,18,0.15)" }}
            transition={{ duration: 0.4 }}
            style={{ height: 2, flex: 1 }}
          />
        ))}
      </div>

      <AnimatePresence custom={dir} mode="wait">
        <motion.div
          key={step}
          custom={dir}
          variants={stepVariants}
          initial="enter"
          animate="center"
          exit="exit"
          className="space-y-8"
        >
          {/* Question */}
          <div>
            <p
              className="text-[9px] uppercase tracking-[0.28em] mb-2"
              style={{ color: "rgba(63,13,18,0.38)" }}
            >
              Step {step + 1} of {STEPS.length}
            </p>
            <h2
              style={{
                fontFamily: "var(--font-cormorant)",
                fontSize: "clamp(1.4rem, 2.4vw, 1.9rem)",
                fontWeight: 400,
                color: "#3F0D12",
                lineHeight: 1.25,
              }}
            >
              {currentStep.question}
            </h2>
            <p
              className="text-sm mt-1"
              style={{ color: "rgba(63,13,18,0.45)" }}
            >
              {currentStep.hint}
            </p>
          </div>

          {/* Field */}
          {currentStep.id === 5 ? (
            /* Tone selector — editorial pill grid */
            <div className="grid grid-cols-3 gap-2">
              {TONES.map((t) => {
                const selected = watch("tone") === t;
                return (
                  <button
                    type="button"
                    key={t}
                    onClick={() => setValue("tone", t)}
                    className="py-3 text-[11px] uppercase tracking-widest font-medium transition-all duration-200"
                    style={{
                      border: selected ? "1px solid #D72638" : "1px solid rgba(63,13,18,0.18)",
                      background: selected ? "rgba(215,38,56,0.08)" : "transparent",
                      color: selected ? "#D72638" : "rgba(63,13,18,0.50)",
                      cursor: "pointer",
                    }}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          ) : (
            <div>
              <input
                {...register(currentStep.fields[0])}
                placeholder={currentStep.hint}
                autoFocus
                style={lineInput}
                onFocus={(e) => { e.currentTarget.style.borderBottomColor = "#D72638"; }}
                onBlur={(e)  => { e.currentTarget.style.borderBottomColor = "rgba(63,13,18,0.25)"; }}
              />
              {errors[currentStep.fields[0]] && (
                <p className="text-[11px] mt-2" style={{ color: "#D72638" }}>
                  {errors[currentStep.fields[0]]?.message}
                </p>
              )}
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center gap-3 pt-2">
            {step > 0 && (
              <button
                type="button"
                onClick={back}
                className="text-[11px] uppercase tracking-widest transition-opacity hover:opacity-60"
                style={{
                  color: "rgba(63,13,18,0.40)",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  padding: "10px 0",
                }}
              >
                ← Back
              </button>
            )}
            {step < STEPS.length - 1 ? (
              <motion.button
                type="button"
                onClick={next}
                whileHover={{ backgroundColor: "#98111E" }}
                whileTap={{ scale: 0.98 }}
                className="text-xs uppercase tracking-widest font-semibold transition-colors duration-200"
                style={{
                  backgroundColor: "#D72638",
                  color: "#FBE4E3",
                  border: "none",
                  padding: "14px 32px",
                  cursor: "pointer",
                  borderRadius: 0,
                }}
              >
                Continue →
              </motion.button>
            ) : (
              <motion.button
                type="submit"
                whileHover={{ backgroundColor: "#98111E" }}
                whileTap={{ scale: 0.98 }}
                className="text-xs uppercase tracking-widest font-semibold transition-colors duration-200"
                style={{
                  backgroundColor: "#D72638",
                  color: "#FBE4E3",
                  border: "none",
                  padding: "14px 40px",
                  cursor: "pointer",
                  borderRadius: 0,
                }}
              >
                Generate Strategy
              </motion.button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </form>
  );
}
