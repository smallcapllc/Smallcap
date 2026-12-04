"use server";

import { subscribeToNewsletter } from "@/lib/brevo";
import { handleNewsletterSubmit, type NewsletterResult } from "@/lib/newsletter";

export async function submitNewsletter(
  _previous: NewsletterResult | null,
  formData: FormData,
): Promise<NewsletterResult> {
  return handleNewsletterSubmit(formData, subscribeToNewsletter);
}
