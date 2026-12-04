import { isHoneypot } from "@/lib/leads";

/** Newsletter name. The page eyebrow, document title, and confirmation all read this. */
export const newsletterName = "The Owner's Edge, for Founders and Operators";

export function newsletterConfirmation(): string {
  return `You're on the list for ${newsletterName}.`;
}

export const newsletterPath = "/newsletter";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALIDATION_MESSAGE = "Please fix the fields below.";

export type NewsletterFieldErrors = { email?: string };

export type NewsletterResult =
  | { ok: true }
  | { ok: false; message: string; fieldErrors?: NewsletterFieldErrors };

export type ParsedNewsletterEmail =
  | { ok: true; email: string }
  | { ok: false; message: string; fieldErrors: NewsletterFieldErrors };

function readEmail(formData: FormData): string {
  const value = formData.get("email");
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
}

export function parseNewsletterEmail(formData: FormData): ParsedNewsletterEmail {
  const email = readEmail(formData);
  if (!email) {
    return {
      ok: false,
      message: VALIDATION_MESSAGE,
      fieldErrors: { email: "Enter your email." },
    };
  }
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return {
      ok: false,
      message: VALIDATION_MESSAGE,
      fieldErrors: { email: "Enter a valid email." },
    };
  }
  return { ok: true, email };
}

export async function handleNewsletterSubmit(
  formData: FormData,
  subscribe: (email: string) => Promise<NewsletterResult>,
): Promise<NewsletterResult> {
  if (isHoneypot(formData)) return { ok: true };
  const parsed = parseNewsletterEmail(formData);
  if (!parsed.ok) return parsed;
  return subscribe(parsed.email);
}
