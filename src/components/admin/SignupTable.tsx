"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { changeStage, removeSignUps } from "@/app/(admin)/admin/actions";
import { plural, STAGES, type SignUp, type Stage } from "@/lib/admin/shared";
import { AdminIcon } from "./AdminIcon";
import { Ask, CopyButton, useAction } from "./Feedback";
import { StageMark } from "./StageMark";

/** The list, with tick boxes for acting on several people at once. `back` is the current view's address. */
export function SignupTable({ rows, editable, back }: { rows: SignUp[]; editable: boolean; back: string }) {
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [asking, setAsking] = useState(false);
  const [busy, run] = useAction();
  // Only what's on screen can be acted on, even if the list has changed since it was ticked.
  const chosen = useMemo(() => rows.filter((r) => picked.has(r.id)), [rows, picked]);
  const ids = chosen.map((r) => r.id);
  const all = rows.length > 0 && chosen.length === rows.length;

  const toggle = (id: string) =>
    setPicked((old) => {
      const next = new Set(old);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const open = (id: string) => `${back}${back.includes("?") ? "&" : "?"}open=${id}`;

  return (
    <>
      <div className="ad-card mt-4 overflow-hidden">
        <table className="ad-table max-md:block">
          <thead className="max-md:block">
            <tr className="max-md:flex max-md:items-center">
              {editable && (
                <th className="w-12 !pl-5">
                  <input
                    type="checkbox"
                    className="ad-check block"
                    aria-label="Select everyone on this page"
                    checked={all}
                    ref={(el) => {
                      if (el) el.indeterminate = chosen.length > 0 && !all;
                    }}
                    onChange={() => setPicked(all ? new Set() : new Set(rows.map((r) => r.id)))}
                  />
                </th>
              )}
              <th className="md:hidden">Select all</th>
              <th className={`max-md:hidden ${editable ? "" : "!pl-5"}`}>Name</th>
              <th className="max-md:hidden">Phone</th>
              <th className="max-lg:hidden">Country</th>
              <th className="max-md:hidden">Stage</th>
              <th className="!pr-5 !text-right max-md:hidden">Joined</th>
            </tr>
          </thead>
          <tbody className="max-md:block">
            {rows.map((r) => (
              <tr key={r.id} data-on={picked.has(r.id)} className="relative max-md:flex max-md:items-start max-md:border-b max-md:border-midnight/[0.08] max-md:last:border-0">
                {editable && (
                  <td className="w-12 !pl-5 max-md:!border-0 max-md:!pt-4">
                    <input type="checkbox" className="ad-check relative z-10 block" aria-label={`Select ${r.name}`} checked={picked.has(r.id)} onChange={() => toggle(r.id)} />
                  </td>
                )}
                <td className={`max-w-0 max-md:min-w-0 max-md:max-w-none max-md:flex-1 max-md:!border-0 md:w-[36%] ${editable ? "" : "!pl-5"}`}>
                  {/* The link covers the whole row, so anywhere on it opens the person. */}
                  <Link href={open(r.id)} scroll={false} className="block truncate font-medium after:absolute after:inset-0 hover:text-cobalt">
                    {r.name}
                  </Link>
                  <span className="block truncate text-sm text-muted">{r.email}</span>
                  <span className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted md:hidden">
                    <StageMark stage={r.stage} />
                    <span>{r.country}</span>
                    <span>{r.ago}</span>
                  </span>
                </td>
                <td className="whitespace-nowrap tabular-nums max-md:hidden">{r.phone}</td>
                <td className="max-lg:hidden">{r.country}</td>
                <td className="max-md:hidden">
                  <StageMark stage={r.stage} />
                </td>
                <td className="whitespace-nowrap !pr-5 text-right text-muted max-md:hidden" title={r.joined}>
                  {r.ago}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {chosen.length > 0 && (
        <div role="region" aria-label="Selected sign-ups" className="sticky bottom-[4.75rem] z-20 mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-navy p-3 pl-5 text-white lg:bottom-6">
          <p className="mr-auto py-1 font-medium" aria-live="polite">
            {chosen.length} selected
          </p>
          <select
            aria-label="Move the selected people to a stage"
            className="ad-select ad-small !w-auto"
            value=""
            disabled={busy}
            onChange={(e) => run(() => changeStage(ids, e.target.value as Stage), () => setPicked(new Set()))}
          >
            <option value="" disabled>
              Move to…
            </option>
            {STAGES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
          <CopyButton text={chosen.map((r) => r.email).join(", ")} label="Copy emails" hideLabel="max-md:sr-only" done={`${plural(chosen.length, "email address", "email addresses")} copied.`} />
          <a href={`/admin/export?ids=${ids.join(",")}`} className="ad-btn">
            <AdminIcon name="download" className="size-4" />
            <span className="max-md:sr-only">Download</span>
          </a>
          <button type="button" className="ad-btn is-danger" onClick={() => setAsking(true)}>
            <AdminIcon name="trash" className="size-4" />
            <span className="max-md:sr-only">Delete</span>
          </button>
          <button type="button" className="grid size-10 place-items-center rounded-full text-powder hover:bg-white/10 hover:text-white" onClick={() => setPicked(new Set())} aria-label="Clear the selection">
            <AdminIcon name="close" className="size-4" />
          </button>
        </div>
      )}

      <Ask
        open={asking}
        title={chosen.length === 1 ? `Delete ${chosen[0].name}?` : `Delete ${plural(chosen.length, "sign-up")}?`}
        action="Delete for good"
        busy={busy}
        onClose={() => setAsking(false)}
        onConfirm={() =>
          run(
            () => removeSignUps(ids),
            () => {
              setAsking(false);
              setPicked(new Set());
            },
          )
        }
      >
        Their name, email, phone number and notes are erased from the database. This can’t be undone.
      </Ask>
    </>
  );
}
