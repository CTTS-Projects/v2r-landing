"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { onIntroDone } from "@/lib/intro";

/**
 * Rolls through words one letter at a time. Decorative: the parent supplies the full
 * sentence to screen readers.
 */
export function WordCycle({ words, hold = 2.6, className = "" }: { words: string[]; hold?: number; className?: string }) {
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const items = [...el.children] as HTMLElement[];
    const chars = items.map((w) => [...w.children] as HTMLElement[]);
    let tl: gsap.core.Timeline | null = null;
    let io: IntersectionObserver | null = null;

    // The server renders the offsets as CSS; hand them to GSAP as percentages.
    chars.forEach((c, i) => gsap.set(c, { y: 0, yPercent: i ? 112 : 0 }));

    const off = onIntroDone(() => {
      tl = gsap.timeline({ repeat: -1, delay: 1.2 });
      items.forEach((_, i) => {
        const next = (i + 1) % items.length;
        tl!
          .to(chars[i], { yPercent: -112, duration: 0.7, ease: "power4.in", stagger: 0.024 }, `+=${hold}`)
          .fromTo(chars[next], { yPercent: 112 }, { yPercent: 0, duration: 0.95, ease: "expo.out", stagger: 0.028, immediateRender: false }, "<0.42");
      });
      // No work while the hero is off screen.
      io = new IntersectionObserver(([e]) => tl?.paused(!e.isIntersecting));
      io.observe(el);
    });

    return () => {
      off();
      io?.disconnect();
      tl?.kill();
    };
  }, [words, hold]);

  return (
    <span ref={root} className={`relative inline-grid overflow-hidden pb-[0.14em] -mb-[0.14em] align-bottom ${className}`}>
      {words.map((w, i) => (
        <span key={w} className="whitespace-nowrap [grid-area:1/1]">
          {[...w].map((c, k) => (
            <span key={k} className="inline-block will-change-transform" style={i ? { transform: "translateY(112%)" } : undefined}>
              {c === " " ? "\u00a0" : c}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}
