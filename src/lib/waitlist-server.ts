import "server-only";
import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { getCountries, getCountryCallingCode, isSupportedCountry, parsePhoneNumberFromString } from "libphonenumber-js";
import metadata from "libphonenumber-js/metadata.min.json";
import type { Country } from "./waitlist";

export type SignUp = { name: string; email: string; phone: string; country: string; at: string };

const names = new Intl.DisplayNames("en-GB", { type: "region" });

/** Every country and territory with a calling code, in alphabetical order. */
export function listCountries(): Country[] {
  const codes = metadata.country_calling_codes as Record<string, string[]>;
  return getCountries()
    .map((iso) => {
      const code = getCountryCallingCode(iso);
      return { iso, name: names.of(iso) ?? iso, code, main: codes[code]?.[0] === iso };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "en-GB"));
}

/** A real, complete number for that country in international form, or null. */
export function readPhone(value: string, iso: string) {
  if (value.length > 40 || !isSupportedCountry(iso)) return null;
  const phone = parsePhoneNumberFromString(value, { defaultCountry: iso, extract: false });
  if (!phone?.isValid()) return null;
  return { phone: phone.formatInternational(), country: names.of(phone.country ?? iso) ?? iso };
}

/**
 * Saves a sign-up, or throws. Nothing is ever dropped quietly: the visitor is only told
 * they're on the list once this has resolved.
 */
export async function saveSignUp(entry: SignUp) {
  const hook = process.env.WAITLIST_WEBHOOK_URL;
  if (hook) return sendToWebhook(hook, entry);
  // These hosts throw away files between requests, so a local list would be lost.
  if (process.env.VERCEL || process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    throw new Error("WAITLIST_WEBHOOK_URL is not set, so there is nowhere to save sign-ups");
  }
  return saveToFile(entry);
}

async function sendToWebhook(hook: string, entry: SignUp) {
  const res = await fetch(hook, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(entry),
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
  // Apps Script answers 200 even for its own error and sign-in pages, so ask for proof.
  if (new URL(hook).hostname === "script.google.com") {
    const body = (await res.json().catch(() => null)) as { ok?: boolean } | null;
    if (body?.ok !== true) throw new Error("The Google Sheet script did not confirm the sign-up");
  }
}

/* ───────── No webhook: a spreadsheet file on this computer ───────── */

const HEADER = "Joined,Full name,Email,Phone,Country\n";
let queue: Promise<unknown> = Promise.resolve();

/** Quotes a value, and stops a spreadsheet treating it as a formula. */
const cell = (value: string) => `"${value.replace(/^(?=[=+\-@])(?!\+\d)/, "'").replace(/"/g, '""')}"`;

function saveToFile(entry: SignUp) {
  // One at a time, so two sign-ups in the same moment can't both miss a duplicate.
  const job = queue.then(async () => {
    const dir = path.join(/*turbopackIgnore: true*/ process.cwd(), ".data");
    const file = path.join(dir, "waitlist.csv");
    await mkdir(dir, { recursive: true });
    const current = await readFile(file, "utf8").catch((err: NodeJS.ErrnoException) => {
      if (err.code === "ENOENT") return "";
      throw err;
    });
    const contact = `,${cell(entry.email)},${cell(entry.phone)},`;
    if (current.includes(contact)) return;
    const row = [entry.at, entry.name, entry.email, entry.phone, entry.country].map(cell).join(",");
    await appendFile(file, `${current ? "" : HEADER}${row}\n`, { mode: 0o600 });
  });
  queue = job.catch(() => {});
  return job;
}
