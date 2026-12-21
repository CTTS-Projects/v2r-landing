"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { filtersToQuery, RANGES, SORTS, STAGES, type Filters } from "@/lib/admin/shared";
import { AdminIcon } from "./AdminIcon";

/** Search and filters. They live in the address, so a view can be bookmarked or sent to a colleague. */
export function SignupFilters({ filters, countries }: { filters: Filters; countries: string[] }) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [q, setQ] = useState(filters.q);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const sent = useRef(filters.q);

  // Follow the address when it changes by itself, such as with the back button.
  useEffect(() => {
    if (filters.q !== sent.current) setQ(filters.q);
    sent.current = filters.q;
  }, [filters.q]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const go = (change: Partial<Filters>) => {
    clearTimeout(timer.current);
    const next = { ...filters, q, ...change, page: 1 };
    sent.current = next.q.trim();
    start(() => router.replace(`/admin/signups${filtersToQuery({ ...next, q: next.q.trim() })}`, { scroll: false }));
  };

  const filtered = Boolean(filters.q || filters.stage || filters.country || filters.range);

  return (
    <form
      role="search"
      className="mt-6 grid grid-cols-2 gap-2 lg:grid-cols-[minmax(0,1fr)_repeat(4,auto)]"
      onSubmit={(e) => {
        e.preventDefault();
        go({});
      }}
    >
      <label className="relative col-span-2 lg:col-span-1">
        <span className="sr-only">Search by name, email, phone or notes</span>
        <AdminIcon name="search" className={`pointer-events-none absolute left-3.5 top-3 size-5 text-muted ${busy ? "animate-pulse" : ""}`} />
        <input
          type="search"
          value={q}
          onChange={(e) => {
            const value = e.target.value;
            setQ(value);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => go({ q: value }), 300);
          }}
          placeholder="Search name, email, phone or notes"
          className="ad-input !pl-11"
        />
      </label>
      <Pick label="Stage" value={filters.stage} onChange={(v) => go({ stage: v as Filters["stage"] })} all="Any stage" options={STAGES.map((s) => [s.id, s.label])} />
      <Pick label="Country" value={filters.country} onChange={(v) => go({ country: v })} all="Any country" options={countries.map((c) => [c, c])} />
      <Pick label="Joined" value={filters.range} onChange={(v) => go({ range: v as Filters["range"] })} all="Any time" options={Object.entries(RANGES)} />
      <Pick label="Order" value={filters.sort} onChange={(v) => go({ sort: v as Filters["sort"] })} options={Object.entries(SORTS)} />
      {filtered && (
        <button
          type="button"
          onClick={() => {
            setQ("");
            go({ q: "", stage: "", country: "", range: "" });
          }}
          className="w-fit rounded px-1 text-left text-sm font-medium text-cobalt hover:underline col-span-2 lg:col-span-5"
        >
          Clear filters
        </button>
      )}
    </form>
  );
}

function Pick({ label, value, all, options, onChange }: { label: string; value: string; all?: string; options: [string, string][]; onChange: (value: string) => void }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="ad-select lg:max-w-44">
      {all && <option value="">{all}</option>}
      {/* A filter from an old link that no longer exists in the list */}
      {value && !options.some(([id]) => id === value) && <option value={value}>{value}</option>}
      {options.map(([id, name]) => (
        <option key={id} value={id}>
          {name}
        </option>
      ))}
    </select>
  );
}
