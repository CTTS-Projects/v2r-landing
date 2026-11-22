"use client";

import { useRef } from "react";
import { problem } from "@/lib/content";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/**
 * Pinned. The statement starts out of focus, abstract, and sharpens word by word
 * as you scroll. Then the vague dream blurs away while the vivid one comes into focus.
 */
export function Problem() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const reduce = prefersReducedMotion();
      const blur = (px: number) => (reduce ? "blur(0px)" : `blur(${px}px)`);

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "+=220%",
          pin: q(".pin")[0],
          scrub: 0.6,
        },
      });

      tl.fromTo(
        q(".pw"),
        { opacity: 0.12, filter: blur(14), yPercent: 12 },
        { opacity: 1, filter: blur(0), yPercent: 0, stagger: 0.12, duration: 0.6 },
        0,
      )
        .fromTo(q(".p-vague"), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.8 }, ">-0.2")
        .fromTo(q(".p-vivid"), { opacity: 0.1, filter: blur(10), y: 40 }, { opacity: 0.25, filter: blur(10), y: 0, duration: 0.8 }, "<")
        .to(q(".p-vague"), { opacity: 0.25, filter: blur(10), duration: 1.4 }, ">+0.3")
        .to(q(".p-vivid"), { opacity: 1, filter: blur(0), duration: 1.4 }, "<")
        .fromTo(q(".p-line"), { scaleX: 0 }, { scaleX: 1, duration: 1.4 }, "<")
        .to({}, { duration: 0.6 });
    },
    { scope: root },
  );

  return (
    <section id="gap" ref={root} data-tone="dark" data-chapter="01 · The gap" className="relative">
      <div className="pin flex min-h-[100svh] items-center py-24">
        <div className="container-x">
          <p className="eyebrow mb-10">{problem.kicker}</p>
          <p className="display max-w-[22ch] text-[clamp(2.3rem,5.6vw,6rem)] leading-[1.02]">
            <span className="sr-only">{problem.statement.join(" ").replaceAll("*", "")}</span>
            {problem.statement.map((w, i) => {
              const em = w.startsWith("*");
              const word = w.replaceAll("*", "");
              return (
                <span key={i} aria-hidden className={`pw inline-block will-change-[filter,opacity] ${em ? "italic text-ember" : ""}`}>
                  {word}
                  {i < problem.statement.length - 1 ? " " : ""}
                </span>
              );
            })}
          </p>

          <div className="mt-16 grid gap-10 border-t border-line pt-10 md:mt-24 md:grid-cols-2 md:gap-16">
            <p className="p-vague text-[clamp(1.25rem,2vw,1.75rem)] leading-snug text-muted">
              <span className="mb-4 block font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted/70">Abstract</span>
              {problem.vague.lead} <span className="text-fg/70">{problem.vague.end}</span>
            </p>
            <p className="p-vivid relative text-[clamp(1.25rem,2vw,1.75rem)] leading-snug">
              <span className="mb-4 block font-mono text-[10.5px] uppercase tracking-[0.2em] text-ember">Tangible</span>
              {problem.vivid.lead} <span className="font-serif text-[1.18em] italic text-ember">{problem.vivid.end}</span>
              <span className="p-line absolute -bottom-5 left-0 h-px w-full origin-left bg-ember/60" />
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
