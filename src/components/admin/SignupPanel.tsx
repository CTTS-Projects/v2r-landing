"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { changeStage, removeSignUps, saveNotes } from "@/app/(admin)/admin/actions";
import { STAGES, type ActivityItem, type SignUp } from "@/lib/admin/shared";
import { AdminIcon, type AdminIconName } from "./AdminIcon";
import { Ask, CopyButton, useAction } from "./Feedback";
import { StageMark } from "./StageMark";

/** Everything about one person, in a panel over the list. `back` is the list's address. */
export function SignupPanel({ person, history, editable, back }: { person: SignUp; history: ActivityItem[]; editable: boolean; back: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [notes, setNotes] = useState(person.notes);
  const [asking, setAsking] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [busy, run] = useAction();
  const unsaved = editable && notes.trim() !== person.notes;

  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
  }, []);

  const leave = () => router.push(back, { scroll: false });
  const close = () => (unsaved ? setLeaving(true) : leave());

  return (
    <dialog
      ref={ref}
      className="ad-panel"
      aria-labelledby="person"
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        close();
      }}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      {/* Fills the panel, so only the dimmed page behind it counts as clicking away. */}
      <div className="min-h-full p-6 pb-10 md:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id="person" className="text-2xl font-semibold tracking-[-0.03em] [overflow-wrap:anywhere]">
              {person.name}
            </h2>
            <p className="mt-1 text-sm text-muted">Joined {person.joined}</p>
          </div>
          <button type="button" onClick={close} aria-label="Close" className="ad-btn !size-10 !p-0">
            <AdminIcon name="close" className="size-4" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2">
          <Contact icon="mail" label="Email" href={`mailto:${person.email}`} />
          <Contact icon="phone" label="Call" href={`tel:${person.phone.replace(/[^\d+]/g, "")}`} />
          <Contact icon="chat" label="WhatsApp" href={`https://wa.me/${person.phone.replace(/\D/g, "")}`} away />
        </div>

        <dl className="mt-6 divide-y divide-midnight/[0.08] border-y border-midnight/[0.08]">
          <Detail label="Email" value={person.email} copy="Email address copied." />
          <Detail label="Phone" value={person.phone} copy="Phone number copied." />
          <Detail label="Country" value={person.country} />
        </dl>

        <fieldset className="mt-7" disabled={!editable || busy}>
          <legend className="ad-title">Stage</legend>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {STAGES.map((s) => (
              <label
                key={s.id}
                className={`flex cursor-pointer items-center rounded-xl border px-3.5 py-2.5 text-sm font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cobalt has-[:disabled]:cursor-default ${
                  s.id === person.stage ? "border-cobalt bg-ice" : "border-line hover:border-cobalt"
                }`}
              >
                <input type="radio" name="stage" className="sr-only" checked={s.id === person.stage} onChange={() => run(() => changeStage([person.id], s.id))} />
                <StageMark stage={s.id} />
                {s.id === person.stage && <AdminIcon name="check" className="ml-auto size-4 text-cobalt" />}
              </label>
            ))}
          </div>
        </fieldset>

        <form
          className="mt-7"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => saveNotes(person.id, notes));
          }}
        >
          <label htmlFor="notes" className="ad-title">
            Notes
          </label>
          <textarea
            id="notes"
            rows={4}
            maxLength={5000}
            readOnly={!editable}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={editable ? "What you talked about, what to do next…" : "No notes yet."}
            className="ad-input mt-3"
          />
          <p className="mt-2 text-sm text-muted">They can ask to see what’s written about them.</p>
          {editable && (
            <button className="ad-btn is-main mt-3" disabled={!unsaved || busy}>
              {busy ? "Saving…" : "Save notes"}
            </button>
          )}
        </form>

        {history.length > 0 && (
          <section aria-labelledby="history" className="mt-8">
            <h3 id="history" className="ad-title">
              History
            </h3>
            <ol className="mt-3 space-y-2.5 border-l border-line pl-4 text-sm">
              {history.map((h) => (
                <li key={h.id} className="text-muted">
                  <span className="font-medium text-fg">{h.by}</span> {h.action.replace("{who}", h.people > 1 ? `them and ${h.people - 1} more` : "them")}
                  <time className="block text-[13px]">{h.when}</time>
                </li>
              ))}
            </ol>
          </section>
        )}

        {editable && (
          <button type="button" className="ad-btn is-danger mt-9" onClick={() => setAsking(true)}>
            <AdminIcon name="trash" className="size-4" />
            Delete this person
          </button>
        )}
      </div>

      <Ask open={asking} title={`Delete ${person.name}?`} action="Delete for good" busy={busy} onClose={() => setAsking(false)} onConfirm={() => run(() => removeSignUps([person.id]), leave)}>
        Their name, email, phone number and notes are erased from the database. This can’t be undone.
      </Ask>
      <Ask open={leaving} title="Leave without saving?" action="Discard notes" onClose={() => setLeaving(false)} onConfirm={leave}>
        Your changes to the notes haven’t been saved.
      </Ask>
    </dialog>
  );
}

function Contact({ icon, label, href, away }: { icon: AdminIconName; label: string; href: string; away?: boolean }) {
  return (
    <a href={href} {...(away && { target: "_blank", rel: "noopener noreferrer" })} className="flex flex-col items-center gap-1.5 rounded-xl bg-mist py-3 text-sm font-medium transition-colors hover:bg-ice hover:text-cobalt">
      <AdminIcon name={icon} className="size-5 text-cobalt" />
      {label}
    </a>
  );
}

function Detail({ label, value, copy }: { label: string; value: string; copy?: string }) {
  return (
    <div className="flex items-center gap-4 py-2.5">
      <dt className="w-16 shrink-0 text-sm text-muted">{label}</dt>
      <dd className="min-w-0 flex-1 [overflow-wrap:anywhere]">{value}</dd>
      {copy && (
        <CopyButton text={value} label={`Copy ${label.toLowerCase()}`} done={copy} hideLabel="sr-only" className="grid size-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-mist hover:text-cobalt" />
      )}
    </div>
  );
}
