import type { NewsletterResult } from "@/lib/newsletter";

export const BREVO_API_KEY_ENV = "BREVO_API_KEY";
export const BREVO_NEWSLETTER_LIST_ID_ENV = "BREVO_NEWSLETTER_LIST_ID";

const BREVO_CONTACTS_URL = "https://api.brevo.com/v3/contacts";

export const newsletterFailureMessage = "We couldn't add you just now. Please try again.";

export type BrevoEnv = {
  apiKey?: string;
  listId?: string;
};

type SubscribeOptions = {
  fetchImpl?: typeof fetch;
  env?: BrevoEnv;
};

function readEnv(name: string): string {
  const value = process.env[name];
  return typeof value === "string" ? value.trim() : "";
}

function parseListId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  return id;
}

function failure(): NewsletterResult {
  return { ok: false, message: newsletterFailureMessage };
}

async function brevoErrorCode(response: Response): Promise<string> {
  try {
    const data: unknown = await response.json();
    if (data && typeof data === "object" && "code" in data && typeof data.code === "string") {
      return data.code;
    }
  } catch {
    // Brevo sometimes returns an empty body.
  }
  return "";
}

export async function subscribeToNewsletter(
  email: string,
  options: SubscribeOptions = {},
): Promise<NewsletterResult> {
  const normalized = email.trim().toLowerCase();
  const env = options.env ?? {
    apiKey: readEnv(BREVO_API_KEY_ENV),
    listId: readEnv(BREVO_NEWSLETTER_LIST_ID_ENV),
  };
  const apiKey = env.apiKey?.trim() ?? "";
  const listId = parseListId(env.listId?.trim() ?? "");

  if (!apiKey || listId === null) {
    const missing = [
      apiKey ? null : BREVO_API_KEY_ENV,
      listId === null ? BREVO_NEWSLETTER_LIST_ID_ENV : null,
    ].filter(Boolean);
    console.error("newsletter subscribe misconfigured", missing.join(", "));
    return failure();
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  try {
    const response = await fetchImpl(BREVO_CONTACTS_URL, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify({
        email: normalized,
        updateEnabled: true,
        listIds: [listId],
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });

    if (response.status === 201 || response.status === 204) return { ok: true };

    const code = await brevoErrorCode(response);
    console.error("newsletter subscribe failed", response.status, code);
    return failure();
  } catch (error) {
    console.error(
      "newsletter subscribe threw",
      error instanceof Error ? error.message : "unknown",
    );
    return failure();
  }
}
