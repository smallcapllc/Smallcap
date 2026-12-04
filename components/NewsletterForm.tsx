"use client";

import { useActionState } from "react";
import { submitNewsletter } from "@/app/actions/newsletter";
import { controlClass, Field, FormError, Honeypot } from "@/components/FormControls";
import { newsletterName, type NewsletterFieldErrors } from "@/lib/newsletter";

const CONFIRMATION = `You're in. Watch your inbox for ${newsletterName}.`;

function describedBy(id: string, error?: string): string | undefined {
  return error ? `${id}-error` : undefined;
}

export default function NewsletterForm() {
  const [state, formAction, pending] = useActionState(submitNewsletter, null);
  const errors: NewsletterFieldErrors = state && !state.ok ? (state.fieldErrors ?? {}) : {};

  if (state?.ok) {
    return (
      <div role="status">
        <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">You&apos;re in</p>
        <p className="font-outfit text-2xl font-bold leading-snug text-white md:text-3xl">{CONFIRMATION}</p>
      </div>
    );
  }

  return (
    <form action={formAction} aria-busy={pending} className="relative">
      <Honeypot id="newsletter-company-website" />
      <Field id="newsletter-email" label="Email" error={errors.email}>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-stretch">
          <input
            id="newsletter-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            maxLength={254}
            placeholder="you@company.com"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describedBy("newsletter-email", errors.email)}
            className={`${controlClass(Boolean(errors.email))} !mt-0 sm:min-w-0 sm:flex-1`}
          />
          <button
            type="submit"
            className="btn-premium w-full shrink-0 text-center sm:w-auto"
            disabled={pending}
          >
            {pending ? "Sending…" : "Get the playbook"}
          </button>
        </div>
      </Field>
      <div className="mt-4">
        <FormError message={state && !state.ok ? state.message : undefined} />
      </div>
      <p className="mt-4 text-[10px] uppercase tracking-[0.22em] text-text-dim">
        No spam. Unsubscribe anytime.
      </p>
    </form>
  );
}
