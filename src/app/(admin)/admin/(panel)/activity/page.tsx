import type { Metadata } from "next";
import { ActivityList } from "@/components/admin/ActivityList";
import { Pages } from "@/components/admin/Pages";
import { listActivity } from "@/lib/admin/data";
import { readFilters, type Query } from "@/lib/admin/shared";

export const metadata: Metadata = { title: "Activity" };

export default async function ActivityPage({ searchParams }: { searchParams: Promise<Query> }) {
  const { items, page, pages } = await listActivity(readFilters(await searchParams).page);
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-[-0.035em]">Activity</h1>
      <p className="mt-2 max-w-xl text-muted">Every change, download and deletion, and who did it. When someone is deleted from the waitlist, their name goes from here too.</p>
      <div className="ad-card mt-7 px-5 py-2 md:px-6">{items.length ? <ActivityList items={items} /> : <p className="py-6 text-muted">Nothing yet.</p>}</div>
      <Pages page={page} pages={pages} href={(n) => `/admin/activity?page=${n}`} />
    </>
  );
}
