"use client";

import { useRef } from "react";
import { hero } from "@/lib/content";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { onIntroDone } from "@/lib/intro";
import { AuraCanvas } from "../hero/AuraCanvas";
import { VisionPrompt } from "../hero/VisionPrompt";
import { SceneCard } from "../hero/SceneCard";
import { scrollToTarget } from "../SmoothScroll";
import { useVision } from "../VisionContext";

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const { vision } = useVision();

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      // Matches the CSS start state in globals.css (no flash before hydration).
      gsap.set(q(".hero-line > span"), { y: 0, yPercent: 115 });
      gsap.set(q(".hero-reveal"), { y: 24, opacity: 0 });
      gsap.set(q(".hero-aura"), { scale: 1.12, opacity: 0 });

      const off = onIntroDone(() => {
        const tl = gsap.timeline();
        tl.to(q(".hero-aura"), { scale: 1, opacity: 1, duration: 2.4, ease: "expo.out" }, 0)
          .to(q(".hero-line > span"), { yPercent: 0, stagger: 0.09, duration: 1.4 }, 0.15)
          .to(q(".hero-reveal"), { y: 0, opacity: 1, stagger: 0.08, duration: 1.2 }, 0.55);
        if (prefersReducedMotion()) tl.progress(1);
      });

      // Scroll-out: the copy drifts up and fades, the orb sinks back.
      gsap.to(q(".hero-copy"), {
        yPercent: -18,
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to(q(".hero-aura-wrap"), {
        scale: 1.18,
        yPercent: 12,
        opacity: 0.25,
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
      data-tone="dark"
      data-chapter="00 · Imagine"
      className="relative min-h-[100svh] overflow-hidden bg-ink text-bone lg:h-[100svh] lg:min-h-[680px]"
    >
      <div className="hero-aura-wrap absolute inset-0">
        <div className="hero-aura absolute inset-0">
          <AuraCanvas />
        </div>
      </div>
      {/* Legibility wash */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(12,11,10,.35)_0%,transparent_30%,transparent_55%,rgba(12,11,10,.85)_100%)]" />

      <div className="hero-copy container-x relative flex min-h-[100svh] flex-col justify-end pb-[clamp(2rem,6vh,4.5rem)] pt-28 lg:h-full lg:min-h-0">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-[58rem] flex-col gap-7">
            <p className="hero-reveal eyebrow text-bone/60">{hero.eyebrow}</p>
            <h1 className="display text-[clamp(3.2rem,8.8vw,9.5rem)]">
              <span className="hero-line line-mask">
                <span>
                  Turn <em className="text-[var(--m1)] transition-colors duration-[1.6s]">imagination</em>
                </span>
              </span>
              <span className="hero-line line-mask">
                <span>into experience.</span>
              </span>
            </h1>
            <p className="hero-reveal max-w-xl text-[clamp(1rem,1.2vw,1.15rem)] leading-relaxed text-bone/65">{hero.body}</p>
            <VisionPrompt />
          </div>

          <div className="hidden lg:block">
            <SceneCard />
          </div>
        </div>
        <div className="mt-6 lg:hidden">
          <SceneCard />
        </div>
      </div>

      <button
        type="button"
        onClick={() => scrollToTarget("#gap")}
        className={`hero-reveal absolute bottom-8 right-[var(--gutter)] hidden items-center gap-3 font-mono text-[10.5px] uppercase tracking-[0.2em] text-bone/50 transition-colors hover:text-bone md:flex ${vision ? "lg:hidden" : ""}`}
      >
        Scroll to begin
        <span className="relative block h-10 w-px overflow-hidden bg-bone/15">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[cue_1.8s_var(--ease-in-out-quart)_infinite] bg-ember" />
        </span>
        <style>{`@keyframes cue{0%{transform:translateY(-100%)}100%{transform:translateY(200%)}}`}</style>
      </button>
    </section>
  );
}
