"use server";

import { checkDetails, clean, type WaitlistResult } from "@/lib/waitlist";
import { readPhone, saveSignUp } from "@/lib/waitlist-server";

/** Waitlist sign-up. Where it's saved is decided in lib/waitlist-server.ts. */
export async function joinWaitlist(form: FormData): Promise<WaitlistResult> {
  const name = clean(form.get("name"));
  const email = clean(form.get("email")).toLowerCase();
  const number = clean(form.get("phone"));

  // Hidden field that people never see. Anything in it came from a bot.
  if (form.get("company_site")) return { ok: true, email, phone: number };

  const errors = checkDetails({ name, email, phone: number });
  const phone = readPhone(number, clean(form.get("country")));
  if (!errors.phone && !phone) errors.phone = "Please check the number and the country code.";
  if (!phone || Object.keys(errors).length) return { ok: false, errors };

  try {
    await saveSignUp({ name, email, ...phone, at: new Date().toISOString() });
  } catch (err) {
    // The reason only. Never log the visitor's details.
    console.error("[waitlist] not saved:", err instanceof Error ? err.message : "unknown error");
    return { ok: false, errors: {}, message: "We couldn’t save your details just now. Please try again in a moment." };
  }
  return { ok: true, email, phone: phone.phone };
}
