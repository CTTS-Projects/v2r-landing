import "server-only";
import type { Fragment, Sql } from "postgres";
import { db } from "../db";
import { currentAdmin, requireAdmin, type Admin } from "./session";
import { PAGE_SIZE, PERIODS, stageOf, type ActivityItem, type Filters, type PeriodId, type Role, type SignUp, type Stage } from "./shared";

/* Every function here checks who's asking before it reads or changes anything. */

const UUID = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i;
export const isId = (value: unknown): value is string => typeof value === "string" && UUID.test(value);

/* ───────── Dates, in the time zone the admin signed in from ───────── */

const when = (date: Date, timeZone: string) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone }).format(date);

function ago(date: Date) {
  const minutes = Math.max(0, Math.round((Date.now() - date.getTime()) / 60_000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 60 * 24) return `${Math.round(minutes / 60)} h ago`;
  const days = Math.round(minutes / 1440);
  if (days < 31) return days === 1 ? "Yesterday" : `${days} days ago`;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

/* ───────── Sign-ups ───────── */

type Row = { id: string; name: string; email: string; phone: string; country: string; stage: Stage; notes: string; created_at: Date };

const toSignUp = ({ created_at, ...row }: Row, admin: Admin): SignUp => ({ ...row, joined: when(created_at, admin.timeZone), ago: ago(created_at) });

function matching(sql: Sql, { q, stage, country, range }: Filters, timeZone: string): Fragment {
  const like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  // "0803 123" finds "+234 803 123…": compare digits only, without the leading 0 or +.
  const digits = /^[\d\s()+\-.]+$/.test(q) ? q.replace(/\D/g, "").replace(/^0+/, "") : "";
  return sql`
    true
    ${stage ? sql`and stage = ${stage}` : sql``}
    ${country ? sql`and country = ${country}` : sql``}
    ${range ? sql`and created_at >= (date_trunc('day', now() at time zone ${timeZone}) - make_interval(days => ${Number(range) - 1})) at time zone ${timeZone}` : sql``}
    ${q ? sql`and (name ilike ${like} or email ilike ${like} or notes ilike ${like} ${digits ? sql`or regexp_replace(phone, '\\D', '', 'g') like ${`%${digits}%`}` : sql``})` : sql``}
  `;
}

const order = (sql: Sql, sort: Filters["sort"]) =>
  sort === "oldest" ? sql`created_at asc, id` : sort === "name" ? sql`lower(name) asc, id` : sql`created_at desc, id`;

export async function listSignUps(filters: Filters) {
  const admin = await requireAdmin();
  const sql = await db();
  const [{ total }] = await sql<{ total: number }[]>`select count(*)::int as total from waitlist_signups where ${matching(sql, filters, admin.timeZone)}`;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(filters.page, pages);
  const rows = await sql<Row[]>`
    select * from waitlist_signups where ${matching(sql, filters, admin.timeZone)}
    order by ${order(sql, filters.sort)} limit ${PAGE_SIZE} offset ${(page - 1) * PAGE_SIZE}`;
  const countries = await sql<{ country: string }[]>`select distinct country from waitlist_signups order by country`;
  return { rows: rows.map((r) => toSignUp(r, admin)), total, page, pages, countries: countries.map((c) => c.country) };
}

export async function getSignUp(id: string) {
  const admin = await requireAdmin();
  if (!isId(id)) return null;
  const sql = await db();
  const [row] = await sql<Row[]>`select * from waitlist_signups where id = ${id}`;
  if (!row) return null;
  const history = await sql<ActivityRow[]>`
    select id::text, at, admin_name, action, cardinality(signups) as people, ${id}::text as person_id, ${row.name}::text as person_name
    from admin_activity where signups @> array[${id}]::uuid[] order by at desc, id desc limit 20`;
  return { person: toSignUp(row, admin), history: history.map((h) => toActivity(h, admin)) };
}

/** For the spreadsheet download: chosen people, or everyone who matches the filters. */
export async function exportSignUps(filters: Filters, ids: string[]) {
  const admin = await requireAdmin("manager");
  const sql = await db();
  const rows = await sql<Row[]>`
    select * from waitlist_signups
    where ${ids.length ? sql`id = any(${ids}::uuid[])` : matching(sql, filters, admin.timeZone)}
    order by ${order(sql, filters.sort)}`;
  await log(admin, `downloaded ${rows.length} sign-up${rows.length === 1 ? "" : "s"}`);
  return rows.map((r) => ({ ...r, joined: when(r.created_at, admin.timeZone) }));
}

export async function setStage(ids: string[], stage: Stage) {
  const admin = await requireAdmin("manager");
  const sql = await db();
  const changed = await sql<{ id: string }[]>`
    update waitlist_signups set stage = ${stage} where id = any(${ids}::uuid[]) and stage <> ${stage} returning id`;
  if (changed.length) await log(admin, `moved {who} to ${stageOf(stage)!.label}`, changed.map((c) => c.id));
  return changed.length;
}

export async function setNotes(id: string, notes: string) {
  const admin = await requireAdmin("manager");
  const sql = await db();
  const changed = await sql`update waitlist_signups set notes = ${notes} where id = ${id} and notes <> ${notes} returning id`;
  if (changed.length) await log(admin, "updated the notes on {who}", [id]);
}

/** Gone for good, including from the activity log, which only ever holds the id. */
export async function deleteSignUps(ids: string[]) {
  const admin = await requireAdmin("manager");
  const sql = await db();
  const gone = await sql`delete from waitlist_signups where id = any(${ids}::uuid[]) returning id`;
  if (gone.length) await log(admin, `deleted ${gone.length} sign-up${gone.length === 1 ? "" : "s"}`);
  return gone.length;
}

/* ───────── Overview ───────── */

export async function getOverview(period: PeriodId) {
  const { timeZone } = await requireAdmin();
  const sql = await db();
  const { unit, count } = PERIODS[period];
  const step = `1 ${unit}`;
  const back = `${count - 1} ${unit}`;
  const whole = `${count} ${unit}`;
  const start = sql`((date_trunc(${unit}, now() at time zone ${timeZone}) - ${back}::interval) at time zone ${timeZone})`;

  const [[totals], stages, series, [before], countries] = await Promise.all([
    sql<{ total: number; today: number; countries: number }[]>`
      select count(*)::int as total, count(distinct country)::int as countries,
        count(*) filter (where created_at >= date_trunc('day', now() at time zone ${timeZone}) at time zone ${timeZone})::int as today
      from waitlist_signups`,
    sql<{ stage: Stage; total: number }[]>`select stage, count(*)::int as total from waitlist_signups group by stage`,
    sql<{ start: string; total: number }[]>`
      with last as (select date_trunc(${unit}, now() at time zone ${timeZone}) as start),
      buckets as (select generate_series(start - ${back}::interval, start, ${step}::interval) as start from last)
      select to_char(b.start, 'YYYY-MM-DD') as start, count(s.id)::int as total
      from buckets b left join waitlist_signups s
        on s.created_at >= b.start at time zone ${timeZone} and s.created_at < (b.start + ${step}::interval) at time zone ${timeZone}
      group by b.start order by b.start`,
    sql<{ total: number }[]>`
      select count(*)::int as total from waitlist_signups
      where created_at < ${start} and created_at >= ${start} - ${whole}::interval`,
    sql<{ country: string; total: number }[]>`
      select country, count(*)::int as total from waitlist_signups where created_at >= ${start} group by country order by total desc, country`,
  ]);

  return {
    ...totals,
    stages: Object.fromEntries(stages.map((s) => [s.stage, s.total])) as Partial<Record<Stage, number>>,
    series,
    inPeriod: series.reduce((sum, s) => sum + s.total, 0),
    before: before.total,
    topCountries: countries.slice(0, 7),
    otherCountries: countries.slice(7).reduce((sum, c) => sum + c.total, 0),
  };
}

/** How many joined since a moment, to set against the number of visitors. */
export async function countJoinedSince(from: Date) {
  await requireAdmin();
  const sql = await db();
  const [row] = await sql<{ total: number }[]>`select count(*)::int as total from waitlist_signups where created_at >= ${from}`;
  return row.total;
}

/** The number beside "Sign-ups" in the menu. */
export async function countNew() {
  await requireAdmin("viewer", { allowOldPassword: true });
  const sql = await db();
  const [row] = await sql<{ total: number }[]>`select count(*)::int as total from waitlist_signups where stage = 'new'`;
  return row.total;
}

/* ───────── Activity ───────── */

type ActivityRow = { id: string; at: Date; admin_name: string; action: string; people: number; person_id: string | null; person_name: string | null };

const toActivity = (row: ActivityRow, admin: Admin): ActivityItem => ({
  id: row.id,
  by: row.admin_name,
  action: row.action,
  when: when(row.at, admin.timeZone),
  ago: ago(row.at),
  people: row.people,
  person: row.person_id ? { id: row.person_id, name: row.person_name! } : null,
});

export async function log(admin: Pick<Admin, "name">, action: string, signups: string[] = []) {
  const sql = await db();
  await sql`insert into admin_activity (admin_name, action, signups) values (${admin.name}, ${action}, ${signups}::uuid[])`;
}

export async function listActivity(page: number, size = PAGE_SIZE) {
  const admin = await requireAdmin();
  const sql = await db();
  const [{ total }] = await sql<{ total: number }[]>`select count(*)::int as total from admin_activity`;
  const pages = Math.max(1, Math.ceil(total / size));
  const at = Math.min(page, pages);
  const rows = await sql<ActivityRow[]>`
    select a.id::text, a.at, a.admin_name, a.action, cardinality(a.signups) as people, s.id as person_id, s.name as person_name
    from admin_activity a left join waitlist_signups s on cardinality(a.signups) = 1 and s.id = a.signups[1]
    order by a.at desc, a.id desc limit ${size} offset ${(at - 1) * size}`;
  return { items: rows.map((r) => toActivity(r, admin)), page: at, pages };
}

/* ───────── Team ───────── */

export type Member = { id: string; name: string; email: string; role: Role; waiting: boolean; seen: string | null };

export async function listTeam(): Promise<Member[]> {
  await requireAdmin("owner");
  const sql = await db();
  const rows = await sql<{ id: string; name: string; email: string; role: Role; waiting: boolean; seen: Date | null }[]>`
    select a.id, a.name, a.email, a.role, a.must_change_password as waiting, max(s.last_seen_at) as seen
    from admins a left join admin_sessions s on s.admin_id = a.id
    group by a.id order by a.role = 'owner' desc, lower(a.name)`;
  // An owner who has since been replaced in ADMIN_EMAIL can't sign in, so don't list them.
  const me = await currentAdmin();
  return rows.filter((r) => r.role !== "owner" || r.id === me?.id).map((r) => ({ ...r, seen: r.seen && ago(r.seen) }));
}

export type Session = { id: string; device: string; since: string; seen: string; current: boolean };

export async function listSessions(): Promise<Session[]> {
  const admin = await requireAdmin("viewer", { allowOldPassword: true });
  const sql = await db();
  const rows = await sql<{ id: string; device: string; created_at: Date; last_seen_at: Date }[]>`
    select id, device, created_at, last_seen_at from admin_sessions
    where admin_id = ${admin.id} and expires_at > now() order by last_seen_at desc`;
  return rows.map((r) => ({ id: r.id, device: r.device, since: when(r.created_at, admin.timeZone), seen: ago(r.last_seen_at), current: r.id === admin.sessionId }));
}
