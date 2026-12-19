"use client";

import { useEffect, useRef, useState } from "react";
import { BLUES } from "@/lib/brand";
import { pillars } from "@/lib/content";
import { gsap, isFinePointer, useGSAP } from "@/lib/gsap";
import { Icon, type IconName } from "./Icon";

const ICONS: IconName[] = ["coaching", "visualise", "habit", "leadership", "enterprise"];
/** One palette step per pillar, light to dark. */
const PANELS = [BLUES.cornflower, BLUES.cobalt, BLUES.sapphire, BLUES.royal, BLUES.navy];

/**
 * The five disciplines. The home page lists their names, and a card that follows the cursor holds
 * the description. `detailed` (the Platform page) prints the descriptions in the list instead.
 */
export function PillarList({ detailed = false }: { detailed?: boolean }) {
  const list = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);

  useGSAP(
    () => {
      const q = gsap.utils.selector(list);
      const scrollTrigger = { trigger: list.current, start: "top 82%" };
      gsap.from(q(".pl-row"), { yPercent: 60, opacity: 0, stagger: 0.08, duration: 1.2, scrollTrigger });
      gsap.from(q(".pl-rule"), { scaleX: 0, transformOrigin: "left", stagger: 0.08, duration: 1.4, ease: "expo.inOut", scrollTrigger });
    },
    { scope: list },
  );

  useEffect(() => {
    const el = list.current;
    const pv = preview.current;
    if (!el || !pv || !isFinePointer()) return;
    const xTo = gsap.quickTo(pv, "x", { duration: 0.7, ease: "power3" });
    const yTo = gsap.quickTo(pv, "y", { duration: 0.7, ease: "power3" });
    const rTo = gsap.quickTo(pv, "rotation", { duration: 0.9, ease: "power3" });
    let lastX = 0;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      xTo(x);
      yTo(e.clientY - r.top);
      rTo(gsap.utils.clamp(-8, 8, (x - lastX) * 0.6));
      lastX = x;
    };
    const enter = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      lastX = e.clientX - r.left;
      gsap.set(pv, { x: lastX, y: e.clientY - r.top });
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointermove", move);
    return () => {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <div ref={list} className="relative" onPointerEnter={() => setHovering(true)} onPointerLeave={() => setHovering(false)}>
      <ul>
        {pillars.map((p, i) => {
          const on = hovering && active === i;
          return (
            <li key={p.title} className="relative" onPointerEnter={() => setActive(i)}>
              <span className="pl-rule absolute inset-x-0 top-0 h-px bg-line" />
              <div
                className={`pl-row group grid grid-cols-[2.25rem_1fr] items-center gap-x-4 gap-y-3 md:grid-cols-[4rem_minmax(0,1fr)_minmax(0,25rem)] md:gap-x-8 ${
                  detailed ? "py-8 md:py-10" : "py-5 md:py-6"
                }`}
              >
                <Icon name={ICONS[i]} className="size-8 text-cornflower md:size-9" weight={1.8} />
                <h3
                  className={`display transition-[translate,color] duration-700 ease-[var(--ease-out-expo)] ${
                    detailed ? "text-[clamp(1.8rem,3.6vw,3.5rem)]" : "text-[clamp(1.55rem,3.4vw,3.2rem)] md:col-span-2"
                  } ${on ? "text-cornflower md:translate-x-5" : ""}`}
                >
                  {p.title}
                </h3>
                {detailed && <p className="col-start-2 leading-relaxed text-muted md:col-start-auto">{p.body}</p>}
              </div>
            </li>
          );
        })}
        <li aria-hidden className="relative">
          <span className="pl-rule absolute inset-x-0 top-0 h-px bg-line" />
        </li>
      </ul>

      {!detailed && (
        <div ref={preview} aria-hidden className="pointer-events-none absolute left-0 top-0 z-10 hidden size-0 md:block">
          <div
            className={`absolute -left-[155px] -top-[200px] h-[400px] w-[310px] overflow-hidden rounded-[28px] transition-[scale,opacity] duration-500 ease-[var(--ease-out-expo)] ${
              hovering ? "scale-100 opacity-100" : "scale-75 opacity-0"
            }`}
          >
            <div className="absolute inset-0 transition-transform duration-700 ease-[var(--ease-out-expo)]" style={{ transform: `translateY(-${active * 100}%)` }}>
              {pillars.map((p, i) => (
                <div key={p.title} className="theme-dark grain-panel relative flex h-full flex-col justify-between p-7" style={{ background: PANELS[i] }}>
                  <Icon name={ICONS[i]} live={hovering && active === i} weight={1.1} className="mx-auto mt-4 size-36 text-white" />
                  <p className="text-[17px] font-medium leading-snug">{p.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
