/** Admin names, rules and formatting used by both the server and the browser. No secrets here. */

/** Where someone is on the way from the waitlist to using V2R, light to dark. */
export const STAGES = [
  { id: "new", label: "New", color: "#7eaaf5" },
  { id: "contacted", label: "Contacted", color: "#3f7ceb" },
  { id: "invited", label: "Invited", color: "#0a41c9" },
  { id: "onboarded", label: "Onboarded", color: "#04174f" },
] as const;
export type Stage = (typeof STAGES)[number]["id"];
export const stageOf = (id: unknown) => STAGES.find((s) => s.id === id);

export type Role = "owner" | "manager" | "viewer";
export const ROLES: Record<Role, { label: string; can: string }> = {
  owner: { label: "Owner", can: "Everything, including the team" },
  manager: { label: "Manager", can: "Update, download and delete sign-ups" },
  viewer: { label: "Viewer", can: "Look, but not change or download" },
};
export const canEdit = (role: Role) => role !== "viewer";

export type SignUp = {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  stage: Stage;
  notes: string;
  joined: string;
  ago: string;
};

/** One thing someone did. "{who}" in the action stands for the people it was done to. */
export type ActivityItem = { id: string; by: string; action: string; when: string; ago: string; people: number; person: { id: string; name: string } | null };

/* ───────── Sign-up filters, kept in the address so a view can be bookmarked or shared ───────── */

export const RANGES = { "1": "Today", "7": "Last 7 days", "30": "Last 30 days", "90": "Last 90 days" } as const;
export const SORTS = { newest: "Newest first", oldest: "Oldest first", name: "Name, A to Z" } as const;
export const PAGE_SIZE = 50;

export type Filters = {
  q: string;
  stage: Stage | "";
  country: string;
  range: keyof typeof RANGES | "";
  sort: keyof typeof SORTS;
  page: number;
};
export type Query = Record<string, string | string[] | undefined>;

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim().slice(0, 100) ?? "";

export function readFilters(query: Query): Filters {
  const range = one(query.range);
  const sort = one(query.sort);
  return {
    q: one(query.q),
    stage: stageOf(one(query.stage))?.id ?? "",
    country: one(query.country),
    range: range in RANGES ? (range as Filters["range"]) : "",
    sort: sort in SORTS ? (sort as Filters["sort"]) : "newest",
    page: Math.min(Math.max(Number.parseInt(one(query.page), 10) || 1, 1), 100_000),
  };
}

/** The address for a set of filters, leaving out anything at its default. */
export function filtersToQuery(filters: Partial<Filters>, extra: Record<string, string> = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...filters, ...extra })) {
    if (value && !(key === "sort" && value === "newest") && !(key === "page" && value === 1)) params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

/* ───────── Overview periods ───────── */

export const PERIODS = {
  "7d": { label: "7 days", unit: "day", count: 7 },
  "30d": { label: "30 days", unit: "day", count: 30 },
  "12w": { label: "12 weeks", unit: "week", count: 12 },
  "12m": { label: "12 months", unit: "month", count: 12 },
} as const;
export type PeriodId = keyof typeof PERIODS;
export const readPeriod = (query: Query): PeriodId => {
  const id = one(query.period);
  return id in PERIODS ? (id as PeriodId) : "30d";
};

export const count = (n: number) => n.toLocaleString("en-GB");
export const plural = (n: number, one: string, many = `${one}s`) => `${count(n)} ${n === 1 ? one : many}`;
/** One number as a share of another: "3.4%", "27%". */
export const share = (part: number, whole: number) => {
  const percent = whole ? Math.min(100, (part / whole) * 100) : 0;
  return `${percent.toLocaleString("en-GB", { maximumFractionDigits: percent < 10 ? 1 : 0 })}%`;
};
