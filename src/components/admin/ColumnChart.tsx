"use client";

import { useState } from "react";
import { count, plural, type PeriodId } from "@/lib/admin/shared";

/** `views` is a second figure, shown beside the first when a column is read. */
type Point = { start: string; total: number; views?: number };

const DAY = { day: "numeric", month: "short", timeZone: "UTC" } as const;
const text = (iso: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", options).format(new Date(`${iso}T00:00:00Z`));

function names(iso: string, period: PeriodId) {
  if (period === "12m") return { short: text(iso, { month: "short", timeZone: "UTC" }), full: text(iso, { month: "long", year: "numeric", timeZone: "UTC" }) };
  if (period === "12w") return { short: text(iso, DAY), full: `Week of ${text(iso, DAY)}` };
  return { short: text(iso, DAY), full: text(iso, { ...DAY, weekday: "short" }) };
}

/** Whole-number steps that are easy to read: 1, 2, 5, 10, 20, 50… */
function axis(max: number) {
  const rough = Math.max(1, max / 4);
  const size = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((n) => n * size).find((n) => n >= rough)!;
  const top = Math.max(step, Math.ceil(max / step) * step);
  return Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
}

/** A count over time, one column per day, week or month. `one` names a single thing counted, such as "sign-up". */
export function ColumnChart({ series, period, one }: { series: Point[]; period: PeriodId; one: string }) {
  const [at, setAt] = useState<number | null>(null);
  const ticks = axis(Math.max(...series.map((p) => p.total)));
  const top = ticks[ticks.length - 1];
  const every = Math.ceil(series.length / 7);
  const on = at === null ? null : series[at];
  const title = `${one[0].toUpperCase()}${one.slice(1)}s`;
  const hasViews = series.some((p) => p.views !== undefined);

  const move = (e: React.KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (e.key === "Escape") setAt(null);
    if (!step) return;
    e.preventDefault();
    setAt((i) => Math.min(series.length - 1, Math.max(0, i === null ? series.length - 1 : i + step)));
  };

  return (
    <div>
      <div
        tabIndex={0}
        role="group"
        aria-label={`${title} over time. Use the left and right arrow keys to read each column.`}
        onKeyDown={move}
        onBlur={() => setAt(null)}
        onPointerLeave={() => setAt(null)}
        className="relative rounded-lg pl-9 pt-12"
      >
        <div className="relative h-52">
          {ticks.map((t) => (
            <div key={t} aria-hidden className={`absolute inset-x-0 h-px ${t ? "bg-midnight/[0.07]" : "bg-midnight/25"}`} style={{ bottom: `${(t / top) * 100}%` }}>
              <span className="absolute -left-9 top-0 w-7 -translate-y-1/2 text-right text-xs text-muted tabular-nums">{count(t)}</span>
            </div>
          ))}
          <div className="absolute inset-0 flex">
            {series.map((p, i) => (
              <div key={p.start} className="ad-col" data-on={at === i} onPointerEnter={() => setAt(i)} onPointerDown={() => setAt(i)}>
                <i style={{ height: `${(p.total / top) * 100}%` }} />
              </div>
            ))}
          </div>
          {on && at !== null && (
            <div
              aria-live="polite"
              className="pointer-events-none absolute z-10 whitespace-nowrap rounded-lg bg-navy px-3 py-2 text-xs text-powder"
              style={{
                bottom: `calc(${(on.total / top) * 100}% + 8px)`,
                left: `${((at + 0.5) / series.length) * 100}%`,
                transform: `translateX(-${Math.min(92, Math.max(8, ((at + 0.5) / series.length) * 100))}%)`,
              }}
            >
              <strong className="block text-sm font-semibold text-white">{plural(on.total, one)}</strong>
              {on.views !== undefined && <span className="block">{plural(on.views, "page view")}</span>}
              {names(on.start, period).full}
            </div>
          )}
        </div>
        <div aria-hidden className="mt-2 flex h-5 text-xs text-muted">
          {series.map((p, i) => (
            <span key={p.start} className="relative flex-1">
              {/* Counted from the right, so the newest column always has its label. */}
              {(series.length - 1 - i) % every === 0 && <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">{names(p.start, period).short}</span>}
            </span>
          ))}
        </div>
      </div>
      <details className="mt-4 text-sm">
        <summary className="w-fit cursor-pointer rounded font-medium text-cobalt">Show as a table</summary>
        <div tabIndex={0} role="region" aria-label={`${title} over time, as a table`} className="mt-3 max-h-64 overflow-y-auto rounded-xl border border-line">
          <table className="ad-table">
            <thead>
              <tr>
                <th>When</th>
                <th className="!text-right">{title}</th>
                {hasViews && <th className="!text-right">Page views</th>}
              </tr>
            </thead>
            <tbody>
              {series.toReversed().map((p) => (
                <tr key={p.start}>
                  <td>{names(p.start, period).full}</td>
                  <td className="text-right tabular-nums">{count(p.total)}</td>
                  {hasViews && <td className="text-right tabular-nums">{count(p.views ?? 0)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
