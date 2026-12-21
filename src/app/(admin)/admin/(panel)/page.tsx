import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ActivityList } from "@/components/admin/ActivityList";
import { AdminIcon } from "@/components/admin/AdminIcon";
import { BarList } from "@/components/admin/BarList";
import { ColumnChart } from "@/components/admin/ColumnChart";
import { Change, Figure } from "@/components/admin/Figure";
import { PeriodNav } from "@/components/admin/PeriodNav";
import { StageMark } from "@/components/admin/StageMark";
import { getTraffic } from "@/lib/admin/analytics";
import { getOverview, listActivity, listSignUps } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/admin/session";
import { canEdit, count, filtersToQuery, PERIODS, readFilters, readPeriod, share, STAGES, type PeriodId, type Query } from "@/lib/admin/shared";

export const metadata: Metadata = { title: "Overview" };

export default async function OverviewPage({ searchParams }: { searchParams: Promise<Query> }) {
  const admin = await requireAdmin();
  const period = readPeriod(await searchParams);
  const [data, latest, activity] = await Promise.all([getOverview(period), listSignUps(readFilters({})), listActivity(1, 6)]);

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
                  {count(data.stages[s.id] ?? 0)} <span className="text-sm font-normal text-muted">{share(data.stages[s.id] ?? 0, data.total)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-semibold tracking-[-0.025em]">Growth</h2>
        <PeriodNav period={period} page="/admin" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <section aria-labelledby="growth" className="ad-card min-w-0 p-5 md:p-6 lg:col-span-2">
          <h3 id="growth" className="ad-title">
            Sign-ups in the last {PERIODS[period].label}
          </h3>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-3">
            <span className="text-4xl font-semibold tracking-[-0.04em]">{count(data.inPeriod)}</span>
            <span className="text-sm text-muted">
              <Change now={data.inPeriod} before={data.before} than={PERIODS[period].label} />
            </span>
          </p>
          <ColumnChart series={data.series} period={period} one="sign-up" />
        </section>

        <section aria-labelledby="where" className="ad-card p-5 md:p-6">
          <h3 id="where" className="ad-title">
            Where they’re joining from
          </h3>
          {data.topCountries.length ? (
            <BarList
              items={data.topCountries.map((c) => ({ label: c.country, total: c.total, href: `/admin/signups${filtersToQuery({ country: c.country })}` }))}
              others={data.otherCountries}
              rest="Everywhere else"
            />
          ) : (
            <p className="mt-4 text-muted">No sign-ups in this period.</p>
          )}
        </section>
      </div>

      <Suspense key={period} fallback={<p className="ad-card mt-4 p-5 text-muted md:p-6">Getting the visitor numbers…</p>}>
        <Visitors period={period} owner={admin.role === "owner"} />
      </Suspense>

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

/** The website's traffic in brief. It loads after the rest, so a slow answer from Vercel holds nothing up. */
async function Visitors({ period, owner }: { period: PeriodId; owner: boolean }) {
  const { data, trouble } = await getTraffic(period);
  const more = `/admin/analytics${period === "30d" ? "" : `?period=${period}`}`;
  if (trouble === "setup" && !owner) return null;
  return (
    <section aria-labelledby="visitors" className="ad-card mt-4 p-5 md:p-6">
      <SectionTop id="visitors" title={`Website visitors in the last ${PERIODS[period].label}`} href={more} more={trouble === "setup" ? "Set up" : "See analytics"} />
      {data ? (
        <div className="grid gap-x-10 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <dl className="mt-5 flex flex-wrap gap-x-10 gap-y-5 lg:block lg:space-y-5">
            <Small label="Visitors" value={count(data.now.visitors)} note={data.before && <Change now={data.now.visitors} before={data.before.visitors} than={PERIODS[period].label} />} />
            <Small label="Page views" value={count(data.now.pageviews)} />
            <Small label="Visitors who joined" value={data.now.visitors ? share(data.joined, data.now.visitors) : "0%"} />
          </dl>
          <ColumnChart series={data.series} period={period} one="visitor" />
        </div>
      ) : (
        <p className="mt-3 text-muted">
          {trouble === "setup"
            ? "Visits are counted by Vercel. Connect it once to see them here."
            : trouble === "token"
              ? "Vercel didn’t accept the access token."
              : trouble === "plan"
                ? "Your Vercel plan doesn’t keep visits that far back. Pick a shorter period."
                : "Vercel didn’t send the numbers. Reload the page to try again."}
        </p>
      )}
    </section>
  );
}

function Small({ label, value, note }: { label: string; value: string; note?: React.ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-0.5 text-2xl font-semibold tracking-[-0.03em]">{value}</dd>
      {note && <dd className="mt-0.5 text-sm text-muted">{note}</dd>}
    </div>
  );
}

function SectionTop({ id, title, href, more = "See all" }: { id: string; title: string; href: string; more?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <h2 id={id} className="ad-title">
        {title}
      </h2>
      <Link href={href} className="text-sm font-medium text-cobalt hover:underline">
        {more}
      </Link>
    </div>
  );
}
