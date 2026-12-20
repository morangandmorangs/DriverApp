/** One rule per field, shared by the screens. Each returns a message to show, or null when the value is fine. */

export const PHONE_RE = /^[6-9]\d{9}$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Empty is not an error: the button stays off, and a field nobody touched shouldn't be red. */
const untouched = (v: string) => v.trim() === '';

/** Keep only digits, at most 10: what the +91 field accepts. */
export const phoneDigits = (v: string) => v.replace(/\D/g, '').slice(0, 10);

export function phoneError(v: string): string | null {
  if (v === '' || PHONE_RE.test(v)) return null;
  if (!/^[6-9]/.test(v)) return 'An Indian mobile number starts with 6, 7, 8 or 9.';
  return `Enter all 10 digits (${v.length}/10).`;
}

export function emailError(v: string): string | null {
  if (untouched(v) || EMAIL_RE.test(v.trim())) return null;
  return 'Enter a valid email, like you@example.com.';
}

export function nameError(v: string): string | null {
  if (untouched(v)) return null;
  const t = v.trim();
  if (t.length < 2) return 'Enter at least 2 letters.';
  if (t.length > 80) return 'Keep it to 80 characters or fewer.';
  if (/\d/.test(t)) return 'A name cannot have numbers.';
  return null;
}

/** Collapse runs of spaces and trim, so "  Rama   Nagar " is saved as "Rama Nagar". */
export const tidy = (v: string) => v.replace(/\s+/g, ' ').trim();
