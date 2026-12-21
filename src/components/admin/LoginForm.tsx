"use client";

import { useActionState, useEffect, useState } from "react";
import { signIn } from "@/app/(admin)/admin/actions";

export function LoginForm() {
  const [problem, action, busy] = useActionState(signIn, null);
  const [zone, setZone] = useState("");
  const [email, setEmail] = useState("");
  const [show, setShow] = useState(false);
  useEffect(() => setZone(Intl.DateTimeFormat().resolvedOptions().timeZone), []);

  return (
    <form action={action} className="mt-8 space-y-4">
      {/* So dates and "today" match the clock of whoever signs in. */}
      <input type="hidden" name="zone" value={zone} />
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Email</span>
        <input name="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="ad-input" />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Password</span>
        <span className="relative block">
          <input name="password" type={show ? "text" : "password"} autoComplete="current-password" required className="ad-input !pr-16" />
          <button type="button" onClick={() => setShow(!show)} aria-pressed={show} className="absolute inset-y-1 right-1 rounded-lg px-3 text-sm font-medium text-cobalt hover:bg-mist">
            {show ? "Hide" : "Show"}
          </button>
        </span>
      </label>
      <p role="alert" className={problem ? "text-sm font-medium text-[#b01b33]" : "sr-only"}>
        {problem}
      </p>
      <button disabled={busy} className="ad-btn is-main !min-h-12 w-full !text-base">
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
