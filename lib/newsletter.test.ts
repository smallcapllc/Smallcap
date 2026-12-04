import assert from "node:assert/strict";
import test from "node:test";
import { newsletterFailureMessage, subscribeToNewsletter } from "./brevo";
import { handleNewsletterSubmit, newsletterConfirmation, newsletterName, parseNewsletterEmail } from "./newsletter";

function form(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.set(key, value);
  return data;
}

test("the newsletter name lives in one constant", () => {
  assert.equal(newsletterName, "The Owner's Edge, for Founders and Operators");
});

test("success confirmation names the list and does not mention the inbox", () => {
  assert.equal(newsletterConfirmation(), `You're on the list for ${newsletterName}.`);
  assert.equal(newsletterConfirmation().includes("inbox"), false);
});

test("a newsletter email is trimmed and lowercased", () => {
  const parsed = parseNewsletterEmail(form({ email: "  Ada@Example.com  " }));
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.email, "ada@example.com");
});

test("newsletter validation rejects a blank or invalid email", () => {
  const blank = parseNewsletterEmail(form({ email: "   " }));
  assert.equal(blank.ok, false);
  if (!blank.ok) assert.equal(blank.fieldErrors?.email, "Enter your email.");

  const invalid = parseNewsletterEmail(form({ email: "not-an-email" }));
  assert.equal(invalid.ok, false);
  if (!invalid.ok) assert.equal(invalid.fieldErrors?.email, "Enter a valid email.");
});

test("a filled honeypot succeeds without calling Brevo", async () => {
  let called = false;
  const result = await handleNewsletterSubmit(
    form({ email: "ada@example.com", company_website: "https://spam.example" }),
    async () => {
      called = true;
      return { ok: true };
    },
  );
  assert.equal(result.ok, true);
  assert.equal(called, false);
});

test("an invalid signup does not call Brevo", async () => {
  let called = false;
  const result = await handleNewsletterSubmit(form({ email: "nope" }), async () => {
    called = true;
    return { ok: true };
  });
  assert.equal(result.ok, false);
  assert.equal(called, false);
});

test("a valid signup forwards the email to Brevo", async () => {
  const seen: string[] = [];
  const result = await handleNewsletterSubmit(form({ email: "Ada@Example.com", company_website: "" }), async (email) => {
    seen.push(email);
    return { ok: true };
  });
  assert.equal(result.ok, true);
  assert.deepEqual(seen, ["ada@example.com"]);
});

function jsonResponse(status: number, body?: unknown): Response {
  if (body === undefined) return new Response(null, { status });
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

test("subscribe posts the contact to the configured Brevo list", async () => {
  const calls: { url: string; init: RequestInit }[] = [];
  const result = await subscribeToNewsletter("Ada@Example.com", {
    env: { apiKey: "test-key", listId: "4" },
    fetchImpl: async (url, init) => {
      calls.push({ url: String(url), init: init ?? {} });
      return jsonResponse(204);
    },
  });

  assert.equal(result.ok, true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.brevo.com/v3/contacts");
  assert.equal(calls[0].init.method, "POST");
  const headers = new Headers(calls[0].init.headers);
  assert.equal(headers.get("api-key"), "test-key");
  assert.equal(headers.get("content-type"), "application/json");
  assert.deepEqual(JSON.parse(String(calls[0].init.body)), {
    email: "ada@example.com",
    updateEnabled: true,
    listIds: [4],
  });
});

test("a created contact is also success", async () => {
  const result = await subscribeToNewsletter("ada@example.com", {
    env: { apiKey: "test-key", listId: "4" },
    fetchImpl: async () => jsonResponse(201, { id: 12 }),
  });
  assert.equal(result.ok, true);
});

test("missing env or a Brevo rejection is a friendly error and not success", async () => {
  let called = false;
  const missing = await subscribeToNewsletter("ada@example.com", {
    env: { apiKey: "", listId: "4" },
    fetchImpl: async () => {
      called = true;
      return jsonResponse(201);
    },
  });
  assert.equal(missing.ok, false);
  if (!missing.ok) {
    assert.equal(missing.message, newsletterFailureMessage);
    assert.equal(missing.message.includes("test-key"), false);
  }
  assert.equal(called, false);

  const badList = await subscribeToNewsletter("ada@example.com", {
    env: { apiKey: "test-key", listId: "nope" },
    fetchImpl: async () => {
      called = true;
      return jsonResponse(201);
    },
  });
  assert.equal(badList.ok, false);
  assert.equal(called, false);

  const rejected = await subscribeToNewsletter("ada@example.com", {
    env: { apiKey: "secret-key", listId: "4" },
    fetchImpl: async () => jsonResponse(401, { code: "unauthorized", message: "Key not found" }),
  });
  assert.equal(rejected.ok, false);
  if (!rejected.ok) {
    assert.equal(rejected.message, newsletterFailureMessage);
    assert.equal(rejected.message.includes("secret-key"), false);
    assert.equal(rejected.message.includes("unauthorized"), false);
  }
});

test("a network failure does not claim success", async () => {
  const result = await subscribeToNewsletter("ada@example.com", {
    env: { apiKey: "test-key", listId: "4" },
    fetchImpl: async () => {
      throw new Error("network down");
    },
  });
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.message, newsletterFailureMessage);
});
