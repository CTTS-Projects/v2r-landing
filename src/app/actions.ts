"use server";

export type WaitlistState = { status: "idle" | "ok" | "error"; message: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Waitlist sign-up. Set WAITLIST_WEBHOOK_URL (e.g. a Zapier/Make/Slack hook, or your
 * CRM's intake endpoint) to forward submissions as JSON. Without it, submissions are
 * only logged on the server, which is fine for local development but not production.
 */
export async function joinWaitlist(_prev: WaitlistState, form: FormData): Promise<WaitlistState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const role = String(form.get("role") ?? "Individual").slice(0, 40);
  const vision = String(form.get("vision") ?? "").slice(0, 140);
  const trap = String(form.get("company_site") ?? "");

  if (trap) return { status: "ok", message: "You’re on the list." }; // bot honeypot
  if (!EMAIL.test(email) || email.length > 200) {
    return { status: "error", message: "That email doesn’t look quite right." };
  }

  const payload = { email, role, vision, at: new Date().toISOString() };
  const hook = process.env.WAITLIST_WEBHOOK_URL;
  try {
    if (hook) {
      const res = await fetch(hook, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
    } else {
      console.info("[waitlist]", payload);
    }
  } catch (err) {
    console.error("[waitlist] failed", err);
    return { status: "error", message: "Something went wrong on our side. Please try again." };
  }

  return { status: "ok", message: "You’re on the list." };
}
