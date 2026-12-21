import type { Metadata } from "next";
import { Suspense } from "react";
import { AnalyticsTrouble } from "@/components/admin/AnalyticsTrouble";
import { BarList } from "@/components/admin/BarList";
import { ColumnChart } from "@/components/admin/ColumnChart";
import { Change, Figure } from "@/components/admin/Figure";
import { PeriodNav } from "@/components/admin/PeriodNav";
import { getAnalytics } from "@/lib/admin/analytics";
import { requireAdmin } from "@/lib/admin/session";
import { PERIODS, readPeriod, share, type PeriodId, type Query } from "@/lib/admin/shared";

export const metadata: Metadata = { title: "Analytics" };

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const admin = await requireAdmin();
  const period = readPeriod(await searchParams);
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-[-0.035em]">Analytics</h1>
        <PeriodNav period={period} page="/admin/analytics" />
      </header>
      <Suspense key={period} fallback={<p className="ad-card mt-7 p-6 text-muted">Getting the numbers from Vercel…</p>}>
        <Numbers period={period} owner={admin.role === "owner"} />
      </Suspense>
    </>
  );
}

async function Numbers({ period, owner }: { period: PeriodId; owner: boolean }) {
  const { data, trouble } = await getAnalytics(period);
  if (trouble) return <AnalyticsTrouble trouble={trouble} period={period} owner={owner} />;

  const { label } = PERIODS[period];
  const { now, before } = data;
  if (!now.pageviews) {
    return (
      <section className="ad-card mt-7 max-w-2xl p-6 md:p-8">
        <h2 className="text-xl font-semibold tracking-[-0.025em]">No visits in the last {label}</h2>
        <p className="mt-2 text-muted">Visits to the website appear here within a few minutes. Some ad blockers stop them being counted, so your own may be missing.</p>
      </section>
    );
  }

  return (
    <>
      <dl className="mt-7 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <Figure label="Visitors" value={now.visitors} note={before && <Change now={now.visitors} before={before.visitors} than={label} />} />
        <Figure label="Page views" value={now.pageviews} note={before && <Change now={now.pageviews} before={before.pageviews} than={label} />} />
        <Figure label="Pages per visitor" value={now.visitors ? (now.pageviews / now.visitors).toLocaleString("en-GB", { maximumFractionDigits: 1 }) : "0"} />
        <Figure label="Joined the waitlist" value={data.joined} note={now.visitors > 0 && `${share(data.joined, now.visitors)} of visitors`} />
      </dl>

      <section aria-labelledby="visitors" className="ad-card mt-4 min-w-0 p-5 md:p-6">
        <h2 id="visitors" className="ad-title">
          Visitors in the last {label}
        </h2>
        <ColumnChart series={data.series} period={period} one="visitor" />
      </section>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Ranking id="pages" title="Pages they looked at" list={data.pages} />
        <Ranking id="sources" title="How they found the site" list={data.sources} />
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <Ranking id="places" title="Where they are" list={data.places} rest="Everywhere else" />
        <Ranking id="devices" title="What they use" list={data.devices} />
        <Ranking id="browsers" title="Browsers" list={data.browsers} />
      </div>

      <p className="mt-6 max-w-3xl text-sm text-muted">
        Every list counts visitors. Counting is anonymous and starts fresh each day, so someone who comes back tomorrow counts again. Days follow UTC, and the numbers update every five minutes.
      </p>
    </>
  );
}

function Ranking({ id, title, list, rest }: { id: string; title: string; list: { items: { label: string; total: number }[]; others: number }; rest?: string }) {
  return (
    <section aria-labelledby={id} className="ad-card min-w-0 p-5 md:p-6">
      <h2 id={id} className="ad-title">
        {title}
      </h2>
      {list.items.length ? <BarList items={list.items} others={list.others} rest={rest} /> : <p className="mt-4 text-muted">Nothing to show for this period.</p>}
    </section>
  );
}
