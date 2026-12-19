"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { joinWaitlist, type WaitlistState } from "@/app/actions";
import { waitlist } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { useVision } from "../VisionContext";
import { Magnetic } from "../Magnetic";
import { ContourField, ContourSphere } from "../Engraved";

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
      data-tone="white"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-[linear-gradient(180deg,transparent,color-mix(in_oklab,var(--color-ice)_80%,transparent))] py-32"
    >
      <div aria-hidden className="wl-orb pointer-events-none absolute left-1/2 top-1/2 -ml-[62vmax] -mt-[62vmax] size-[124vmax]">
        <ContourField className="inset-0 size-full" />
      </div>
      <ContourSphere size="clamp(56px,12vw,190px)" depth={1} className="left-[5%] top-[3%] md:left-[6%] md:top-[16%]" />
      <ContourSphere size="clamp(44px,6vw,100px)" depth={0.7} className="bottom-[3%] right-[8%] md:bottom-[14%] md:right-[9%]" />

      <div className="container-x relative">
        <p className="wl-reveal eyebrow mx-auto flex">Early access</p>
        <h2 className="display mx-auto mt-8 text-center text-[clamp(2.5rem,6.4vw,7rem)]">
          <span className="wl-line line-mask">
            <span>The future of</span>
          </span>
          <span className="wl-line line-mask">
            <span>human transformation</span>
          </span>
          <span className="wl-line line-mask">
            <span>
              <em className="text-gradient">starts here.</em>
            </span>
          </span>
        </h2>
        <div className="wl-reveal mx-auto mt-12 max-w-xl">
          {state.status === "ok" ? (
            <div ref={done} role="status" className="glass glass-blur rounded-[30px] p-8 text-center">
              <p className="label text-cornflower">Confirmed</p>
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
                    className={`chip cursor-pointer px-4 py-2 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cobalt has-[:focus-visible]:[outline-style:solid] ${role === r ? "chip-on" : ""}`}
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
              <div className="glass glass-blur flex flex-col gap-2 rounded-[28px] p-2 transition-shadow duration-500 shadow-none focus-within:shadow-[0_0_0_1.5px_var(--color-cobalt)] sm:flex-row sm:rounded-full">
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
                    className="btn btn-primary w-full px-7 py-3.5 sm:w-auto"
                  >
                    {pending ? "Joining…" : "Join the waitlist"}
                  </button>
                </Magnetic>
              </div>
              <p id="wl-msg" aria-live="polite" className={`min-h-5 text-center text-sm ${state.status === "error" ? "font-medium text-[#c8243f]" : "text-muted"}`}>
                {state.status === "error" ? state.message : vision ? `We’ll save your vision: “${vision}”` : "No spam. One email when your invitation is ready."}
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
