"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { joinWaitlist, type WaitlistState } from "@/app/actions";
import { waitlist } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { useVision } from "../VisionContext";
import { Magnetic } from "../Magnetic";

const initial: WaitlistState = { status: "idle", message: "" };

export function Waitlist() {
  const root = useRef<HTMLElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const { vision } = useVision();
  const [role, setRole] = useState(waitlist.roles[0]);
  const [state, action, pending] = useActionState(joinWaitlist, initial);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.from(q(".wl-line > span"), {
        yPercent: 110,
        stagger: 0.1,
        duration: 1.3,
        scrollTrigger: { trigger: root.current, start: "top 65%" },
      });
      gsap.from(q(".wl-reveal"), { y: 30, opacity: 0, stagger: 0.1, scrollTrigger: { trigger: root.current, start: "top 55%" } });
      gsap.fromTo(
        q(".wl-orb"),
        { scale: 0.6, yPercent: 30 },
        { scale: 1, yPercent: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "center center", scrub: true } },
      );
    },
    { scope: root },
  );

  useEffect(() => {
    if (state.status === "ok" && done.current) {
      gsap.fromTo(done.current.children, { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1 });
      gsap.fromTo(".wl-orb", { scale: 1 }, { scale: 1.15, duration: 0.6, yoyo: true, repeat: 1, ease: "power2.inOut" });
    }
  }, [state]);

  return (
    <section
      id="waitlist"
      ref={root}
      data-tone="dark"
      data-chapter="08 · Begin"
      className="relative flex min-h-[100svh] items-center overflow-hidden py-32"
    >
      <div aria-hidden className="wl-orb pointer-events-none absolute left-1/2 top-1/2 -ml-[45vmax] -mt-[45vmax] size-[90vmax]">
        <div className="absolute inset-0 animate-[spin_40s_linear_infinite] rounded-full bg-[conic-gradient(from_0deg,var(--m1),var(--m2),#e58f5b,var(--m3),var(--m1))] opacity-50 blur-[90px]" />
        <div className="absolute inset-[18%] rounded-full bg-ink blur-[60px]" />
      </div>

      <div className="container-x relative">
        <p className="wl-reveal eyebrow flex justify-center">Early access</p>
        <h2 className="display mx-auto mt-8 text-center text-[clamp(2.9rem,7.4vw,8.25rem)]">
          <span className="wl-line line-mask">
            <span>The future of</span>
          </span>
          <span className="wl-line line-mask">
            <span>human transformation</span>
          </span>
          <span className="wl-line line-mask">
            <span>
              <em className="text-ember">starts here.</em>
            </span>
          </span>
        </h2>
        <p className="wl-reveal lede mx-auto mt-8 max-w-lg text-center">
          Join the waitlist for early access, and be among the first to step inside your own vision.
        </p>

        <div className="wl-reveal mx-auto mt-12 max-w-xl">
          {state.status === "ok" ? (
            <div ref={done} role="status" className="grain rounded-[28px] border border-line bg-ink/60 p-8 text-center backdrop-blur-xl">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ember">Confirmed</p>
              <p className="display mt-4 text-4xl">{state.message}</p>
              <p className="mt-3 text-muted">We’ll be in touch when your world is ready to step into.</p>
            </div>
          ) : (
            <form action={action} className="space-y-4">
              <fieldset className="flex flex-wrap justify-center gap-2">
                <legend className="sr-only">I’m joining as</legend>
                {waitlist.roles.map((r) => (
                  <label
                    key={r}
                    className={`cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors ${
                      role === r ? "border-ember bg-ember text-ink" : "border-line text-muted hover:text-fg"
                    }`}
                  >
                    <input type="radio" name="role" value={r} checked={role === r} onChange={() => setRole(r)} className="sr-only" />
                    {r}
                  </label>
                ))}
              </fieldset>
              <input type="hidden" name="vision" value={vision} />
              <div aria-hidden className="absolute -left-[9999px]">
                <label>
                  Leave blank <input type="text" name="company_site" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
              <div className="flex flex-col gap-2 rounded-[28px] border border-line bg-ink/60 p-2 backdrop-blur-xl transition-colors focus-within:border-ember/60 sm:flex-row sm:rounded-full">
                <label htmlFor="wl-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="wl-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@domain.com"
                  className="min-w-0 flex-1 bg-transparent px-5 py-3.5 text-base text-fg outline-none placeholder:text-muted/70"
                  aria-describedby="wl-msg"
                />
                <Magnetic strength={0.2}>
                  <button
                    type="submit"
                    disabled={pending}
                    className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-bone px-7 py-3.5 text-sm font-medium text-ink disabled:opacity-60 sm:w-auto"
                  >
                    <span className="absolute inset-0 translate-y-full rounded-full bg-ember transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-y-0" />
                    <span className="relative">{pending ? "Joining…" : "Join the waitlist"}</span>
                  </button>
                </Magnetic>
              </div>
              <p id="wl-msg" aria-live="polite" className={`min-h-5 text-center text-sm ${state.status === "error" ? "text-ember" : "text-muted"}`}>
                {state.status === "error" ? state.message : vision ? `We’ll save your vision: “${vision}”` : "No spam. One email when your invitation is ready."}
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
