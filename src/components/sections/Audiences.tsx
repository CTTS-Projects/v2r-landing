"use client";

import { useRef, useState } from "react";
import { audiences, personas } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { Marquee } from "../Marquee";

export function Audiences() {
  const root = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.from(q(".au-head > *"), { y: 50, opacity: 0, stagger: 0.1, scrollTrigger: { trigger: root.current, start: "top 70%" } });
      gsap.from(q(".au-tab"), { x: -30, opacity: 0, stagger: 0.07, scrollTrigger: { trigger: q(".au-tabs")[0], start: "top 80%" } });
    },
    { scope: root },
  );

  // Content swap on tab change
  useGSAP(
    () => {
      if (!panel.current) return;
      gsap.fromTo(
        panel.current.querySelectorAll(".au-anim"),
        { y: 26, opacity: 0, filter: "blur(6px)" },
        { y: 0, opacity: 1, filter: "blur(0px)", stagger: 0.06, duration: 0.9, overwrite: true },
      );
    },
    { dependencies: [active], scope: panel },
  );

  const onKey = (e: React.KeyboardEvent, i: number) => {
    let next = i;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (i + 1) % audiences.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (i - 1 + audiences.length) % audiences.length;
    else return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  const a = audiences[active];

  return (
    <section id="audiences" ref={root} data-tone="dark" data-chapter="05 · Who it’s for" className="relative overflow-hidden pt-32 md:pt-44">
      <div className="container-x">
        <div className="au-head grid gap-8 md:grid-cols-12 md:items-end">
          <p className="eyebrow md:col-span-12">Who it’s for</p>
          <h2 className="h2 md:col-span-9">
            For anyone ready to change, and the institutions that <em className="serif-em text-ember">help them.</em>
          </h2>
        </div>

        <div className="mt-16 grid gap-10 md:mt-24 md:grid-cols-12 md:gap-8">
          <div role="tablist" aria-label="Audiences" aria-orientation="vertical" className="au-tabs flex gap-2 overflow-x-auto pb-2 md:col-span-4 md:flex-col md:gap-0 md:overflow-visible md:pb-0">
            {audiences.map((item, i) => {
              const on = i === active;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  role="tab"
                  id={`tab-${item.id}`}
                  aria-selected={on}
                  aria-controls={`panel-${item.id}`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={`au-tab group relative flex shrink-0 items-center gap-4 rounded-full border px-4 py-2.5 text-left transition-colors md:rounded-none md:border-0 md:border-t md:px-0 md:py-6 ${
                    on ? "border-ember text-fg md:border-line" : "border-line text-muted hover:text-fg"
                  }`}
                >
                  <span className="hidden font-mono text-[11px] md:inline">0{i + 1}</span>
                  <span className={`text-sm transition-all duration-500 md:font-serif md:text-[2rem] md:leading-none ${on ? "md:translate-x-2 md:italic" : ""}`}>
                    {item.label}
                  </span>
                  <span
                    className={`absolute -top-px left-0 hidden h-px bg-ember transition-all duration-700 ease-[var(--ease-out-expo)] md:block ${on ? "w-full" : "w-0"}`}
                  />
                </button>
              );
            })}
          </div>

          <div
            ref={panel}
            role="tabpanel"
            id={`panel-${a.id}`}
            aria-labelledby={`tab-${a.id}`}
            className="grain relative overflow-hidden rounded-[28px] border border-line bg-[radial-gradient(120%_120%_at_100%_0%,rgba(229,143,91,.18),transparent_55%),radial-gradient(90%_90%_at_0%_100%,rgba(123,108,166,.18),transparent_60%)] p-7 md:col-span-8 md:p-12"
          >
            <span aria-hidden className="au-anim pointer-events-none absolute -right-4 -top-10 font-serif text-[16rem] italic leading-none text-fg/[0.04] md:text-[22rem]">
              0{active + 1}
            </span>
            <p className="au-anim font-mono text-[10.5px] uppercase tracking-[0.18em] text-ember">{a.label}</p>
            <h3 className="au-anim display mt-6 max-w-[16ch] text-[clamp(2.2rem,4.4vw,4.25rem)]">{a.headline}</h3>
            <p className="au-anim lede mt-6 max-w-xl">{a.body}</p>
            <ul className="mt-10 grid gap-3">
              {a.points.map((pt) => (
                <li key={pt} className="au-anim flex items-start gap-4 border-t border-line pt-4 text-[15px] md:text-base">
                  <svg viewBox="0 0 16 16" className="mt-1 size-3.5 shrink-0 text-ember" aria-hidden>
                    <path d="M2 8.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  </svg>
                  {pt}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-28 border-y border-line py-8 md:mt-40 md:py-10">
        <Marquee items={personas} className="display text-[clamp(2rem,5vw,4.5rem)] italic" />
        <Marquee items={[...personas].reverse()} direction={-1} speed={30} className="mt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted md:mt-4" />
      </div>
    </section>
  );
}
