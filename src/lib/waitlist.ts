/**
 * Waitlist rules shared by the form and the server. Phone numbers are checked on the
 * server only (see waitlist-server.ts), so the phone library never reaches the browser.
 */
export type WaitlistField = "name" | "email" | "phone";
export type WaitlistErrors = Partial<Record<WaitlistField, string>>;
export type WaitlistResult =
  | { ok: true; email: string; phone: string }
  | { ok: false; errors: WaitlistErrors; message?: string };

/** One row of the country picker: ISO code, English name, calling code without the "+". */
export type Country = { iso: string; name: string; code: string; main: boolean };

const EMAIL = /^[^\s@,;:<>()"\\]+@(?:[\p{L}\p{N}-]+\.)+(?:\p{L}{2,}|xn--[a-z\d-]+)$/iu;

/** Line breaks, zero-width spaces and the direction marks phones add to copied numbers. */
const INVISIBLE = /[\p{Cc}\u200B\u200E\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/gu;

export const clean = (value: unknown) =>
  String(value ?? "")
    .replace(INVISIBLE, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Everything that can be checked without the phone library. */
export function checkDetails({ name, email, phone }: Record<WaitlistField, string>): WaitlistErrors {
  const errors: WaitlistErrors = {};

  if (!name) errors.name = "Please enter your full name.";
  else if (name.length < 2 || name.length > 100 || !/\p{L}/u.test(name) || /https?:|www\./i.test(name))
    errors.name = "Please check your name.";

  if (!email) errors.email = "Please enter your email address.";
  else if (email.length > 254 || email.includes("..") || !EMAIL.test(email))
    errors.email = "Please check your email. It should look like name@example.com.";

  if (!phone) errors.phone = "Please enter your phone number.";
  return errors;
}

/**
 * For a number typed or pasted with its country code ("+234 803…", "00234 803…"),
 * returns the country and the rest of the number. Keeps the current country when it
 * shares the code, so a Canadian "+1" doesn't flip to the United States.
 */
export function splitPhone(typed: string, countries: Country[], current: string) {
  const value = typed.replace(INVISIBLE, "");
  const digits = /^\s*(?:\+|00)/.test(value) ? value.replace(/\D/g, "").replace(/^00/, "") : "";
  if (!digits) return null;
  const matches = countries.filter((c) => digits.startsWith(c.code));
  const country = matches.find((c) => c.iso === current) ?? matches.find((c) => c.main) ?? matches[0];
  if (!country) return null;

  // Drop the prefix and the code's digits, leaving the visitor's own spacing in the rest.
  let rest = value.replace(/^\s*(?:\+|00)/, "");
  for (const digit of country.code) rest = rest.slice(rest.indexOf(digit) + 1);
  return { iso: country.iso, rest: rest.replace(/^[\s\-.)]+/, "") };
}
