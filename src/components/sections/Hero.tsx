"use client";

import { useRef } from "react";
import { hero } from "@/lib/content";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { onIntroDone } from "@/lib/intro";
import { VisionPrompt } from "../hero/VisionPrompt";
import { SceneCard } from "../hero/SceneCard";
import { HeroScene } from "../hero/HeroScene";
import { WordCycle } from "../hero/WordCycle";
import { Callout, type CalloutHandle } from "../hero/Callout";
import { scrollToTarget } from "../SmoothScroll";
import { useVision } from "../VisionContext";

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const callout = useRef<CalloutHandle>(null);
  const { vision } = useVision();

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      // Matches the CSS start state in globals.css (no flash before hydration).
      gsap.set(q(".hero-line > span"), { y: 0, yPercent: 115 });
      gsap.set(q(".hero-reveal"), { y: 24, opacity: 0 });

      const off = onIntroDone(() => {
        const tl = gsap.timeline();
        tl.to(q(".hero-line > span"), { yPercent: 0, stagger: 0.09, duration: 1.4 }, 0.15)
          .to(q(".hero-reveal"), { y: 0, opacity: 1, stagger: 0.08, duration: 1.2 }, 0.55);
        if (prefersReducedMotion()) tl.progress(1);
      });

      // Scroll-out: the copy drifts up and fades.
      gsap.to(q(".hero-copy"), {
        yPercent: -18,
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });

      // The figure holds its place a little longer than the copy, then follows it out.
      gsap.to(q(".hero-figure"), {
        yPercent: 14,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });

      return off;
    },
    { scope: root },
  );

  return (
    <section
      id="top"
      ref={root}
      data-tone="azure"
      className="relative min-h-[100svh] overflow-hidden text-fg lg:h-[100svh] lg:min-h-[680px]"
    >
      {/* The figure: full-bleed behind the copy on wide screens, above it on phones and tablets */}
      <div className="hero-figure absolute inset-x-0 top-0 h-[46svh] [mask-image:linear-gradient(#000_78%,transparent)] md:h-[52svh] lg:h-full lg:[mask-image:none]">
        <HeroScene className="absolute inset-0 h-full w-full" onPin={(x, y) => callout.current?.pin(x, y)} />
        {!vision && <Callout ref={callout} />}
      </div>

      <div className="hero-copy container-x relative flex min-h-[100svh] flex-col justify-start pb-20 pt-[42svh] md:pt-[50svh] lg:h-full lg:min-h-0 lg:justify-center lg:pb-16 lg:pt-28">
        <div className="flex max-w-[46rem] flex-col gap-6 lg:gap-8">
          <h1 className="display text-[clamp(2.7rem,6.3vw,7.2rem)]">
            <span className="sr-only">Turn imagination into experience.</span>
            <span aria-hidden className="hero-line line-mask">
              <span>
                Turn <WordCycle words={hero.words} className="text-vision" />
              </span>
            </span>
            <span aria-hidden className="hero-line line-mask">
              <span>into experience.</span>
            </span>
          </h1>
          <p className="hero-reveal max-w-[33rem] text-[clamp(1rem,1.2vw,1.15rem)] leading-relaxed text-fg/85">{hero.body}</p>
          <VisionPrompt />
        </div>
        <div className="mt-6 lg:absolute lg:bottom-10 lg:right-[var(--gutter)] lg:mt-0 lg:w-[340px]">
          <SceneCard />
        </div>
      </div>

      <button
        type="button"
        onClick={() => scrollToTarget("#future")}
        className={`hero-reveal label group absolute bottom-7 left-1/2 hidden -translate-x-1/2 items-center gap-3 transition-colors hover:text-fg lg:flex ${vision ? "lg:hidden" : ""}`}
      >
        Scroll to begin
        <svg viewBox="0 0 16 28" className="h-7 w-4 text-cornflower" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <path d="M8 2v23" opacity="0.25" />
          <path d="M8 2v23" pathLength={1} strokeDasharray="0.4 1" className="animate-[cue_2s_var(--ease-in-out-quart)_infinite]" />
          <path d="M3 20.5l5 5 5-5" />
        </svg>
        <style>{`@keyframes cue{from{stroke-dashoffset:.4}to{stroke-dashoffset:-1}}`}</style>
      </button>
    </section>
  );
}
