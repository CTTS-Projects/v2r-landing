import "server-only";
import { createHmac } from "node:crypto";
import postgres from "postgres";

/** Set by the database you connect on Vercel. Neon uses the first name, Supabase the second. */
const databaseUrl = () => process.env.DATABASE_URL || process.env.POSTGRES_URL;

export const hasDatabase = () => Boolean(databaseUrl());

/**
 * Everything the site stores. Runs once per server start and changes nothing that's already
 * there, so a new database needs no set-up step. The lock stops two servers racing to create it.
 */
const SCHEMA = `
  select pg_advisory_xact_lock(860219);

  create table if not exists waitlist_signups (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    email text not null,
    phone text not null,
    country text not null,
    stage text not null default 'new' check (stage in ('new', 'contacted', 'invited', 'onboarded')),
    notes text not null default '',
    created_at timestamptz not null default now(),
    unique (email, phone)
  );
  create index if not exists waitlist_signups_created_at on waitlist_signups (created_at desc);

  create table if not exists admins (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    email text not null unique,
    role text not null check (role in ('owner', 'manager', 'viewer')),
    password_hash text,
    must_change_password boolean not null default false,
    created_at timestamptz not null default now()
  );

  create table if not exists admin_sessions (
    id uuid primary key default gen_random_uuid(),
    token_hash text not null unique,
    owner_proof text,
    admin_id uuid not null references admins (id) on delete cascade,
    time_zone text not null default 'UTC',
    device text not null default '',
    created_at timestamptz not null default now(),
    last_seen_at timestamptz not null default now(),
    expires_at timestamptz not null
  );

  create table if not exists admin_activity (
    id bigint generated always as identity primary key,
    at timestamptz not null default now(),
    admin_name text not null,
    action text not null,
    signups uuid[] not null default '{}'
  );
  create index if not exists admin_activity_at on admin_activity (at desc);

  create table if not exists attempts (
    bucket text not null,
    at timestamptz not null default now()
  );
  create index if not exists attempts_bucket on attempts (bucket, at);

  -- Supabase can offer tables to the public through its web API. With row-level security on and
  -- no rules allowing anyone in, only this site's own connection can read them.
  do $$
  declare name text;
  begin
    for name in
      select relname from pg_class
      where relnamespace = current_schema()::regnamespace and not relrowsecurity
        and relname in ('waitlist_signups', 'admins', 'admin_sessions', 'admin_activity', 'attempts')
    loop
      execute format('alter table %I enable row level security', name);
    end loop;
  end $$;
`;

/**
 * Reads the address each provider gives. Their extras (such as Supabase's "supa" and "pgbouncer")
 * are dropped, because the database would refuse the connection over a setting it doesn't know.
 * Anything not on this computer is always encrypted, even if the address forgets to ask.
 */
function connect(address: string) {
  let url: URL;
  try {
    url = new URL(address);
  } catch {
    // Not the original error: it would put the address, password included, in the logs.
    throw new Error("DATABASE_URL isn't a valid address. If the password has symbols in it, they need to be URL-encoded");
  }
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname);
  const strict = url.searchParams.get("sslmode") === "verify-full";
  const bound = url.searchParams.get("channel_binding") === "require";
  url.search = "";
  return postgres(url.href, {
    ssl: local ? false : strict ? "verify-full" : "require",
    channel_binding: bound ? "require" : "prefer",
    prepare: false, // works with every connection pooler, including Neon's and Supabase's
    max: 5,
    idle_timeout: 20,
    connect_timeout: 10,
    onnotice: () => {},
  });
}

let client: postgres.Sql | undefined;
let ready: Promise<unknown> | undefined;

/** The database, with its tables in place. Throws if none is connected. */
export async function db() {
  const url = databaseUrl();
  if (!url) throw new Error("No database is connected (DATABASE_URL is not set)");
  client ??= connect(url);
  ready ??= client.unsafe(SCHEMA).catch((err) => {
    ready = undefined; // try again on the next request
    throw err;
  });
  await ready;
  return client;
}

/* ───────── Limits on repeated attempts ───────── */

/** A name for "this visitor doing this thing" that can't be turned back into their IP address or email. */
export const bucketFor = (kind: string, value: string) => `${kind}:${createHmac("sha256", databaseUrl() ?? "").update(value).digest("base64url")}`;

/** On Vercel these headers are set by the platform, so visitors can't fake them. */
export const visitorIp = (headers: Headers) => headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";

export async function countAttempts(bucket: string, minutes: number) {
  const sql = await db();
  const [row] = await sql<{ total: number }[]>`
    select count(*)::int as total from attempts where bucket = ${bucket} and at > now() - make_interval(mins => ${minutes})`;
  return row.total;
}

export async function recordAttempts(...buckets: string[]) {
  const sql = await db();
  await sql`delete from attempts where at < now() - interval '1 day'`;
  await sql`insert into attempts ${sql(buckets.map((bucket) => ({ bucket })))}`;
}
