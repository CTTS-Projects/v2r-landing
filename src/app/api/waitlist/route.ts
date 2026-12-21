import { visitorIp } from "@/lib/db";
import { checkDetails, clean, type WaitlistResult } from "@/lib/waitlist";
import { readPhone, saveSignUp } from "@/lib/waitlist-server";

const answer = (result: WaitlistResult) => Response.json(result, { headers: { "Cache-Control": "no-store" } });

/**
 * Waitlist sign-up. Sign-ups are kept in the database and managed at /admin.
 *
 * This is an ordinary address rather than a server action because an action's address changes
 * with every deployment, which would break the form for anyone who already had the page open.
 */
export async function POST(request: Request) {
  // Only our own pages can send sign-ups, and a real one is under a kilobyte.
  if (request.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 403 });
  if (Number(request.headers.get("content-length")) > 20_000) return new Response(null, { status: 413 });
  const form = await request.formData().catch(() => null);
  if (!form) return new Response(null, { status: 400 });

  const name = clean(form.get("name"));
  const email = clean(form.get("email")).toLowerCase();
  const number = clean(form.get("phone"));

  // Hidden field that people never see. Anything in it came from a bot.
  if (form.get("company_site")) return answer({ ok: true, email, phone: number });

  const errors = checkDetails({ name, email, phone: number });
  const phone = readPhone(number, clean(form.get("country")));
  if (!errors.phone && !phone) errors.phone = "Please check the number and the country code.";
  if (!phone || Object.keys(errors).length) return answer({ ok: false, errors });

  try {
    const saved = await saveSignUp({ name, email, ...phone }, visitorIp(request.headers));
    if (!saved) return answer({ ok: false, errors: {}, message: "There have been a lot of sign-ups from your network. Please try again in an hour." });
  } catch (err) {
    // The reason only. Never log the visitor's details.
    console.error("[waitlist] not saved:", err instanceof Error ? err.message : "unknown error");
    return answer({ ok: false, errors: {}, message: "We couldn’t save your details just now. Please try again in a moment." });
  }
  return answer({ ok: true, email, phone: phone.phone });
}
