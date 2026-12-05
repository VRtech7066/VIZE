"use client";
/**
 * components/onboarding/OnboardingFlow.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Editorial 2-Step Onboarding Flow matching the Vize homepage palette:
 *   #3F0D12 Deep Bordeaux — desk backdrop & active ink
 *   #FBE4E3 Soft Blush    — editorial dossier surface
 *   #D72638 Crimson Silk  — active accents & primary CTAs
 *
 * Step 1: Exclusive Role Selection (Brand OR Creator)
 * Step 2: Role-specific Profile & Requirements Setup
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Building2, Clapperboard } from "lucide-react";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { VizeLogo } from "@/components/ui/vize-logo";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

type SelectedRole = "BRAND" | "CREATOR";

const BRAND_INDUSTRIES = [
  "Skincare & Beauty",
  "Food & Beverage",
  "Fashion & Apparel",
  "Tech & SaaS",
  "Sportswear & Fitness",
  "Interiors & Lifestyle",
  "Other",
];

const BRAND_BUDGETS = [
  "₹3,000 – ₹10,000",
  "₹10,000 – ₹25,000",
  "₹25,000 – ₹75,000",
  "₹75,000+",
];

const CREATOR_NICHES = [
  "Tech & Productivity",
  "Lifestyle & Wellness",
  "Fashion & Streetwear",
  "Food & Culinary",
  "Fitness & Sports",
  "Travel & Cinema",
  "Design & Art",
];

const CREATOR_PLATFORMS = [
  "Instagram",
  "YouTube",
  "X / Twitter",
  "LinkedIn",
];

function EditorialInput({
  id,
  label,
  placeholder,
  value,
  onChange,
  type = "text",
  required = false,
  min,
  max,
  step,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  type?: "text" | "url" | "number";
  required?: boolean;
  min?: string;
  max?: string;
  step?: string;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <div style={{ marginBottom: "1.75rem" }}>
      <label
        htmlFor={id}
        style={{
          fontFamily: "var(--font-jakarta)",
          fontSize: "9px",
          fontWeight: 700,
          letterSpacing: "0.24em",
          textTransform: "uppercase",
          color: focused ? "#D72638" : "rgba(63,13,18,0.52)",
          display: "block",
          marginBottom: "0.45rem",
          transition: "color 0.2s",
        }}
      >
        {label}
        {required ? " *" : ""}
      </label>
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width: "100%",
          background: "transparent",
          border: "none",
          borderBottom: `1px solid ${focused ? "#D72638" : "rgba(63,13,18,0.22)"}`,
          borderRadius: 0,
          padding: "0.65rem 0",
          fontSize: "15px",
          color: "#3F0D12",
          outline: "none",
          fontFamily: "var(--font-jakarta)",
          fontWeight: 400,
          transition: "border-color 0.2s",
        }}
        className="placeholder:text-[#3F0D12]/30"
      />
    </div>
  );
}

function EditorialPill({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        padding: "0.6rem 1.05rem",
        borderRadius: 0,
        border: `1px solid ${active ? "#3F0D12" : "rgba(63,13,18,0.20)"}`,
        backgroundColor: active ? "#3F0D12" : "transparent",
        color: active ? "#FBE4E3" : "#3F0D12",
        fontFamily: "var(--font-jakarta)",
        fontSize: "10px",
        fontWeight: 600,
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        cursor: "pointer",
        transition: "background-color 0.18s, border-color 0.18s, color 0.18s",
      }}
    >
      {label}
    </button>
  );
}

export function OnboardingFlow() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const roleParam = searchParams.get("role")?.toLowerCase();

  const [checking, setChecking] = useState(true);
  const [step, setStep] = useState<1 | 2>(
    roleParam === "brand" || roleParam === "creator" ? 2 : 1
  );
  const [role, setRole] = useState<SelectedRole>(
    roleParam === "creator" ? "CREATOR" : "BRAND"
  );

  // Brand fields (Step 2)
  const [brandName, setBrandName] = useState("");
  const [industry, setIndustry] = useState("");
  const [website, setWebsite] = useState("");
  const [budgetTier, setBudgetTier] = useState("");
  const [requirements, setRequirements] = useState("");

  // Creator fields (Step 2)
  const [displayName, setDisplayName] = useState("");
  const [handle, setHandle] = useState("");
  const [niche, setNiche] = useState("");
  const [primaryPlatform, setPrimaryPlatform] = useState("");
  const [followerCount, setFollowerCount] = useState("");
  const [engagementRate, setEngagementRate] = useState("");
  const [bio, setBio] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "loading") return;
    if (!session?.user) {
      router.replace("/auth/signin?callbackUrl=/onboarding");
      return;
    }

    if (session.user.name && !displayName) {
      setDisplayName(session.user.name);
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (!res.ok) {
          if (!cancelled) setChecking(false);
          return;
        }
        const data = await res.json();
        if (data.onboardingCompleted) {
          router.replace(data.dashboard);
          return;
        }
        if (!roleParam && data.role === "CREATOR") {
          setRole("CREATOR");
        }
      } catch {
        // Fall through to interactive onboarding
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [session, status, router, roleParam, displayName]);

  const firstName = session?.user?.name?.split(" ")[0] ?? "there";

  const handleStep1Continue = () => {
    setError(null);
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (role === "BRAND") {
      if (!brandName.trim()) {
        setError("Please enter your Brand Name.");
        return;
      }
      if (!industry) {
        setError("Please select an Industry / Category.");
        return;
      }
      if (!budgetTier) {
        setError("Please select a Target Budget Range.");
        return;
      }
      if (!requirements.trim()) {
        setError("Please describe your Campaign Requirements & Goals.");
        return;
      }
    } else {
      if (!displayName.trim()) {
        setError("Please enter your Display Name.");
        return;
      }
      if (!handle.trim()) {
        setError("Please enter your Primary Handle.");
        return;
      }
      if (!niche) {
        setError("Please select your Primary Niche.");
        return;
      }
      if (!primaryPlatform) {
        setError("Please select your Primary Platform.");
        return;
      }
      const parsedFollowers = Number(followerCount);
      if (!followerCount.trim() || !Number.isFinite(parsedFollowers) || parsedFollowers < 0) {
        setError("Please enter a valid Follower Count.");
        return;
      }
      const parsedEngagement = Number(engagementRate);
      if (
        !engagementRate.trim() ||
        !Number.isFinite(parsedEngagement) ||
        parsedEngagement < 0 ||
        parsedEngagement > 100
      ) {
        setError("Please enter a valid Engagement Rate (0 to 100).");
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload =
        role === "BRAND"
          ? {
              role: "BRAND" as const,
              brand: {
                brandName: brandName.trim(),
                industry,
                website: website.trim() || undefined,
                budgetTier,
                requirements: requirements.trim(),
              },
            }
          : {
              role: "CREATOR" as const,
              creator: {
                displayName: displayName.trim(),
                handle: handle.trim(),
                niche,
                primaryPlatform,
                followerCount: Number(followerCount),
                engagementRate: Number(engagementRate),
                bio: bio.trim() || undefined,
              },
            };

      const res = await fetch("/api/auth/set-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to complete setup. Please try again.");
        setSubmitting(false);
        return;
      }

      await update();
      router.replace(data.dashboard);
      router.refresh();
    } catch {
      setError("Network error while saving your profile. Please try again.");
      setSubmitting(false);
    }
  };

  if (checking || status === "loading") {
    return (
      <div
        className={`${cormorant.variable} ${jakarta.variable} min-h-screen flex items-center justify-center`}
        style={{ backgroundColor: "#3F0D12", fontFamily: "var(--font-jakarta)" }}
      >
        <div
          className="w-7 h-7 rounded-full border-2 animate-spin"
          style={{ borderColor: "rgba(251,228,227,0.20)", borderTopColor: "#D72638" }}
          aria-label="Loading onboarding"
        />
      </div>
    );
  }

  return (
    <div
      className={`${cormorant.variable} ${jakarta.variable} min-h-screen flex flex-col`}
      style={{ backgroundColor: "#3F0D12", fontFamily: "var(--font-jakarta)" }}
    >
      {/* Top editorial bar */}
      <header
        className="w-full px-6 md:px-12 py-6 flex items-center justify-between"
        style={{ borderBottom: "1px solid rgba(251,228,227,0.12)" }}
      >
        <Link href="/" style={{ textDecoration: "none" }}>
          <VizeLogo size={26} variant="blush" showWordmark />
        </Link>

        <span
          style={{
            fontSize: "9px",
            fontWeight: 700,
            letterSpacing: "0.28em",
            textTransform: "uppercase",
            color: "rgba(251,228,227,0.55)",
          }}
        >
          Account Setup · Step 0{step} / 02
        </span>
      </header>

      {/* Main dossier container */}
      <main className="flex-1 flex items-center justify-center px-5 py-12 md:py-16">
        <div
          className="w-full max-w-2xl"
          style={{
            backgroundColor: "#FBE4E3",
            border: "1px solid rgba(251,228,227,0.20)",
            padding: "clamp(2rem, 4.5vw, 3.5rem)",
          }}
        >
          {/* Editorial top diamond accent */}
          <div
            aria-hidden
            style={{
              width: "7px",
              height: "7px",
              backgroundColor: "#D72638",
              transform: "rotate(45deg)",
              marginBottom: "1.5rem",
            }}
          />

          {step === 1 ? (
            <div>
              <p
                style={{
                  fontSize: "9px",
                  fontWeight: 700,
                  letterSpacing: "0.28em",
                  textTransform: "uppercase",
                  color: "rgba(63,13,18,0.50)",
                  marginBottom: "0.75rem",
                }}
              >
                Welcome, {firstName}
              </p>

              <h1
                style={{
                  fontFamily: "var(--font-cormorant)",
                  fontSize: "clamp(2rem, 4vw, 2.85rem)",
                  fontWeight: 400,
                  fontStyle: "italic",
                  color: "#3F0D12",
                  lineHeight: 1.1,
                  margin: "0 0 0.75rem",
                }}
              >
                Choose your workspace.
              </h1>

              <p
                style={{
                  fontSize: "14px",
                  lineHeight: 1.65,
                  color: "rgba(63,13,18,0.68)",
                  marginBottom: "2.25rem",
                  maxWidth: "34rem",
                }}
              >
                Every Vize account operates in a dedicated workspace. Select how
                you will collaborate on the platform.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                {(
                  [
                    {
                      id: "BRAND" as const,
                      title: "Brand",
                      desc: "Commission creator campaigns, send briefs, and review deliverables.",
                      Icon: Building2,
                    },
                    {
                      id: "CREATOR" as const,
                      title: "Creator",
                      desc: "Receive campaign proposals, submit drafts, and manage collaborations.",
                      Icon: Clapperboard,
                    },
                  ] as const
                ).map(({ id, title, desc, Icon }) => {
                  const active = role === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setRole(id)}
                      style={{
                        textAlign: "left",
                        padding: "1.5rem",
                        borderRadius: 0,
                        border: active
                          ? "1px solid #3F0D12"
                          : "1px solid rgba(63,13,18,0.18)",
                        backgroundColor: active
                          ? "#3F0D12"
                          : "rgba(63,13,18,0.03)",
                        color: active ? "#FBE4E3" : "#3F0D12",
                        cursor: "pointer",
                        transition:
                          "background-color 0.2s, border-color 0.2s, color 0.2s",
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.9rem",
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <Icon
                          size={20}
                          strokeWidth={1.6}
                          style={{ color: active ? "#D72638" : "#3F0D12" }}
                        />
                        <span
                          style={{
                            width: "8px",
                            height: "8px",
                            border: active
                              ? "1px solid #D72638"
                              : "1px solid rgba(63,13,18,0.28)",
                            backgroundColor: active ? "#D72638" : "transparent",
                            transform: "rotate(45deg)",
                          }}
                        />
                      </div>

                      <div>
                        <p
                          style={{
                            fontFamily: "var(--font-cormorant)",
                            fontSize: "1.5rem",
                            fontWeight: 600,
                            lineHeight: 1.15,
                            margin: "0 0 0.35rem",
                          }}
                        >
                          {title}
                        </p>
                        <p
                          style={{
                            fontSize: "12px",
                            lineHeight: 1.55,
                            color: active
                              ? "rgba(251,228,227,0.75)"
                              : "rgba(63,13,18,0.62)",
                            margin: 0,
                          }}
                        >
                          {desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleStep1Continue}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.625rem",
                    padding: "0.95rem 2rem",
                    backgroundColor: "#D72638",
                    color: "#FBE4E3",
                    border: "none",
                    borderRadius: 0,
                    fontSize: "11px",
                    fontWeight: 700,
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                    cursor: "pointer",
                  }}
                >
                  Continue as {role === "BRAND" ? "Brand" : "Creator"}
                  <ArrowRight size={14} strokeWidth={2} />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="flex items-center justify-between gap-4 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setStep(1);
                  }}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    background: "none",
                    border: "none",
                    padding: 0,
                    fontSize: "10px",
                    fontWeight: 700,
                    letterSpacing: "0.20em",
                    textTransform: "uppercase",
                    color: "rgba(63,13,18,0.58)",
                    cursor: "pointer",
                  }}
                >
                  <ArrowLeft size={13} strokeWidth={2} />
                  Change Role
                </button>

                <span
                  style={{
                    fontSize: "9px",
                    fontWeight: 700,
                    letterSpacing: "0.24em",
                    textTransform: "uppercase",
                    color: "#D72638",
                  }}
                >
                  {role === "BRAND" ? "Brand Profile" : "Creator Profile"}
                </span>
              </div>

              <h1
                style={{
                  fontFamily: "var(--font-cormorant)",
                  fontSize: "clamp(1.85rem, 3.8vw, 2.5rem)",
                  fontWeight: 400,
                  fontStyle: "italic",
                  color: "#3F0D12",
                  lineHeight: 1.12,
                  margin: "0 0 0.65rem",
                }}
              >
                {role === "BRAND"
                  ? "Define your brand brief."
                  : "Complete your creator profile."}
              </h1>

              <p
                style={{
                  fontSize: "13px",
                  lineHeight: 1.65,
                  color: "rgba(63,13,18,0.68)",
                  marginBottom: "2rem",
                }}
              >
                {role === "BRAND"
                  ? "Share your brand details and collaboration goals before entering Brand Studio."
                  : "Populate your niche, platform reach, and engagement metrics so brands see an active profile."}
              </p>

              {role === "BRAND" ? (
                <div>
                  <EditorialInput
                    id="brandName"
                    label="Brand Name"
                    placeholder="e.g. Moksha Botanicals"
                    value={brandName}
                    onChange={setBrandName}
                    required
                  />

                  <div style={{ marginBottom: "1.75rem" }}>
                    <p
                      style={{
                        fontSize: "9px",
                        fontWeight: 700,
                        letterSpacing: "0.24em",
                        textTransform: "uppercase",
                        color: "rgba(63,13,18,0.52)",
                        marginBottom: "0.75rem",
                      }}
                    >
                      Industry / Category *
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {BRAND_INDUSTRIES.map((item) => (
                        <EditorialPill
                          key={item}
                          label={item}
                          active={industry === item}
                          onClick={() => setIndustry(item)}
                        />
                      ))}
                    </div>
                  </div>

                  <EditorialInput
                    id="website"
                    label="Website or Social Link (Optional)"
                    placeholder="e.g. https://mokshabotanicals.in"
                    value={website}
                    onChange={setWebsite}
                    type="url"
                  />

                  <div style={{ marginBottom: "1.75rem" }}>
                    <p
                      style={{
                        fontSize: "9px",
                        fontWeight: 700,
                        letterSpacing: "0.24em",
                        textTransform: "uppercase",
                        color: "rgba(63,13,18,0.52)",
                        marginBottom: "0.75rem",
                      }}
                    >
                      Target Budget Range *
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {BRAND_BUDGETS.map((tier) => (
                        <EditorialPill
                          key={tier}
                          label={tier}
                          active={budgetTier === tier}
                          onClick={() => setBudgetTier(tier)}
                        />
                      ))}
                    </div>
                  </div>

                  <div style={{ marginBottom: "1.75rem" }}>
                    <label
                      htmlFor="requirements"
                      style={{
                        fontSize: "9px",
                        fontWeight: 700,
                        letterSpacing: "0.24em",
                        textTransform: "uppercase",
                        color: "rgba(63,13,18,0.52)",
                        display: "block",
                        marginBottom: "0.45rem",
                      }}
                    >
                      Campaign Requirements &amp; Goals *
                    </label>
                    <textarea
                      id="requirements"
                      rows={3}
                      placeholder="Describe the creators, deliverables, and campaign outcomes you are looking for..."
                      value={requirements}
                      onChange={(e) => setRequirements(e.target.value)}
                      style={{
                        width: "100%",
                        background: "transparent",
                        border: "none",
                        borderBottom: "1px solid rgba(63,13,18,0.22)",
                        borderRadius: 0,
                        padding: "0.65rem 0",
                        fontSize: "14px",
                        lineHeight: 1.6,
                        color: "#3F0D12",
                        outline: "none",
                        resize: "vertical",
                        fontFamily: "var(--font-jakarta)",
                      }}
                      className="placeholder:text-[#3F0D12]/30 focus:border-b-[#D72638]"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                    <EditorialInput
                      id="displayName"
                      label="Display Name"
                      placeholder="e.g. Aarav Sharma"
                      value={displayName}
                      onChange={setDisplayName}
                      required
                    />
                    <EditorialInput
                      id="handle"
                      label="Primary Handle"
                      placeholder="e.g. @aarav_sharma"
                      value={handle}
                      onChange={setHandle}
                      required
                    />
                  </div>

                  <div style={{ marginBottom: "1.75rem" }}>
                    <p
                      style={{
                        fontSize: "9px",
                        fontWeight: 700,
                        letterSpacing: "0.24em",
                        textTransform: "uppercase",
                        color: "rgba(63,13,18,0.52)",
                        marginBottom: "0.75rem",
                      }}
                    >
                      Primary Niche *
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {CREATOR_NICHES.map((item) => (
                        <EditorialPill
                          key={item}
                          label={item}
                          active={niche === item}
                          onClick={() => setNiche(item)}
                        />
                      ))}
                    </div>
                  </div>

                  <div style={{ marginBottom: "1.75rem" }}>
                    <p
                      style={{
                        fontSize: "9px",
                        fontWeight: 700,
                        letterSpacing: "0.24em",
                        textTransform: "uppercase",
                        color: "rgba(63,13,18,0.52)",
                        marginBottom: "0.75rem",
                      }}
                    >
                      Primary Platform *
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {CREATOR_PLATFORMS.map((item) => (
                        <EditorialPill
                          key={item}
                          label={item}
                          active={primaryPlatform === item}
                          onClick={() => setPrimaryPlatform(item)}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                    <EditorialInput
                      id="followerCount"
                      label="Follower Count"
                      placeholder="e.g. 25000"
                      value={followerCount}
                      onChange={setFollowerCount}
                      type="number"
                      min="0"
                      step="1"
                      required
                    />
                    <EditorialInput
                      id="engagementRate"
                      label="Engagement Rate (%)"
                      placeholder="e.g. 6.5"
                      value={engagementRate}
                      onChange={setEngagementRate}
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      required
                    />
                  </div>

                  <div style={{ marginBottom: "1.75rem" }}>
                    <label
                      htmlFor="creatorBio"
                      style={{
                        fontSize: "9px",
                        fontWeight: 700,
                        letterSpacing: "0.24em",
                        textTransform: "uppercase",
                        color: "rgba(63,13,18,0.52)",
                        display: "block",
                        marginBottom: "0.45rem",
                      }}
                    >
                      Bio / Portfolio Link (Optional)
                    </label>
                    <textarea
                      id="creatorBio"
                      rows={2}
                      placeholder="Short creative bio or link to your portfolio / media kit..."
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      style={{
                        width: "100%",
                        background: "transparent",
                        border: "none",
                        borderBottom: "1px solid rgba(63,13,18,0.22)",
                        borderRadius: 0,
                        padding: "0.65rem 0",
                        fontSize: "14px",
                        lineHeight: 1.6,
                        color: "#3F0D12",
                        outline: "none",
                        resize: "vertical",
                        fontFamily: "var(--font-jakarta)",
                      }}
                      className="placeholder:text-[#3F0D12]/30 focus:border-b-[#D72638]"
                    />
                  </div>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  style={{
                    marginBottom: "1.5rem",
                    padding: "0.75rem 1rem",
                    border: "1px solid rgba(215,38,56,0.45)",
                    backgroundColor: "rgba(215,38,56,0.08)",
                    color: "#98111E",
                    fontSize: "12px",
                    fontWeight: 500,
                  }}
                >
                  {error}
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.625rem",
                    padding: "0.95rem 2.25rem",
                    backgroundColor: submitting ? "rgba(215,38,56,0.55)" : "#D72638",
                    color: "#FBE4E3",
                    border: "none",
                    borderRadius: 0,
                    fontSize: "11px",
                    fontWeight: 700,
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                    cursor: submitting ? "not-allowed" : "pointer",
                  }}
                >
                  {submitting
                    ? "Saving Profile..."
                    : role === "BRAND"
                    ? "Complete Brand Setup"
                    : "Complete Creator Setup"}
                  {!submitting && <ArrowRight size={14} strokeWidth={2} />}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
