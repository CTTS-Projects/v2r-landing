import Link from "next/link";
import { count } from "@/lib/admin/shared";

/** One headline number. Goes inside a <dl>. */
export function Figure({ label, value, note, href }: { label: string; value: number | string; note?: React.ReactNode; href?: string }) {
  return (
    <div className={`ad-card relative p-5 md:p-6 ${href ? "transition-colors hover:border-cobalt" : ""}`}>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-3xl font-semibold tracking-[-0.035em] md:text-4xl">{typeof value === "number" ? count(value) : value}</dd>
      {note && <dd className="mt-1.5 text-sm text-muted">{note}</dd>}
      {href && <Link href={href} className="absolute inset-0 rounded-[18px]" aria-label={`See ${label.toLowerCase()}`} />}
    </div>
  );
}

/** "Up 12% on the 30 days before". Nothing when there's no earlier number to compare with. */
export function Change({ now, before, than }: { now: number; before: number; than: string }) {
  if (!before) return null;
  const change = Math.round(((now - before) / before) * 100);
  return (
    <>
      <span className="font-medium text-fg">{change === 0 ? "No change" : `${change > 0 ? "Up" : "Down"} ${count(Math.abs(change))}%`}</span> on the {than} before
    </>
  );
}
