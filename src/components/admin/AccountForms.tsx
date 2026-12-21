"use client";

import { useRef } from "react";
import { changePassword, signOutDevice } from "@/app/(admin)/admin/actions";
import type { Session } from "@/lib/admin/data";
import { useAction } from "./Feedback";

export function PasswordForm({ email, min }: { email: string; min: number }) {
  const form = useRef<HTMLFormElement>(null);
  const [busy, run] = useAction();
  return (
    <form
      ref={form}
      className="mt-4 max-w-md space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        run(
          () => changePassword(data),
          (result) => result.ok && form.current?.reset(),
        );
      }}
    >
      {/* Tells password managers whose password this is. */}
      <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Current password</span>
        <input name="now" type="password" autoComplete="current-password" required className="ad-input" />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">New password</span>
        <input name="next" type="password" autoComplete="new-password" required minLength={min} aria-describedby="rule" className="ad-input" />
        <span id="rule" className="mt-1.5 block text-sm text-muted">
          At least {min} characters. Three or four unrelated words work well.
        </span>
      </label>
      <button className="ad-btn is-main" disabled={busy}>
        {busy ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}

export function Devices({ sessions }: { sessions: Session[] }) {
  const [busy, run] = useAction();
  return (
    <>
      <ul className="mt-3 divide-y divide-midnight/[0.08]">
        {sessions.map((s) => (
          <li key={s.id} className="flex items-center justify-between gap-4 py-3">
            <div>
              <p className="font-medium">{s.device}</p>
              <p className="text-sm text-muted">{s.current ? "This device" : `Last used ${s.seen.toLowerCase()}`}</p>
            </div>
            {!s.current && (
              <button type="button" className="ad-btn" disabled={busy} onClick={() => run(() => signOutDevice(s.id))}>
                Sign out
              </button>
            )}
          </li>
        ))}
      </ul>
      {sessions.length > 2 && (
        <button type="button" className="ad-btn mt-3" disabled={busy} onClick={() => run(() => signOutDevice("others"))}>
          Sign out everywhere else
        </button>
      )}
    </>
  );
}
