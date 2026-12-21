import Link from "next/link";
import { count } from "@/lib/admin/shared";

/** A short ranking, with a bar under each name to compare them by. */
export function BarList({ items, others = 0, rest = "Everything else" }: { items: { label: string; total: number; href?: string }[]; others?: number; rest?: string }) {
  const most = Math.max(1, ...items.map((i) => i.total));
  return (
    <ol className="mt-5 space-y-4">
      {items.map((item) => {
        const row = (
          <>
            <span className="flex justify-between gap-4 text-sm">
              <span className="truncate group-hover:text-cobalt" title={item.label}>
                {item.label}
              </span>
              <span className="tabular-nums text-muted">{count(item.total)}</span>
            </span>
            <i aria-hidden className="mt-1.5 block h-1.5 rounded-r-[3px] bg-cornflower" style={{ width: `${Math.max(1.5, (item.total / most) * 100)}%` }} />
          </>
        );
        return (
          <li key={item.label}>
            {item.href ? (
              <Link href={item.href} className="group block">
                {row}
              </Link>
            ) : (
              row
            )}
          </li>
        );
      })}
      {others > 0 && (
        <li className="flex justify-between text-sm text-muted">
          {rest} <span className="tabular-nums">{count(others)}</span>
        </li>
      )}
    </ol>
  );
}
