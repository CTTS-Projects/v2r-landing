import "server-only";
import { headers } from "next/headers";
import { countJoinedSince } from "./data";
import { requireAdmin } from "./session";
import { PERIODS, type PeriodId } from "./shared";

/**
 * The website's visitor numbers, read from Vercel Web Analytics. Needs ANALYTICS_TOKEN, a Vercel
 * access token limited to this project. https://vercel.com/docs/analytics/web-analytics-api
 *
 * Vercel counts in UTC days and gives each visitor a new anonymous id every day, so the visitors
 * in a week are the visitors on each of its days added together.
 */
const API = "https://api.vercel.com/v1/query/web-analytics/visits";
const DAY = 86_400_000;
const FRESH = 300; // seconds an answer is reused for

type Visits = { visitors: number; pageviews: number };
type Row = Visits & { timestamp?: string; [dimension: string]: unknown };

/** What went wrong, in a way the page can explain. */
export type Trouble = "setup" | "token" | "plan" | "busy";
class AnalyticsError extends Error {
  constructor(readonly trouble: Trouble) {
    super(`Site analytics unavailable: ${trouble}`);
  }
}

/** Vercel gives every request a token naming the team that owns the site. It's only read here to ask for the right team's numbers. */
async function findTeam() {
  try {
    const claims = JSON.parse(Buffer.from((await headers()).get("x-vercel-oidc-token")!.split(".")[1], "base64url").toString());
    return /^team_\w+$/.test(claims.owner_id) ? (claims.owner_id as string) : null;
  } catch {
    return null;
  }
}

async function ask<T>(kind: "count" | "aggregate", since: number, until: number, extra: Record<string, string> = {}): Promise<T> {
  const token = process.env.ANALYTICS_TOKEN?.trim();
  const projectId = process.env.VERCEL_PROJECT_ID;
  if (!token || !projectId) throw new AnalyticsError("setup");
  const teamId = await findTeam();
  const query = new URLSearchParams({
    projectId,
    ...(teamId && { teamId }),
    since: new Date(since).toISOString(),
    until: new Date(until).toISOString(),
    ...extra,
  });

  let res: Response;
  try {
    res = await fetch(`${API}/${kind}?${query}`, { headers: { Authorization: `Bearer ${token}` }, next: { revalidate: FRESH }, signal: AbortSignal.timeout(8000) });
    if (res.ok) return (await res.json()).data as T;
  } catch {
    console.error("Vercel Web Analytics didn't answer");
    throw new AnalyticsError("busy");
  }
  console.error(`Vercel Web Analytics answered ${res.status}: ${(await res.text().catch(() => "")).slice(0, 300)}`);
  throw new AnalyticsError([401, 403, 404].includes(res.status) ? "token" : [400, 402].includes(res.status) ? "plan" : "busy");
}

/** The most-visited values of one thing, such as pages or countries, and how many visitors fell outside them. */
async function top(by: string, since: number, until: number, limit: number) {
  const rows = await ask<Row[]>("aggregate", since, until, { by, limit: String(limit) });
  const items = rows.map((r) => ({ value: String(r[by] ?? ""), total: r.visitors })).filter((r) => r.total > 0);
  return {
    items: items.filter((i) => i.value !== "Others").sort((a, b) => b.total - a.total),
    others: items.find((i) => i.value === "Others")?.total ?? 0,
  };
}

/** When the day, week or month that was `back` before this one began. Weeks start on Monday. */
function startOf(unit: "day" | "week" | "month", back: number, now: number) {
  const d = new Date(now);
  const [y, m, day] = [d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()];
  if (unit === "month") return Date.UTC(y, m - back, 1);
  if (unit === "week") return Date.UTC(y, m, day - ((d.getUTCDay() + 6) % 7) - back * 7);
  return Date.UTC(y, m, day - back);
}

