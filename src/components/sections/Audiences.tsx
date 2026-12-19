"use client";

import { useEffect, useRef, useState } from "react";
import { audiences } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { SectionHeader } from "../SectionHeader";
import { Icon, type IconName } from "../Icon";

export function Audiences() {
  const root = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.from(q(".au-tab"), { x: -30, opacity: 0, stagger: 0.07, scrollTrigger: { trigger: q(".au-tabs")[0], start: "top 80%" } });
    },
    { scope: root },
  );

  // /platform#education opens that tab.
  useEffect(() => {
    const i = audiences.findIndex((item) => `#${item.id}` === window.location.hash);
    if (i > 0) setActive(i);
  }, []);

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
    <section id="audiences" ref={root} data-tone="white" className="relative overflow-hidden pt-28 md:pt-36">
      {audiences.map((item) => (
        <span key={item.id} id={item.id} aria-hidden className="absolute top-0" />
      ))}
      <div className="container-x relative">
        <SectionHeader
          eyebrow="Who it’s for"
          title={
            <>
              For anyone ready to change, and the institutions that <em className="text-gradient">help them.</em>
            </>
          }
        />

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
                    on ? "chip-on md:border-line md:bg-transparent md:text-fg" : "border-line text-muted hover:text-fg"
                  }`}
                >
                  <Icon name={item.id as IconName} live={on} className="size-5 shrink-0 md:size-8" weight={1.9} />
                  <span
                    className={`text-sm transition-all duration-500 md:text-[1.7rem] md:font-semibold md:leading-none md:tracking-[-0.03em] ${on ? "md:translate-x-2 md:text-cornflower" : ""}`}
                  >
                    {item.label}
                  </span>
                  <span
                    className={`absolute -top-px left-0 hidden h-[2px] bg-gradient-to-r from-cobalt via-cornflower to-sky transition-all duration-700 ease-[var(--ease-out-expo)] md:block ${on ? "w-full" : "w-0"}`}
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
            className="glass relative overflow-hidden rounded-[32px] p-7 md:col-span-8 md:p-12"
          >
            {/* The audience's icon, engraved large into the card */}
            <span key={a.id} aria-hidden className="pointer-events-none absolute -bottom-16 -right-10 hidden text-cornflower/[0.13] md:block">
              <Icon name={a.id as IconName} live className="size-96" weight={0.7} />
            </span>
            <p className="au-anim label relative text-cornflower">{a.label}</p>
            <h3 className="au-anim display relative mt-6 max-w-[16ch] text-[clamp(2rem,3.8vw,3.75rem)]">{a.headline}</h3>
            <p className="au-anim lede relative mt-6 max-w-xl">{a.body}</p>
            <ul className="relative mt-10 grid gap-3">
              {a.points.map((pt) => (
                <li key={pt} className="au-anim flex items-start gap-4 border-t border-line pt-4 text-[15px] md:text-base">
                  <svg viewBox="0 0 16 16" className="mt-1 size-3.5 shrink-0 text-cornflower" aria-hidden>
                    <path d="M2 8.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="1.8" />
                  </svg>
                  {pt}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

    </section>
  );
}
