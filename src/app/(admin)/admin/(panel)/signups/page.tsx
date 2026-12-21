import type { Metadata } from "next";
import { AdminIcon } from "@/components/admin/AdminIcon";
import { Pages } from "@/components/admin/Pages";
import { SignupFilters } from "@/components/admin/SignupFilters";
import { SignupPanel } from "@/components/admin/SignupPanel";
import { SignupTable } from "@/components/admin/SignupTable";
import { getSignUp, listSignUps } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/admin/session";
import { canEdit, filtersToQuery, plural, readFilters, type Query } from "@/lib/admin/shared";

export const metadata: Metadata = { title: "Sign-ups" };

export default async function SignupsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const admin = await requireAdmin();
  const query = await searchParams;
  const filters = readFilters(query);
  const [list, opened] = await Promise.all([listSignUps(filters), typeof query.open === "string" ? getSignUp(query.open) : null]);
  const editable = canEdit(admin.role);
  const filtered = Boolean(filters.q || filters.stage || filters.country || filters.range);
  const back = `/admin/signups${filtersToQuery({ ...filters, page: list.page })}`;

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-[-0.035em]">Sign-ups</h1>
          <p className="mt-1 text-muted" aria-live="polite">
            {filtered ? plural(list.total, "match", "matches") : `${plural(list.total, "person", "people")} on the waitlist`}
          </p>
        </div>
        {editable && list.total > 0 && (
          <a href={`/admin/export${filtersToQuery(filters)}`} className="ad-btn">
            <AdminIcon name="download" className="size-4" />
            {filtered ? "Download these" : "Download everyone"}
          </a>
        )}
      </header>

      <SignupFilters filters={filters} countries={list.countries} />

      {list.rows.length ? (
        <>
          <SignupTable rows={list.rows} editable={editable} back={back} />
          <Pages page={list.page} pages={list.pages} href={(page) => `/admin/signups${filtersToQuery({ ...filters, page })}`} />
        </>
      ) : (
        <div className="ad-card mt-4 px-6 py-16 text-center">
          <p className="text-lg font-semibold tracking-[-0.02em]">{filtered ? "Nobody matches that" : "Nobody has joined yet"}</p>
          <p className="mt-1 text-muted">{filtered ? "Try a shorter search, or clear the filters." : "Sign-ups from the website appear here straight away."}</p>
        </div>
      )}

      {opened && <SignupPanel key={opened.person.id} person={opened.person} history={opened.history} editable={editable} back={back} />}
    </>
  );
}
