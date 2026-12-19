"use client";

import { useRef } from "react";
import { difference, vision } from "@/lib/content";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { ContourSphere, OrbitRing } from "../Engraved";

/** The About page: why V2R exists, what it believes, what it helps with and where it works. */
export function Purpose() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      q(".pu-rise").forEach((el) => {
        gsap.from(el.children, { y: 36, opacity: 0, stagger: 0.08, scrollTrigger: { trigger: el, start: "top 84%" } });
      });
      const quote = q(".pu-quote")[0];
      if (quote) {
        const split = SplitText.create(quote, { type: "lines,chars", mask: "lines" });
        gsap.from(split.chars, { yPercent: 110, stagger: 0.012, duration: 1.1, scrollTrigger: { trigger: quote, start: "top 80%" } });
      }
    },
    { scope: root },
  );

  return (
    <section ref={root} data-tone="azure" aria-label="Our purpose" className="relative pt-10">
      <div className="container-x relative">
        <div className="pu-rise grid gap-8 border-t border-line pt-12 md:grid-cols-12">
          <p className="eyebrow self-start md:col-span-4">Our purpose</p>
          <div className="space-y-6 md:col-span-8">
            <p className="text-[clamp(1.6rem,2.8vw,2.5rem)] font-semibold leading-[1.15] tracking-[-0.03em]">{vision.purpose[0]}</p>
            <p className="lede max-w-2xl">{vision.purpose[1]}</p>
          </div>
        </div>

        <figure className="relative my-32 md:my-48">
          <OrbitRing size="clamp(300px,52vw,820px)" tilt={74} turn={-8} className="left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-60" />
          <ContourSphere size="clamp(64px,9vw,150px)" depth={0.8} className="-top-28 left-[4%] md:-top-10" />
          <blockquote className="relative">
            <p className="pu-quote display mx-auto max-w-[15ch] text-center text-[clamp(2.6rem,7vw,7.6rem)]">“{vision.quote}”</p>
          </blockquote>
        </figure>

        <div className="grid gap-16 md:grid-cols-2 md:gap-10">
          <div className="pu-rise">
            <h2 className="eyebrow">Built to help you</h2>
            <ul className="mt-8">
              {difference.outcomes.map((o) => (
                <li key={o} className="border-t border-line py-3.5 text-xl font-medium tracking-[-0.02em] first-letter:uppercase last:border-b">
                  {o}
                </li>
              ))}
            </ul>
          </div>
          <div className="pu-rise">
            <h2 className="eyebrow">Where we work</h2>
            <ul className="mt-8 flex flex-wrap gap-2.5">
              {vision.focus.map((f) => (
                <li key={f} className="rounded-full bg-ice px-4 py-2 text-[15px]">
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
