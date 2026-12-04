"use client";
/**
 * components/settings/ProfileForm.tsx — Vize · Profile Customization Form
 * ─────────────────────────────────────────────────────────────────────────────
 * Client component mounted inside the Settings > Profile server page.
 * Manages two independent upload flows:
 *
 *   AVATAR:  Click circle → hidden input → immediate FormData submit to
 *            uploadAvatar() → spinner overlay while pending → optimistic
 *            preview on success via URL.createObjectURL().
 *
 *   BIO:     Textarea with live character count → "Save Changes" button →
 *            FormData submit to updateBio() → inline success/error feedback.
 *
 * Props are the initial values hydrated by the Server Component parent.
 *
 * Design system (Bordeaux / Blush / Crimson — inline styles):
 *   No Tailwind classes inside this file.
 *   No rounded corners. No shadows. No glassmorphism.
 *   Avatar circle is the ONE intentional exception — `borderRadius: "50%"`.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import {
  useRef,
  useState,
  useTransition,
  useCallback,
  type ChangeEvent,
} from "react";
import { updateBio, uploadAvatar } from "@/app/actions/profile";

// ── Props ─────────────────────────────────────────────────────────────────────

export interface ProfileFormProps {
  initialBio:       string | null;
  initialAvatarUrl: string | null;
  displayName:      string;
  role:             string;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const MAX_BIO = 500;

// ── Style tokens ─────────────────────────────────────────────────────────────

const T = {
  bordeaux:  "#0d0d12",
  blush:     "#f4f4f5",
  blush10:   "rgba(255,255,255,0.08)",
  blush12:   "rgba(255,255,255,0.10)",
  blush15:   "rgba(255,255,255,0.14)",
  blush20:   "#71717a",
  blush28:   "#a1a1aa",
  blush40:   "#a1a1aa",
  blush55:   "#f4f4f5",
  blush75:   "#f4f4f5",
  crimson:   "#D72638",
  crimson08: "rgba(215,38,56,0.10)",
  crimson20: "rgba(215,38,56,0.25)",
} as const;

const mono: React.CSSProperties = {
  fontFamily:    "var(--font-jakarta, ui-sans-serif)",
  fontSize:      "9px",
  fontWeight:    700,
  letterSpacing: "0.24em",
  textTransform: "uppercase" as const,
};

// ── Component ─────────────────────────────────────────────────────────────────

export function ProfileForm({
  initialBio,
  initialAvatarUrl,
  displayName,
  role,
}: ProfileFormProps) {

  // ── Avatar state ───────────────────────────────────────────────────────────
  const avatarInputRef             = useRef<HTMLInputElement>(null);
  const [avatarSrc, setAvatarSrc]  = useState<string | null>(initialAvatarUrl);
  const [isUploadingAvatar, startAvatarTransition] = useTransition();
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [avatarSuccess, setAvatarSuccess] = useState(false);

  // ── Bio state ──────────────────────────────────────────────────────────────
  const [bio,    setBio]    = useState(initialBio ?? "");
  const [isSavingBio, startBioTransition] = useTransition();
  const [bioFeedback, setBioFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const bioCharsLeft = MAX_BIO - bio.length;
  const bioOverLimit = bioCharsLeft < 0;

  // ── Avatar: click circle ───────────────────────────────────────────────────

  const handleAvatarCircleClick = useCallback(() => {
    if (isUploadingAvatar) return;
    setAvatarError(null);
    setAvatarSuccess(false);
    avatarInputRef.current?.click();
  }, [isUploadingAvatar]);

  // ── Avatar: file selected ─────────────────────────────────────────────────

  const handleAvatarChange = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";    // reset so same file re-selectable after error
      if (!file) return;

      // Optimistic preview
      const objectUrl = URL.createObjectURL(file);
      setAvatarSrc(objectUrl);
      setAvatarError(null);
      setAvatarSuccess(false);

      const formData = new FormData();
      formData.append("avatar", file);

      startAvatarTransition(async () => {
        const result = await uploadAvatar(formData);

        if (result.success) {
          // Keep optimistic preview — the server-set URL will match on refresh
          setAvatarSuccess(true);
          setTimeout(() => setAvatarSuccess(false), 2500);
        } else {
          setAvatarError(result.message);
          // Revert preview to original
          setAvatarSrc(initialAvatarUrl);
          URL.revokeObjectURL(objectUrl);
        }
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [initialAvatarUrl],
  );

  // ── Bio: save ──────────────────────────────────────────────────────────────

  function handleBioSave() {
    if (bioOverLimit || isSavingBio) return;
    setBioFeedback(null);

    const formData = new FormData();
    formData.append("bio", bio);

    startBioTransition(async () => {
      const result = await updateBio(formData);
      setBioFeedback({
        type: result.success ? "success" : "error",
        text: result.success ? "Bio saved." : (result as { message: string }).message,
      });
      if (result.success) {
        setTimeout(() => setBioFeedback(null), 3000);
      }
    });
  }

  // ── Initials fallback ──────────────────────────────────────────────────────

  const initials = displayName
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div
      style={{
        display:       "flex",
        flexDirection: "column",
        gap:           "2.5rem",
        maxWidth:      "36rem",
      }}
    >
      {/* ── Avatar section ─────────────────────────────────────────────── */}
      <section>
        <p style={{ ...mono, color: T.blush20, marginBottom: "1.25rem" }}>
          Profile Photo
        </p>

        <div style={{ display: "flex", alignItems: "center", gap: "1.75rem" }}>

          {/* Circle — click triggers file input */}
          <button
            type="button"
            onClick={handleAvatarCircleClick}
            disabled={isUploadingAvatar}
            aria-label="Change profile photo"
            style={{
              position:        "relative",
              width:           "5.5rem",
              height:          "5.5rem",
              borderRadius:    "50%",
              border:          isUploadingAvatar
                ? `2px solid ${T.crimson}`
                : `2px solid ${T.blush15}`,
              overflow:        "hidden",
              cursor:          isUploadingAvatar ? "not-allowed" : "pointer",
              backgroundColor: T.bordeaux,
              flexShrink:      0,
              transition:      "border-color 200ms",
              padding:         0,
            }}
          >
            {/* Avatar image or initials */}
            {avatarSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarSrc}
                alt={displayName}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <div
                style={{
                  width:           "100%",
                  height:          "100%",
                  display:         "flex",
                  alignItems:      "center",
                  justifyContent:  "center",
                  backgroundColor: T.crimson,
                }}
              >
                <span style={{
                  fontFamily:  "var(--font-jakarta, ui-sans-serif)",
                  fontSize:    "1.25rem",
                  fontWeight:  600,
                  color:       T.blush,
                  lineHeight:  1,
                }}>
                  {initials || "?"}
                </span>
              </div>
            )}

            {/* Uploading spinner overlay */}
            {isUploadingAvatar && (
              <div
                style={{
                  position:        "absolute",
                  inset:           0,
                  display:         "flex",
                  alignItems:      "center",
                  justifyContent:  "center",
                  backgroundColor: "rgba(0,0,0,0.55)",
                  borderRadius:    "50%",
                }}
              >
                <div
                  style={{
                    width:       "1.75rem",
                    height:      "1.75rem",
                    borderRadius:"50%",
                    border:      `2px solid rgba(251,228,227,0.15)`,
                    borderTop:   `2px solid ${T.crimson}`,
                    animation:   "profileSpin 0.8s linear infinite",
                  }}
                  aria-hidden
                />
                <style>{`@keyframes profileSpin { to { transform: rotate(360deg); } }`}</style>
              </div>
            )}

            {/* Success flash */}
            {avatarSuccess && !isUploadingAvatar && (
              <div
                style={{
                  position:        "absolute",
                  inset:           0,
                  display:         "flex",
                  alignItems:      "center",
                  justifyContent:  "center",
                  backgroundColor: "rgba(215,38,56,0.30)",
                  borderRadius:    "50%",
                }}
              >
                <span style={{ fontSize: "1.1rem", color: T.blush }}>✓</span>
              </div>
            )}
          </button>

          {/* Right copy */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <p style={{
              fontFamily:  "var(--font-cormorant, ui-serif)",
              fontSize:    "1rem",
              fontStyle:   "italic",
              color:       T.blush75,
              lineHeight:  1.3,
            }}>
              {displayName}
            </p>
            <p style={{ ...mono, color: T.blush28, fontSize: "7px" }}>
              {role}
            </p>
            <p style={{
              fontFamily:  "var(--font-jakarta, ui-sans-serif)",
              fontSize:    "10px",
              color:       T.blush28,
              lineHeight:  1.5,
              marginTop:   "0.25rem",
            }}>
              Click the circle to upload.
              <br />JPG, PNG or WebP · Max 5 MB
            </p>
          </div>
        </div>

        {/* Avatar error */}
        {avatarError && (
          <div
            role="alert"
            style={{
              display:         "flex",
              alignItems:      "flex-start",
              gap:             "0.5rem",
              marginTop:       "0.875rem",
              padding:         "0.625rem 0.875rem",
              backgroundColor: T.crimson08,
              border:          `1px solid ${T.crimson20}`,
            }}
          >
            <div
              aria-hidden
              style={{
                width:           5,
                height:          5,
                backgroundColor: T.crimson,
                transform:       "rotate(45deg)",
                flexShrink:      0,
                marginTop:       "3px",
              }}
            />
            <p style={{
              fontFamily:  "var(--font-jakarta, ui-sans-serif)",
              fontSize:    "11px",
              color:       T.crimson,
              lineHeight:  1.5,
            }}>
              {avatarError}
            </p>
          </div>
        )}

        {/* Hidden file input */}
        <input
          ref={avatarInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          style={{ display: "none" }}
          aria-hidden
          tabIndex={-1}
          onChange={handleAvatarChange}
        />
      </section>

      {/* ── Divider ────────────────────────────────────────────────────── */}
      <div style={{ height: "1px", backgroundColor: T.blush10 }} aria-hidden />

      {/* ── Bio section ────────────────────────────────────────────────── */}
      <section style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <p style={{ ...mono, color: T.blush20 }}>Bio</p>
          {/* Character counter */}
          <span style={{
            ...mono,
            fontSize:  "8px",
            color:     bioOverLimit ? T.crimson : bioCharsLeft < 50 ? T.blush40 : T.blush20,
            transition:"color 150ms",
          }}>
            {bioOverLimit ? `${Math.abs(bioCharsLeft)} over limit` : `${bioCharsLeft} remaining`}
          </span>
        </div>

        <textarea
          id="profile-bio"
          value={bio}
          onChange={(e) => {
            setBio(e.target.value);
            setBioFeedback(null);
          }}
          disabled={isSavingBio}
          placeholder="Tell brands and creators who you are and what you do…"
          rows={5}
          maxLength={MAX_BIO + 50}   // allow slight overflow so counter reacts before hard block
          aria-label="Profile bio"
          style={{
            width:           "100%",
            backgroundColor: "rgba(255,255,255,0.04)",
            border:          bioOverLimit
              ? `1px solid ${T.crimson}`
              : `1px solid ${T.blush12}`,
            borderRadius:    0,
            color:           T.blush55,
            fontFamily:      "var(--font-jakarta, ui-sans-serif)",
            fontSize:        "13px",
            lineHeight:      1.65,
            padding:         "0.875rem",
            resize:          "vertical",
            outline:         "none",
            opacity:         isSavingBio ? 0.5 : 1,
            transition:      "border-color 150ms, opacity 150ms",
          }}
          onFocus={(e) => {
            if (!bioOverLimit) {
              (e.currentTarget as HTMLElement).style.borderColor = T.blush20;
            }
          }}
          onBlur={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor =
              bioOverLimit ? T.crimson : T.blush12;
          }}
          className="profile-bio-textarea"
        />
        <style>{`
          .profile-bio-textarea::placeholder {
            color: rgba(244,244,245,0.25);
            font-size: 12px;
          }
        `}</style>

        {/* Feedback banner */}
        {bioFeedback && (
          <div
            role="status"
            style={{
              display:         "flex",
              alignItems:      "center",
              gap:             "0.5rem",
              padding:         "0.5rem 0.75rem",
              border:          `1px solid ${bioFeedback.type === "success" ? T.blush15 : T.crimson20}`,
              backgroundColor: bioFeedback.type === "success"
                ? "rgba(255,255,255,0.04)"
                : T.crimson08,
            }}
          >
            <div
              aria-hidden
              style={{
                width:           5,
                height:          5,
                backgroundColor: bioFeedback.type === "success" ? T.blush28 : T.crimson,
                transform:       "rotate(45deg)",
                flexShrink:      0,
              }}
            />
            <p style={{
              fontFamily:  "var(--font-jakarta, ui-sans-serif)",
              fontSize:    "11px",
              color:       bioFeedback.type === "success" ? T.blush40 : T.crimson,
            }}>
              {bioFeedback.text}
            </p>
          </div>
        )}

        {/* Save button */}
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button
            id="save-bio-btn"
            type="button"
            onClick={handleBioSave}
            disabled={isSavingBio || bioOverLimit}
            style={{
              backgroundColor: isSavingBio || bioOverLimit
                ? "rgba(215,38,56,0.30)"
                : T.crimson,
              border:          "none",
              padding:         "0.625rem 1.75rem",
              cursor:          isSavingBio || bioOverLimit ? "not-allowed" : "pointer",
              ...mono,
              color:           isSavingBio || bioOverLimit
                ? "rgba(251,228,227,0.35)"
                : T.blush,
              fontSize:        "8px",
              transition:      "background-color 150ms",
            }}
            onMouseEnter={(e) => {
              if (!isSavingBio && !bioOverLimit) {
                (e.currentTarget as HTMLElement).style.backgroundColor = "#98111E";
              }
            }}
            onMouseLeave={(e) => {
              if (!isSavingBio && !bioOverLimit) {
                (e.currentTarget as HTMLElement).style.backgroundColor = T.crimson;
              }
            }}
          >
            {isSavingBio ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </section>
    </div>
  );
}
