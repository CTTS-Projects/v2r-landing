"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { deleteSignUps, isId, log, setNotes, setStage } from "@/lib/admin/data";
import { checkPassword, currentAdmin, endSession, hashPassword, isOwnerEmail, MIN_PASSWORD, requireAdmin, startSession, temporaryPassword } from "@/lib/admin/session";
import { count, plural, ROLES, stageOf, type Role } from "@/lib/admin/shared";
import { checkDetails, clean } from "@/lib/waitlist";

/**
 * Everything an admin can do. These can be called directly over the internet, so each one checks
 * who is asking (here or in the data function it calls) and what it was sent.
 */
export type Outcome = { ok: boolean; message: string };

const ids = (value: unknown) => (Array.isArray(value) ? value.filter(isId).slice(0, 500) : []);
const nothing: Outcome = { ok: false, message: "Nothing was selected." };

/* ───────── Signing in and out ───────── */

export async function signIn(_prev: string | null, form: FormData): Promise<string | null> {
  const email = clean(form.get("email")).toLowerCase().slice(0, 254);
  const password = String(form.get("password") ?? "").slice(0, 200);
  if (!email || !password) return "Enter your email and password.";
  let problem: string | null;
  try {
    problem = await startSession(email, password, String(form.get("zone") ?? "").slice(0, 60));
  } catch (err) {
    console.error("[admin] sign-in failed:", err instanceof Error ? err.message : "unknown error");
    return "We couldn’t reach the database. Please try again in a moment.";
  }
  if (problem) return problem;
  redirect("/admin");
}

export async function signOut() {
  await endSession();
  redirect("/admin/login");
}

/* ───────── Sign-ups ───────── */

export async function changeStage(selected: string[], stage: string): Promise<Outcome> {
  await requireAdmin("manager");
  const to = stageOf(stage);
  const people = ids(selected);
  if (!to || !people.length) return nothing;
  const changed = await setStage(people, to.id);
  refresh();
  if (!changed) return { ok: true, message: `Already in ${to.label}.` };
  return { ok: true, message: `${changed === 1 ? "Moved" : `${count(changed)} people moved`} to ${to.label}.` };
}

export async function saveNotes(id: string, notes: string): Promise<Outcome> {
  await requireAdmin("manager");
  if (!isId(id) || typeof notes !== "string") return nothing;
  await setNotes(id, notes.trim().slice(0, 5000));
  refresh();
  return { ok: true, message: "Notes saved." };
}

export async function removeSignUps(selected: string[]): Promise<Outcome> {
  await requireAdmin("manager");
  const people = ids(selected);
  if (!people.length) return nothing;
  const gone = await deleteSignUps(people);
  refresh();
  return { ok: true, message: `${plural(gone, "sign-up")} deleted.` };
}

/* ───────── Team (owner only) ───────── */

export type MemberResult = { ok: boolean; message: string; password?: string; email?: string };

const asRole = (value: unknown): Exclude<Role, "owner"> | null => (value === "manager" || value === "viewer" ? value : null);

export async function addMember(form: FormData): Promise<MemberResult> {
  const admin = await requireAdmin("owner");
  const name = clean(form.get("name"));
  const email = clean(form.get("email")).toLowerCase();
  const role = asRole(form.get("role"));
  const problems = checkDetails({ name, email, phone: "-" });
  const problem = problems.name ?? problems.email ?? (role ? null : "Choose a role.");
  if (problem) return { ok: false, message: problem };
  if (isOwnerEmail(email)) return { ok: false, message: "That’s the owner’s email address." };

  const password = temporaryPassword();
  const sql = await db();
  const added = await sql`
    insert into admins ${sql({ name, email, role: role!, password_hash: await hashPassword(password), must_change_password: true })}
    on conflict (email) do nothing returning id`;
  if (!added.length) return { ok: false, message: "Someone with that email is already on the team." };
  await log(admin, `added ${name} to the team as ${ROLES[role!].label.toLowerCase()}`);
  refresh();
  return { ok: true, message: `${name} can now sign in.`, password, email };
}

export async function changeRole(id: string, value: string): Promise<Outcome> {
  const admin = await requireAdmin("owner");
  const role = asRole(value);
  if (!isId(id) || !role) return nothing;
  const sql = await db();
  const [row] = await sql<{ name: string }[]>`update admins set role = ${role} where id = ${id} and role not in ('owner', ${role}) returning name`;
  if (!row) return { ok: false, message: "That role wasn’t changed." };
  await log(admin, `made ${row.name} a ${ROLES[role].label.toLowerCase()}`);
  refresh();
  return { ok: true, message: `${row.name} is now a ${ROLES[role].label.toLowerCase()}.` };
}

export async function resetPassword(id: string): Promise<MemberResult> {
  const admin = await requireAdmin("owner");
  if (!isId(id)) return nothing;
  const password = temporaryPassword();
  const sql = await db();
  const [row] = await sql<{ name: string; email: string }[]>`
    update admins set password_hash = ${await hashPassword(password)}, must_change_password = true
    where id = ${id} and role <> 'owner' returning name, email`;
  if (!row) return { ok: false, message: "That password can’t be reset here." };
  await sql`delete from admin_sessions where admin_id = ${id}`;
  await log(admin, `reset ${row.name}’s password`);
  refresh();
  return { ok: true, message: `${row.name} has a new temporary password.`, password, email: row.email };
}

export async function removeMember(id: string): Promise<Outcome> {
  const admin = await requireAdmin("owner");
  if (!isId(id)) return nothing;
  const sql = await db();
  const [row] = await sql<{ name: string }[]>`delete from admins where id = ${id} and role <> 'owner' returning name`;
  if (!row) return { ok: false, message: "That person can’t be removed." };
  await log(admin, `removed ${row.name} from the team`);
  refresh();
  return { ok: true, message: `${row.name} can no longer sign in.` };
}

/* ───────── Your own account ───────── */

export async function changePassword(form: FormData): Promise<Outcome> {
  const admin = await requireAdmin("viewer", { allowOldPassword: true });
  if (admin.role === "owner") return { ok: false, message: "The owner’s password is set on Vercel." };
  const now = String(form.get("now") ?? "").slice(0, 200);
  const next = String(form.get("next") ?? "").slice(0, 200);
  if (next.length < MIN_PASSWORD) return { ok: false, message: `Use at least ${MIN_PASSWORD} characters.` };
  if (next === now) return { ok: false, message: "Choose a password you haven’t used here before." };
  const sql = await db();
  const [row] = await sql<{ password_hash: string }[]>`select password_hash from admins where id = ${admin.id}`;
  if (!(await checkPassword(now, row?.password_hash))) return { ok: false, message: "Your current password isn’t right." };
  await sql`update admins set password_hash = ${await hashPassword(next)}, must_change_password = false where id = ${admin.id}`;
  await sql`delete from admin_sessions where admin_id = ${admin.id} and id <> ${admin.sessionId}`;
  await log(admin, "changed their password");
  if (admin.mustChangePassword) redirect("/admin");
  refresh();
  return { ok: true, message: "Password changed. Other devices have been signed out." };
}

/** Signs out one device, or every device but this one. */
export async function signOutDevice(id: string | "others"): Promise<Outcome> {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/login");
  const sql = await db();
  if (id === "others") await sql`delete from admin_sessions where admin_id = ${admin.id} and id <> ${admin.sessionId}`;
  else if (isId(id)) await sql`delete from admin_sessions where admin_id = ${admin.id} and id = ${id}`;
  else return nothing;
  refresh();
  return { ok: true, message: "Signed out." };
}
