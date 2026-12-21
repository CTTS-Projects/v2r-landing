import "server-only";
import { createHash, createHmac, randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { bucketFor, countAttempts, db, hasDatabase, recordAttempts, visitorIp } from "../db";
import type { Role } from "./shared";

const COOKIE = "v2r_admin";
const DAYS = 7;
export const MIN_PASSWORD = 12;

export type Admin = { id: string; name: string; email: string; role: Role; timeZone: string; mustChangePassword: boolean; sessionId: string };

const sha256 = (text: string) => createHash("sha256").update(text).digest("base64url");
const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

/* ───────── The owner: set in the environment, so there's always a way in ───────── */

const owner = () => ({ email: process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "", password: process.env.ADMIN_PASSWORD ?? "" });
export const isOwnerEmail = (email: string) => email === owner().email;

/** What still needs setting before anyone can sign in. */
export function missingSetup() {
  const { email, password } = owner();
  return [
    !hasDatabase() && { name: "DATABASE_URL", hint: "Connect a Postgres database, such as Neon, in the project’s Storage tab. This is then set for you." },
    !email && { name: "ADMIN_EMAIL", hint: "The email address the owner signs in with." },
    password.length < MIN_PASSWORD && { name: "ADMIN_PASSWORD", hint: password ? `This is set, but it’s too short. Use at least ${MIN_PASSWORD} characters.` : `The owner’s password. At least ${MIN_PASSWORD} characters.` },
  ].filter((item) => item !== false);
}

/** Ties an owner's session to the current ADMIN_PASSWORD, so changing the password signs them out. */
const ownerProof = (token: string) => createHmac("sha256", owner().password).update(token).digest("base64url");

/* ───────── Team passwords ───────── */

const derive = (password: string, salt: string) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize("NFKC"), salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (err, key) => (err ? reject(err) : resolve(key))),
  );

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("base64url");
  return `${salt}:${(await derive(password, salt)).toString("base64url")}`;
}

export async function checkPassword(password: string, stored: string | null | undefined) {
  // Do the same work when there's no such person, so the time taken gives nothing away.
  const [salt, hash] = (stored ?? "none:").split(":");
  const key = await derive(password, salt);
  const expected = Buffer.from(hash, "base64url");
  return expected.length === key.length && timingSafeEqual(key, expected);
}

/** Easy to read out or copy: no 0/O or 1/l. */
export function temporaryPassword() {
  const letters = "abcdefghijkmnpqrstuvwxyz23456789";
  return Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => letters[randomInt(letters.length)]).join("")).join("-");
}

/* ───────── Signing in and out ───────── */

const WINDOW = 15;

/** Returns why it failed, or null once signed in. */
export async function startSession(email: string, password: string, zone: string): Promise<string | null> {
  const head = await headers();
  const byIp = bucketFor("login-ip", visitorIp(head));
  const byEmail = bucketFor("login-email", email);
  if ((await countAttempts(byIp, WINDOW)) >= 10 || (await countAttempts(byEmail, WINDOW)) >= 30) {
    return `Too many tries. Please wait ${WINDOW} minutes and try again.`;
  }

  const sql = await db();
  let adminId: string | undefined;
  const { email: ownerEmail, password: ownerPassword } = owner();
  const isOwner = Boolean(ownerEmail) && email === ownerEmail;
  if (isOwner) {
    await checkPassword(password, null); // take as long as a team member's sign-in does
    if (ownerPassword.length >= MIN_PASSWORD && same(password, ownerPassword)) {
      const [row] = await sql<{ id: string }[]>`
        insert into admins (name, email, role) values ('Owner', ${email}, 'owner')
        on conflict (email) do update set role = 'owner', password_hash = null, must_change_password = false
        returning id`;
      adminId = row.id;
    }
  } else {
    const [row] = await sql<{ id: string; password_hash: string | null }[]>`
      select id, password_hash from admins where email = ${email} and role <> 'owner'`;
    if ((await checkPassword(password, row?.password_hash)) && row) adminId = row.id;
  }

  if (!adminId) {
    await recordAttempts(byIp, byEmail);
    return "That email and password don’t match.";
  }

  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + DAYS * 86_400_000);
  await sql`delete from admin_sessions where expires_at < now()`;
  await sql`insert into admin_sessions ${sql({
    token_hash: sha256(token),
    owner_proof: isOwner ? ownerProof(token) : null,
    admin_id: adminId,
    time_zone: safeZone(zone),
    device: deviceName(head.get("user-agent") ?? ""),
    expires_at: expires,
  })}`;

  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    // Safari refuses secure cookies on plain http, which is only used on your own computer.
    secure: !/^(localhost|127\.0\.0\.1)(:|$)/.test(head.get("host") ?? ""),
    sameSite: "lax",
    path: "/admin",
    expires,
  });
  return null;
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  jar.delete({ name: COOKIE, path: "/admin" });
  if (token) {
    const sql = await db();
    await sql`delete from admin_sessions where token_hash = ${sha256(token)}`;
  }
}

/* ───────── Who is asking? ───────── */

/** The signed-in admin, checked against the database once per request. */
export const currentAdmin = cache(async (): Promise<Admin | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !hasDatabase()) return null;
  const sql = await db();
  const [row] = await sql<(Admin & { ownerProof: string | null })[]>`
    with seen as (
      update admin_sessions set last_seen_at = now()
      where token_hash = ${sha256(token)} and expires_at > now() and last_seen_at < now() - interval '5 minutes'
    )
    select a.id, a.name, a.email, a.role, a.must_change_password as "mustChangePassword",
      s.id as "sessionId", s.time_zone as "timeZone", s.owner_proof as "ownerProof"
    from admin_sessions s join admins a on a.id = s.admin_id
    where s.token_hash = ${sha256(token)} and s.expires_at > now()`;
  if (!row) return null;
  const { ownerProof: proof, ...admin } = row;
  // The owner is whoever ADMIN_EMAIL and ADMIN_PASSWORD say it is today.
  if (admin.role === "owner" && !(isOwnerEmail(admin.email) && proof && same(proof, ownerProof(token)))) return null;
  return admin;
});

const RANK: Record<Role, number> = { viewer: 0, manager: 1, owner: 2 };

/**
 * Call this first in every admin page, action, route and data function. Sends anyone who isn't
 * signed in to the sign-in page, and anyone without the right role back to the overview.
 */
export async function requireAdmin(role: Role = "viewer", { allowOldPassword = false } = {}): Promise<Admin> {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/login");
  if (admin.mustChangePassword && !allowOldPassword) redirect("/admin/account");
  if (RANK[admin.role] < RANK[role]) redirect("/admin");
  return admin;
}

/* ───────── Small helpers ───────── */

function safeZone(zone: string) {
  try {
    return new Intl.DateTimeFormat("en-GB", { timeZone: zone }).resolvedOptions().timeZone;
  } catch {
    return "UTC";
  }
}

function deviceName(agent: string) {
  const browser = /Edg\//.test(agent) ? "Edge" : /Firefox\//.test(agent) ? "Firefox" : /Chrome\//.test(agent) ? "Chrome" : /Safari\//.test(agent) ? "Safari" : "Browser";
  const system = /iPhone/.test(agent) ? "iPhone" : /iPad/.test(agent) ? "iPad" : /Android/.test(agent) ? "Android" : /Mac OS X/.test(agent) ? "Mac" : /Windows/.test(agent) ? "Windows" : /Linux/.test(agent) ? "Linux" : "";
  return system ? `${browser} on ${system}` : browser;
}
