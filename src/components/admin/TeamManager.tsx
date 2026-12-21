"use client";

import { useRef, useState } from "react";
import { addMember, changeRole, removeMember, resetPassword, type MemberResult } from "@/app/(admin)/admin/actions";
import type { Member } from "@/lib/admin/data";
import { ROLES } from "@/lib/admin/shared";
import { Ask, CopyButton, useAction } from "./Feedback";

export function TeamManager({ team }: { team: Member[] }) {
  const form = useRef<HTMLFormElement>(null);
  const [fresh, setFresh] = useState<MemberResult | null>(null);
  const [asking, setAsking] = useState<{ member: Member; what: "remove" | "reset" } | null>(null);
  const [busy, run] = useAction();
  const shown = (result: MemberResult) => {
    if (result.password) setFresh(result);
    setAsking(null);
  };

  return (
    <>
      {fresh?.password && (
        <section aria-labelledby="fresh" className="mt-7 rounded-[18px] bg-navy p-5 text-white md:p-6">
          <h2 id="fresh" className="ad-title">
            {fresh.message}
          </h2>
          <p className="mt-1 max-w-xl text-sm text-powder">Send this to them privately, along with this site’s /admin address. It’s shown only once, and they’ll choose their own when they first sign in.</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <code className="rounded-lg bg-white/10 px-3.5 py-2 font-mono text-base">{fresh.password}</code>
            <CopyButton text={`Email: ${fresh.email}\nTemporary password: ${fresh.password}`} label="Copy sign-in details" done="Sign-in details copied." />
            <button type="button" className="px-2 text-sm font-medium text-powder hover:text-white" onClick={() => setFresh(null)}>
              Done
            </button>
          </div>
        </section>
      )}

      <ul className="ad-card mt-4 divide-y divide-midnight/[0.08]">
        {team.map((m) => (
          <li key={m.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 px-5 py-4 md:px-6">
            <div className="min-w-0 flex-1 basis-56">
              <p className="truncate font-medium">{m.name}</p>
              <p className="truncate text-sm text-muted">
                {m.email} · {m.waiting ? "Hasn’t signed in yet" : m.seen ? `Active ${m.seen.toLowerCase()}` : "Signed out"}
              </p>
            </div>
            {m.role === "owner" ? (
              <p className="text-sm text-muted">Owner</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                <select aria-label={`Role for ${m.name}`} className="ad-select ad-small !w-auto" value={m.role} disabled={busy} onChange={(e) => run(() => changeRole(m.id, e.target.value))}>
                  <option value="manager">{ROLES.manager.label}</option>
                  <option value="viewer">{ROLES.viewer.label}</option>
                </select>
                <button type="button" className="ad-btn" onClick={() => setAsking({ member: m, what: "reset" })}>
                  Reset password
                </button>
                <button type="button" className="ad-btn is-danger" onClick={() => setAsking({ member: m, what: "remove" })}>
                  Remove
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>

      <section aria-labelledby="add" className="ad-card mt-4 p-5 md:p-6">
        <h2 id="add" className="ad-title">
          Add someone
        </h2>
        <form
          ref={form}
          className="mt-4 grid items-end gap-3 md:grid-cols-[1fr_1fr_auto_auto]"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            run(
              () => addMember(data),
              (result) => {
                shown(result);
                if (result.ok) form.current?.reset();
              },
            );
          }}
        >
          <label>
            <span className="mb-1.5 block text-sm font-medium">Name</span>
            <input name="name" required maxLength={100} autoComplete="off" className="ad-input" />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">Email</span>
            <input name="email" type="email" required maxLength={254} autoComplete="off" className="ad-input" />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium">Role</span>
            <select name="role" className="ad-select" defaultValue="manager">
              <option value="manager">{ROLES.manager.label}</option>
              <option value="viewer">{ROLES.viewer.label}</option>
            </select>
          </label>
          <button className="ad-btn is-main !min-h-11" disabled={busy}>
            Add to team
          </button>
        </form>
        <dl className="mt-6 grid gap-4 border-t border-line pt-5 text-sm md:grid-cols-3">
          {Object.values(ROLES).map((r) => (
            <div key={r.label}>
              <dt className="font-medium">{r.label}</dt>
              <dd className="text-muted">{r.can}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Ask
        open={asking !== null}
        title={asking?.what === "remove" ? `Remove ${asking.member.name}?` : `Reset ${asking?.member.name ?? ""}’s password?`}
        action={asking?.what === "remove" ? "Remove" : "Reset password"}
        busy={busy}
        onClose={() => setAsking(null)}
        onConfirm={() => {
          if (!asking) return;
          if (asking.what === "reset") run(() => resetPassword(asking.member.id), shown);
          else run(() => removeMember(asking.member.id), () => setAsking(null));
        }}
      >
        {asking?.what === "remove" ? "They’re signed out straight away and can’t sign in again. What they did stays in the activity log." : "They’re signed out everywhere, and you’ll get a new temporary password to send them."}
      </Ask>
    </>
  );
}
