"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/gsap";
import { getLenis } from "./SmoothScroll";

/** Infinite marquee whose speed (and skew) responds to scroll velocity. */
export function Marquee({
  items,
  direction = 1,
  speed = 40,
  className = "",
}: {
  items: string[];
  direction?: 1 | -1;
  speed?: number;
  className?: string;
}) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    if (!el || prefersReducedMotion()) return;
    let x = 0;
    let raf = 0;
    let last = performance.now();
    let skew = 0;
    let visible = false;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const v = getLenis()?.velocity ?? 0;
      const boost = Math.min(Math.abs(v) * 14, 600);
      const half = el.scrollWidth / 2;
      x -= direction * (speed + boost) * dt * (v < 0 ? -1 : 1);
      if (half > 0) {
        if (x <= -half) x += half;
        if (x > 0) x -= half;
      }
      skew += (Math.max(-8, Math.min(8, v * 0.35)) - skew) * 0.1;
      el.style.transform = `translate3d(${x}px,0,0) skewX(${-skew}deg)`;
      if (visible) raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      } else cancelAnimationFrame(raf);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [direction, speed]);

  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((t) => (
        <span key={t} className="flex items-center">
          <span className="px-6 md:px-10">{t}</span>
          <svg viewBox="0 0 20 20" className="size-4 shrink-0 text-ember md:size-5" aria-hidden>
            <path d="M10 0c.6 5.4 4.6 9.4 10 10-5.4.6-9.4 4.6-10 10-.6-5.4-4.6-9.4-10-10 5.4-.6 9.4-4.6 10-10z" fill="currentColor" />
          </svg>
        </span>
      ))}
    </div>
  );

  return (
    <div className={`overflow-hidden ${className}`}>
      <div ref={track} className="marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
