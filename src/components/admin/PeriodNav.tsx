import Link from "next/link";
import { PERIODS, type PeriodId } from "@/lib/admin/shared";

/** Picks how far back a page looks. The choice is kept in the address. */
export function PeriodNav({ period, page }: { period: PeriodId; page: string }) {
  return (
    <nav aria-label="Period" className="flex max-w-full overflow-x-auto rounded-full border border-line bg-white p-1">
      {(Object.keys(PERIODS) as PeriodId[]).map((id) => (
        <Link
          key={id}
          href={id === "30d" ? page : `${page}?period=${id}`}
          scroll={false}
          aria-current={id === period ? "true" : undefined}
          className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${id === period ? "bg-cobalt text-white" : "text-muted hover:text-fg"}`}
        >
          {PERIODS[id].label}
        </Link>
      ))}
    </nav>
  );
}
