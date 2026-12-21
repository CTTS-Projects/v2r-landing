import "server-only";
import { getCountries, getCountryCallingCode, isSupportedCountry, parsePhoneNumberFromString } from "libphonenumber-js";
import metadata from "libphonenumber-js/metadata.min.json";
import { bucketFor, countAttempts, db, recordAttempts } from "./db";
import type { Country } from "./waitlist";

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

/** Generous, because a whole school or mobile network can share one IP address. */
const HOURLY_LIMIT = 40;

/**
 * Saves a sign-up to the database, or throws. The same email and number twice is kept once.
 * Returns false if this visitor has sent far more sign-ups than a person would.
 */
export async function saveSignUp(entry: { name: string; email: string; phone: string; country: string }, ip: string) {
  const bucket = bucketFor("join", ip);
  if ((await countAttempts(bucket, 60)) >= HOURLY_LIMIT) return false;
  const sql = await db();
  await sql`insert into waitlist_signups ${sql(entry)} on conflict (email, phone) do nothing`;
  await recordAttempts(bucket);
  return true;
}
