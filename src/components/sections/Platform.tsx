"use client";

import { useEffect, useRef, useState } from "react";
import { pillars } from "@/lib/content";
import { gsap, useGSAP, isFinePointer } from "@/lib/gsap";

const HUES: Record<string, [string, string]> = {
  ember: ["#f0a46e", "#7a3a2a"],
  dusk: ["#a597d6", "#3a2f5e"],
  sage: ["#b9c9a0", "#34503c"],
  gold: ["#efcd86", "#6e4a22"],
  tide: ["#8fc9cf", "#1f4b5a"],
};

function Glyph({ i }: { i: number }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round" as const };
  switch (i) {
    case 0: // coaching: conversation waveform
      return (
        <svg viewBox="0 0 120 120" className="size-full">
          <rect x="18" y="26" width="84" height="56" rx="18" {...common} />
          <path d="M40 92l8-10" {...common} />
          {[0, 1, 2, 3, 4, 5, 6].map((k) => (
            <path key={k} d={`M${36 + k * 8} ${54 - [6, 12, 18, 10, 16, 8, 4][k]}v${[6, 12, 18, 10, 16, 8, 4][k] * 2}`} {...common} />
          ))}
        </svg>
      );
    case 1: // visualisation: eye / orb
      return (
        <svg viewBox="0 0 120 120" className="size-full">
          <path d="M12 60c14-22 30-32 48-32s34 10 48 32c-14 22-30 32-48 32S26 82 12 60z" {...common} />
          <circle cx="60" cy="60" r="18" {...common} />
          <circle cx="60" cy="60" r="7" fill="currentColor" />
        </svg>
      );
    case 2: // habits: streak grid
      return (
        <svg viewBox="0 0 120 120" className="size-full">
          {Array.from({ length: 20 }, (_, k) => {
            const x = 22 + (k % 5) * 17;
            const y = 28 + Math.floor(k / 5) * 17;
            return k < 14 ? (
              <rect key={k} x={x} y={y} width="11" height="11" rx="3" fill="currentColor" opacity={0.35 + (k / 14) * 0.65} />
            ) : (
              <rect key={k} x={x} y={y} width="11" height="11" rx="3" {...common} opacity={0.5} />
            );
          })}
        </svg>
      );
    case 3: // leadership: summit + flag
      return (
        <svg viewBox="0 0 120 120" className="size-full">
          <path d="M14 96l30-42 14 18 16-26 32 50z" {...common} />
          <path d="M74 46V18l16 7-16 7" {...common} />
        </svg>
      );
    default: // enterprise: network
      return (
        <svg viewBox="0 0 120 120" className="size-full">
          {[
            [60, 30],
            [28, 56],
            [92, 56],
            [42, 90],
            [78, 90],
          ].map(([x, y], k, arr) => (
            <g key={k}>
              {arr.slice(k + 1).map(([x2, y2], j) => (
                <path key={j} d={`M${x} ${y}L${x2} ${y2}`} {...common} opacity={0.4} />
              ))}
              <circle cx={x} cy={y} r="7" fill="currentColor" />
            </g>
          ))}
        </svg>
      );
  }
}

export function Platform() {
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.from(q(".pl-head > *"), { y: 50, opacity: 0, stagger: 0.1, scrollTrigger: { trigger: root.current, start: "top 70%" } });
      gsap.from(q(".pl-row"), {
        yPercent: 60,
        opacity: 0,
        stagger: 0.08,
        duration: 1.2,
        scrollTrigger: { trigger: list.current, start: "top 80%" },
      });
      gsap.from(q(".pl-rule"), {
        scaleX: 0,
        transformOrigin: "left",
        stagger: 0.08,
        duration: 1.4,
        ease: "expo.inOut",
        scrollTrigger: { trigger: list.current, start: "top 80%" },
      });
    },
    { scope: root },
  );

  // Floating preview follows the cursor while over the list.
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
    <section id="platform" ref={root} data-tone="light" data-chapter="04 · The platform" className="relative py-32 md:py-44">
      <div className="container-x">
        <div className="pl-head grid gap-10 md:grid-cols-12 md:items-end">
          <p className="eyebrow md:col-span-12">The platform</p>
          <h2 className="h2 md:col-span-8">
            Five disciplines. One ecosystem for <em className="serif-em text-ember">becoming.</em>
          </h2>
          <p className="lede md:col-span-4">
            Personalised AI coaching, immersive visualisation and habit science, built to work together, for one person or for a whole
            organisation.
          </p>
        </div>

        <div
          ref={list}
          className="relative mt-20 md:mt-28"
          onPointerEnter={() => setHovering(true)}
          onPointerLeave={() => setHovering(false)}
        >
          <ul>
          {pillars.map((p, i) => (
            <li key={p.title} className="relative">
              <span className="pl-rule absolute inset-x-0 top-0 h-px bg-line" />
              <div
                className="pl-row group grid cursor-default grid-cols-[2.5rem_1fr] items-baseline gap-x-4 gap-y-3 py-8 md:grid-cols-[4rem_minmax(0,1fr)_minmax(0,22rem)_2rem] md:gap-x-8 md:py-10"
                onPointerEnter={() => setActive(i)}
              >
                <span className={`font-mono text-xs transition-colors duration-500 ${active === i && hovering ? "text-ember" : "text-muted"}`}>
                  0{i + 1}
                </span>
                <h3
                  className={`display text-[clamp(2.1rem,5.2vw,5rem)] transition-transform duration-700 ease-[var(--ease-out-expo)] ${
                    active === i && hovering ? "md:translate-x-6 md:italic" : ""
                  }`}
                >
                  {p.title}
                </h3>
                <p className="col-start-2 max-w-md text-[15px] leading-relaxed text-muted md:col-start-auto">
                  <span className="mb-2 block font-mono text-[10.5px] uppercase tracking-[0.18em] text-fg/70">{p.tag}</span>
                  {p.body}
                </p>
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  className={`hidden size-6 self-center transition-all duration-500 md:block ${
                    active === i && hovering ? "translate-x-0 text-ember opacity-100" : "-translate-x-3 opacity-30"
                  }`}
                >
                  <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </div>
            </li>
          ))}
          <li aria-hidden className="relative">
            <span className="pl-rule absolute inset-x-0 top-0 h-px bg-line" />
          </li>
          </ul>

          {/* Floating preview (desktop) */}
          <div
            ref={preview}
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 z-10 hidden md:block"
            style={{ width: 0, height: 0 }}
          >
            <div
              className={`grain absolute -left-[150px] -top-[190px] h-[380px] w-[300px] overflow-hidden rounded-[26px] shadow-[0_40px_100px_-30px_rgba(20,15,10,.55)] transition-[scale,opacity] duration-500 ease-[var(--ease-out-expo)] ${
                hovering ? "scale-100 opacity-100" : "scale-75 opacity-0"
              }`}
            >
              <div className="absolute inset-0 transition-transform duration-700 ease-[var(--ease-out-expo)]" style={{ transform: `translateY(-${active * 100}%)` }}>
                {pillars.map((p, i) => {
                  const [a, b] = HUES[p.hue];
                  return (
                    <div
                      key={p.title}
                      className="relative flex h-full w-full flex-col justify-between p-6 text-ink"
                      style={{ background: `radial-gradient(120% 90% at 30% 20%, ${a}, ${b} 75%)` }}
                    >
                      <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink/70">0{i + 1} · {p.tag}</span>
                      <div className="mx-auto size-36 text-ink/85">
                        <Glyph i={i} />
                      </div>
                      <span className="font-serif text-2xl leading-tight text-ink">{p.title}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