function range(period: PeriodId) {
  const { unit, count } = PERIODS[period];
  // Rounded up, so everyone looking within the same few minutes shares one answer.
  const now = Math.ceil(Date.now() / (FRESH * 1000)) * FRESH * 1000;
  const starts = Array.from({ length: count }, (_, i) => startOf(unit, count - 1 - i, now));
  return { unit, starts, since: starts[0], until: now, before: startOf(unit, count * 2 - 1, now) };
}

const byTime = (unit: "day" | "month", since: number, until: number) => ask<Row[]>("aggregate", since, until, { by: unit, limit: "100" });
const at = (row: Row) => Date.parse(String(row.timestamp));

export type Traffic = {
  now: Visits;
  before: Visits | null;
  series: { start: string; total: number; views: number }[];
  joined: number;
};

async function readTraffic(period: PeriodId): Promise<Traffic> {
  const { unit, starts, since, until, before } = range(period);
  const step = unit === "month" ? "month" : "day";
  const [now, earlier, rows] = await Promise.all([
    ask<Visits>("count", since, until),
    ask<Visits>("count", before, since - 1).catch(() => null), // may be further back than the plan keeps
    byTime(step, since, until),
  ]);

  const series = starts.map((start, i) => {
    const inside = rows.filter((r) => at(r) >= start && at(r) < (starts[i + 1] ?? Infinity));
    const sum = (key: keyof Visits) => inside.reduce((total, r) => total + r[key], 0);
    return { start: new Date(start).toISOString().slice(0, 10), total: sum("visitors"), views: sum("pageviews") };
  });

  // People who joined before visits were being counted shouldn't be set against the visitors since.
  const visited = (list: Row[]) => Math.min(...list.filter((r) => r.visitors > 0).map(at));
  let first = visited(rows);
  if (step === "month" && Number.isFinite(first)) {
    const days = await byTime("day", first, Math.min(until, first + 31 * DAY)).catch(() => []);
    if (Number.isFinite(visited(days))) first = visited(days);
  }
  const joined = Number.isFinite(first) ? await countJoinedSince(new Date(Math.max(first, since))) : 0;
  return { now, before: earlier?.visitors ? earlier : null, series, joined };
}

/** Runs a read, and gives back the reason instead of failing when Vercel can't answer. */
async function attempt<T>(read: () => Promise<T>): Promise<{ data: T; trouble?: undefined } | { data?: undefined; trouble: Trouble }> {
  await requireAdmin();
  try {
    return { data: await read() };
  } catch (err) {
    if (err instanceof AnalyticsError) return { trouble: err.trouble };
    throw err;
  }
}

export const getTraffic = (period: PeriodId) => attempt(() => readTraffic(period));

const countries = new Intl.DisplayNames("en-GB", { type: "region" });
const countryName = (code: string) => {
  if (code === "ZZ") return "Unknown";
  try {
    return countries.of(code) ?? code;
  } catch {
    return "Unknown";
  }
};
const PAGES: Record<string, string> = { "/": "Home", "/platform": "Platform", "/about": "About", "/privacy": "Privacy", "/terms": "Terms", "/delete-account": "Delete account", "/brand": "Brand kit" };
const DEVICES: Record<string, string> = { desktop: "Computer", mobile: "Phone", tablet: "Tablet" };

export const getAnalytics = (period: PeriodId) =>
  attempt(async () => {
    const { since, until } = range(period);
    const list = async (by: string, limit: number, name: (value: string) => string) => {
      const { items, others } = await top(by, since, until, limit);
      return { items: items.map((i) => ({ label: name(i.value), total: i.total })), others };
    };
    const [traffic, pages, sources, places, devices, browsers] = await Promise.all([
      readTraffic(period),
      list("requestPath", 8, (path) => PAGES[path] ?? (path || "Unknown")),
      list("referrerHostname", 8, (host) => host.replace(/^www\./, "") || "Direct or unknown"),
      list("country", 8, countryName),
      list("deviceType", 5, (type) => DEVICES[type.toLowerCase()] ?? (type || "Unknown")),
      list("browserName", 6, (browser) => browser || "Unknown"),
    ]);
    return { ...traffic, pages, sources, places, devices, browsers };
  });
