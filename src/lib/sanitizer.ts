/**
 * lib/sanitizer.ts — Vize · Platform Leakage Prevention
 * ─────────────────────────────────────────────────────────────────────────────
 * A strict, sequential regex interceptor applied to all user-authored messages
 * before they are persisted to the database or displayed in a Deal Room.
 *
 * MANDATE: Zero tolerance for off-platform contact sharing.
 *   Three independent passes — ordered most-to-least-specific:
 *     1. Emails  → [EMAIL HIDDEN]
 *     2. Phones  → [PHONE HIDDEN]
 *     3. URLs    → [LINK REMOVED]
 *
 * Security notes:
 *   · Each regex is anchored/structured to minimize false positives while
 *     maximising detection coverage across common evasion patterns.
 *   · All three passes run regardless of what prior passes matched —
 *     a message with both an email and a URL gets both redacted.
 *   · SYSTEM_EVENT and MILESTONE_UPDATE message types bypass this function
 *     entirely (handled at the action layer — do not call sanitizeMessage
 *     for server-authored content).
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ── Rule 1: Email addresses ────────────────────────────────────────────────
// Matches: standard@email.com, sub.domain+tag@host.co.uk, etc.
// Does NOT match: isolated words with dots (prevents false positives on
// normal prose like "e.g.").
const EMAIL_REGEX =
  /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g;

// ── Rule 2: Phone numbers ──────────────────────────────────────────────────
// Matches: +91 98765 43210, (555) 867-5309, 555-867-5309, +1-800-555-0199
// Handles optional country code, optional parens, various separator chars.
const PHONE_REGEX =
  /(\+?\d{1,3}[\s\-.]?)?\(?\d{3}\)?[\s\-.]?\d{3}[\s\-.]?\d{4}/g;

// ── Rule 3: URLs and naked domain references ───────────────────────────────
// Pass A — Full URLs with protocol:    https://vize.io, http://t.co/abc
// Pass B — www-prefixed domains:       www.instagram.com/username
// Pass C — Bare TLD domains:           instagram.com, t.co, drive.google.com
//           (targeted at common platforms — not generic two-letter sequences)
const URL_REGEX =
  /(https?:\/\/[^\s<>"]+)|(www\.[^\s<>"]+)|([a-zA-Z0-9][a-zA-Z0-9\-]*\.(com|co|io|me|link|net|org|app|gg|ly|tv|fm|in|uk|ca|au|de|fr|jp|to|ai|dev|xyz|tech|studio)(?:\/[^\s<>"]*)?)/gi;

// ── Primary export ─────────────────────────────────────────────────────────

/**
 * Sanitizes raw user input by stripping all email addresses, phone numbers,
 * and URL/domain references. Runs three regex passes sequentially.
 *
 * @param rawText - The unprocessed string from user input
 * @returns        The cleaned string with contact info replaced by sentinel tokens
 *
 * @example
 * sanitizeMessage("Reach me at john@acme.com or +1 (555) 867-5309")
 * // → "Reach me at [EMAIL HIDDEN] or [PHONE HIDDEN]"
 *
 * sanitizeMessage("Check instagram.com/mypage and https://link.me/xyz")
 * // → "Check [LINK REMOVED] and [LINK REMOVED]"
 */
export function sanitizeMessage(rawText: string): string {
  if (!rawText || typeof rawText !== "string") return "";

  // Normalise whitespace before scanning (collapses zero-width chars
  // sometimes used to break regex word-boundary detection).
  let cleaned = rawText
    .normalize("NFKC")           // canonical unicode form — kills homoglyphs
    .replace(/[\u200B-\u200D\uFEFF]/g, ""); // strip zero-width chars

  // ── Pass 1: Emails ────────────────────────────────────────────────────────
  cleaned = cleaned.replace(EMAIL_REGEX, "[EMAIL HIDDEN]");

  // ── Pass 2: Phone numbers ─────────────────────────────────────────────────
  cleaned = cleaned.replace(PHONE_REGEX, "[PHONE HIDDEN]");

  // ── Pass 3: URLs and naked domains ───────────────────────────────────────
  cleaned = cleaned.replace(URL_REGEX, "[LINK REMOVED]");

  return cleaned.trim();
}

// ── Named sentinel tokens ─────────────────────────────────────────────────
// Export constants so the UI can render redaction badges consistently.
export const REDACTION_TOKENS = {
  EMAIL: "[EMAIL HIDDEN]",
  PHONE: "[PHONE HIDDEN]",
  LINK:  "[LINK REMOVED]",
} as const;

export type RedactionToken = typeof REDACTION_TOKENS[keyof typeof REDACTION_TOKENS];
