import Link from "next/link";
import type { ActivityItem } from "@/lib/admin/shared";

/** Who did what, newest first. Names link to the person, unless they've since been deleted. */
export function ActivityList({ items }: { items: ActivityItem[] }) {
  return (
    <ol className="divide-y divide-midnight/[0.08]">
      {items.map((item) => {
        const [before, after] = item.action.split("{who}");
        return (
          <li key={item.id} className="flex flex-col gap-x-6 py-3 sm:flex-row sm:items-baseline sm:justify-between">
            <p className="min-w-0 text-muted">
              <span className="font-medium text-fg">{item.by}</span> {before}
              {after !== undefined && (
                <>
                  {item.person ? (
                    <Link href={`/admin/signups?open=${item.person.id}`} className="font-medium text-cobalt hover:underline">
                      {item.person.name}
                    </Link>
                  ) : item.people > 1 ? (
                    `${item.people} people`
                  ) : (
                    "someone since deleted"
                  )}
                  {after}
                </>
              )}
            </p>
            <time className="shrink-0 text-sm text-muted" title={item.when}>
              {item.ago}
            </time>
          </li>
        );
      })}
    </ol>
  );
}
