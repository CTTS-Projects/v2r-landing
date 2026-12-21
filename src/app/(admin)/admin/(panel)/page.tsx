import type { Metadata } from "next";
import Link from "next/link";
import { ActivityList } from "@/components/admin/ActivityList";
import { AdminIcon } from "@/components/admin/AdminIcon";
import { SignupChart } from "@/components/admin/SignupChart";
import { StageMark } from "@/components/admin/StageMark";
import { getOverview, listActivity, listSignUps } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/admin/session";
import { canEdit, count, filtersToQuery, PERIODS, readFilters, readPeriod, STAGES, type PeriodId, type Query } from "@/lib/admin/shared";

export const metadata: Metadata = { title: "Overview" };

export default async function OverviewPage({ searchParams }: { searchParams: Promise<Query> }) {
  const admin = await requireAdmin();
  const period = readPeriod(await searchParams);
  const [data, latest, activity] = await Promise.all([getOverview(period), listSignUps(readFilters({})), listActivity(1, 6)]);

  const share = (n: number) => (data.total ? Math.round((n / data.total) * 100) : 0);
  const change = data.before ? Math.round(((data.inPeriod - data.before) / data.before) * 100) : null;
  const most = data.topCountries[0]?.total ?? 1;

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-[-0.035em]">Overview</h1>
        {canEdit(admin.role) && data.total > 0 && (
          <a href="/admin/export" className="ad-btn">
            <AdminIcon name="download" className="size-4" />
            Download everyone
          </a>
        )}
      </header>

      <dl className="mt-7 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <Figure label="On the waitlist" value={data.total} href="/admin/signups" />
        <Figure label="Joined today" value={data.today} href="/admin/signups?range=1" />
        <Figure label="Not contacted yet" value={data.stages.new ?? 0} href="/admin/signups?stage=new&sort=oldest" />
        <Figure label="Countries" value={data.countries} />
      </dl>

      <section aria-labelledby="stages" className="ad-card mt-4 p-5 md:p-6">
        <h2 id="stages" className="ad-title">
          Where everyone is
        </h2>
        {data.total > 0 && (
          <div aria-hidden className="mt-5 flex h-2 gap-0.5 overflow-hidden rounded-full">
            {STAGES.map((s) => (data.stages[s.id] ? <i key={s.id} style={{ flexGrow: data.stages[s.id], background: s.color }} /> : null))}
          </div>
        )}
        <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-4">
          {STAGES.map((s) => (
            <li key={s.id}>
              <Link href={`/admin/signups${filtersToQuery({ stage: s.id })}`} className="group block">
                <span className="text-sm text-muted group-hover:text-cobalt">
                  <StageMark stage={s.id} />
                </span>
                <span className="mt-1 block text-lg font-semibold tracking-[-0.02em]">
                  {count(data.stages[s.id] ?? 0)} <span className="text-sm font-normal text-muted">{share(data.stages[s.id] ?? 0)}%</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-semibold tracking-[-0.025em]">Growth</h2>
        <nav aria-label="Period" className="flex max-w-full overflow-x-auto rounded-full border border-line bg-white p-1">
          {(Object.keys(PERIODS) as PeriodId[]).map((id) => (
            <Link
              key={id}
              href={id === "30d" ? "/admin" : `/admin?period=${id}`}
              scroll={false}
              aria-current={id === period ? "true" : undefined}
              className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${id === period ? "bg-cobalt text-white" : "text-muted hover:text-fg"}`}
            >
              {PERIODS[id].label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <section aria-labelledby="growth" className="ad-card min-w-0 p-5 md:p-6 lg:col-span-2">
          <h3 id="growth" className="ad-title">
            Sign-ups in the last {PERIODS[period].label}
          </h3>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-3">
            <span className="text-4xl font-semibold tracking-[-0.04em]">{count(data.inPeriod)}</span>
            {change !== null && (
              <span className="text-sm text-muted">
                <span className="font-medium text-fg">{change === 0 ? "No change" : `${change > 0 ? "Up" : "Down"} ${count(Math.abs(change))}%`}</span> on the {PERIODS[period].label} before
              </span>
            )}
          </p>
          <SignupChart series={data.series} period={period} />
        </section>

        <section aria-labelledby="where" className="ad-card p-5 md:p-6">
          <h3 id="where" className="ad-title">
            Where they’re joining from
          </h3>
          {data.topCountries.length ? (
            <ol className="mt-5 space-y-4">
              {data.topCountries.map((c) => (
                <li key={c.country}>
                  <Link href={`/admin/signups${filtersToQuery({ country: c.country })}`} className="group block">
                    <span className="flex justify-between gap-4 text-sm">
                      <span className="truncate group-hover:text-cobalt">{c.country}</span>
                      <span className="tabular-nums text-muted">{count(c.total)}</span>
                    </span>
                    <i aria-hidden className="mt-1.5 block h-1.5 rounded-r-[3px] bg-cornflower" style={{ width: `${Math.max(1.5, (c.total / most) * 100)}%` }} />
                  </Link>
                </li>
              ))}
              {data.otherCountries > 0 && (
                <li className="flex justify-between text-sm text-muted">
                  Everywhere else <span className="tabular-nums">{count(data.otherCountries)}</span>
                </li>
              )}
            </ol>
          ) : (
            <p className="mt-4 text-muted">No sign-ups in this period.</p>
          )}
        </section>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section aria-labelledby="latest" className="ad-card p-5 md:p-6">
          <SectionTop id="latest" title="Latest sign-ups" href="/admin/signups" />
          {latest.rows.length ? (
            <ul className="mt-2 divide-y divide-midnight/[0.08]">
              {latest.rows.slice(0, 6).map((r) => (
                <li key={r.id}>
                  <Link href={`/admin/signups?open=${r.id}`} className="group flex items-baseline justify-between gap-4 py-3">
                    <span className="min-w-0">
                      <span className="block truncate font-medium group-hover:text-cobalt">{r.name}</span>
                      <span className="block truncate text-sm text-muted">{r.country}</span>
                    </span>
                    <time className="shrink-0 text-sm text-muted" title={r.joined}>
                      {r.ago}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-muted">Nobody has joined yet. The first sign-up from the website will appear here.</p>
          )}
        </section>
        <section aria-labelledby="done" className="ad-card p-5 md:p-6">
          <SectionTop id="done" title="Team activity" href="/admin/activity" />
          {activity.items.length ? (
            <div className="mt-2">
              <ActivityList items={activity.items} />
            </div>
          ) : (
            <p className="mt-4 text-muted">Changes your team makes will be listed here.</p>
          )}
        </section>
      </div>
    </>
  );
}

function Figure({ label, value, href }: { label: string; value: number; href?: string }) {
  const inside = (
    <>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-3xl font-semibold tracking-[-0.035em] md:text-4xl">{count(value)}</dd>
    </>
  );
  return (
    <div className={`ad-card relative p-5 md:p-6 ${href ? "transition-colors hover:border-cobalt" : ""}`}>
      {inside}
      {href && <Link href={href} className="absolute inset-0 rounded-[18px]" aria-label={`See ${label.toLowerCase()}`} />}
    </div>
  );
}

function SectionTop({ id, title, href }: { id: string; title: string; href: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <h2 id={id} className="ad-title">
        {title}
      </h2>
      <Link href={href} className="text-sm font-medium text-cobalt hover:underline">
        See all
      </Link>
    </div>
  );
}
