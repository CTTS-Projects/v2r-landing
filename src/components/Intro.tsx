"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { markIntroDone } from "@/lib/intro";

/**
 * A short (~1.7s) curtain: a counter fills while "Vision" turns into "Reality",
 * then the curtain lifts. Shown once per browser session.
 */
export function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    let seen = false;
    try {
      seen = sessionStorage.getItem("v2r-intro") === "1";
    } catch {}
    const remember = () => {
      try {
        sessionStorage.setItem("v2r-intro", "1");
      } catch {}
    };

    if (seen || prefersReducedMotion() || !root.current) {
      markIntroDone();
      setGone(true);
      return;
    }

    const q = gsap.utils.selector(root);
    const counter = { v: 0 };
    const num = q(".intro-num")[0] as HTMLElement;

    // SSR renders the words at translateY(110%); hand that offset to yPercent so tweens own it.
    gsap.set(q(".intro-word-a, .intro-word-b"), { y: 0, yPercent: 110 });
    const tl = gsap.timeline({ defaults: { ease: "expo.inOut" } });
    tl.to(q(".intro-word-a"), { yPercent: 0, duration: 0.9, ease: "expo.out" }, 0.05)
      .to(counter, {
        v: 100,
        duration: 1.25,
        ease: "power2.inOut",
        onUpdate: () => {
          if (num) num.textContent = String(Math.round(counter.v)).padStart(3, "0");
        },
      }, 0)
      .to(q(".intro-bar"), { scaleX: 1, duration: 1.25, ease: "power2.inOut" }, 0)
      .to(q(".intro-word-a"), { yPercent: -110, duration: 0.7 }, 0.95)
      .to(q(".intro-word-b"), { yPercent: 0, duration: 0.7 }, 0.95)
      .add(() => {
        remember();
        markIntroDone();
      }, 1.45)
      .to(root.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.05 }, 1.45)
      .to(q(".intro-inner"), { yPercent: -30, opacity: 0, duration: 0.9 }, 1.45)
      .add(() => setGone(true));

    // Strict mode runs this effect twice; killing is enough, the re-run restarts it.
    return () => {
      tl.kill();
    };
  }, []);

  if (gone) return null;

  return (
    <div
      ref={root}
      className="intro fixed inset-0 z-[80] flex items-center justify-center bg-ink text-bone"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
      aria-hidden
    >
      <div className="intro-inner flex w-[min(520px,80vw)] flex-col items-center gap-8">
        <div className="display relative h-[1.1em] w-full overflow-hidden text-center text-[clamp(3.2rem,9vw,6.5rem)]">
          <span className="intro-word-a block" style={{ transform: "translateY(110%)" }}>
            Vision
          </span>
          <span className="intro-word-b absolute inset-0 block text-center italic text-ember" style={{ transform: "translateY(110%)" }}>
            Reality
          </span>
        </div>
        <div className="flex w-full items-center gap-4 font-mono text-[11px] tracking-[0.2em] text-bone/60">
          <span>IMAGINE</span>
          <span className="relative h-px flex-1 overflow-hidden bg-bone/15">
            <span className="intro-bar absolute inset-0 origin-left bg-ember" style={{ transform: "scaleX(0)" }} />
          </span>
          <span className="intro-num tabular-nums text-bone">000</span>
        </div>
      </div>
    </div>
  );
}
