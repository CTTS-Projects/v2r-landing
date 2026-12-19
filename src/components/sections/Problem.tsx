"use client";

import { useRef } from "react";
import { problem } from "@/lib/content";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { ContourSphere, OrbitRing } from "../Engraved";

/**
 * Pinned. The statement starts out of focus, abstract, and sharpens word by word
 * as you scroll.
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
          end: "+=120%",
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
        .to({}, { duration: 0.6 });
    },
    { scope: root },
  );

  return (
    <section id="gap" ref={root} data-tone="azure" className="relative">
      <div className="pin relative flex min-h-[100svh] items-center overflow-hidden py-24">
        <ContourSphere size="clamp(72px,16vw,260px)" depth={0.6} className="-right-[3vw] top-[3%] md:top-[14%]" />
        <OrbitRing size="clamp(220px,30vw,480px)" tilt={72} turn={18} depth={0.3} className="-left-[12vw] bottom-[4%] opacity-50" />
        <div className="container-x relative">
          <p className="eyebrow mb-10">{problem.kicker}</p>
          <p className="display max-w-[20ch] text-[clamp(2.3rem,6vw,6.4rem)] leading-[1.02]">
            <span className="sr-only">{problem.statement.join(" ").replaceAll("*", "")}</span>
            {problem.statement.map((w, i) => {
              const em = w.startsWith("*");
              const word = w.replaceAll("*", "");
              return (
                <span key={i} aria-hidden className={`pw inline-block will-change-[filter,opacity] ${em ? "text-gradient" : ""}`}>
                  {word}
                  {i < problem.statement.length - 1 ? " " : ""}
                </span>
              );
            })}
          </p>

        </div>
      </div>
    </section>
  );
}
