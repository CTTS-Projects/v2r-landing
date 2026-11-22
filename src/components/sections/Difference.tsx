"use client";

import { useEffect, useRef, useState } from "react";
import { difference } from "@/lib/content";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";

/**
 * Drag to compare. Left of the handle: information. Right: transformation.
 * Sweeps itself once on entry so the interaction is obvious.
 */
export function Difference() {
  const root = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(94);
  const dragging = useRef(false);
  const touched = useRef(false);
  const word = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.from(q(".df-head > *"), { y: 50, opacity: 0, stagger: 0.1, scrollTrigger: { trigger: root.current, start: "top 70%" } });

      const o = { v: 94 };
      ScrollTrigger.create({
        trigger: box.current,
        start: "top 70%",
        once: true,
        onEnter: () => {
          gsap.to(o, {
            v: 50,
            duration: 2.2,
            ease: "expo.inOut",
            onUpdate: () => {
              if (!touched.current) setPos(o.v);
            },
          });
        },
      });
    },
    { scope: root },
  );

  // Outcome word rotator
  useEffect(() => {
    const el = word.current;
    if (!el) return;
    let i = 0;
    const id = setInterval(() => {
      i = (i + 1) % difference.outcomes.length;
      gsap
        .timeline()
        .to(el, { yPercent: -100, opacity: 0, duration: 0.45, ease: "power3.in" })
        .add(() => {
          el.textContent = difference.outcomes[i];
        })
        .fromTo(el, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: "expo.out" });
    }, 2400);
    return () => clearInterval(id);
  }, []);

  const setFromClient = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.max(3, Math.min(97, ((clientX - r.left) / r.width) * 100)));
  };

  const onDown = (e: React.PointerEvent) => {
    dragging.current = true;
    touched.current = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setFromClient(e.clientX);
  };
  const onMove = (e: React.PointerEvent) => {
    if (dragging.current) setFromClient(e.clientX);
  };
  const onUp = () => {
    dragging.current = false;
  };

  // Information sits left, transformation sits right; dragging left turns one into the other.
  const rows = (kind: "info" | "trans") => (
    <ol className="grid">
      {difference.rows.map((r, i) => (
        <li
          key={i}
          className={`flex min-h-[8.5rem] items-center gap-4 border-t px-5 py-5 md:min-h-[7.5rem] md:px-12 ${
            kind === "info" ? "border-bone/8" : "flex-row-reverse border-ink/12"
          }`}
        >
          <span className={`font-mono text-[11px] ${kind === "info" ? "text-bone/30" : "text-ink/50"}`}>0{i + 1}</span>
          {kind === "info" ? (
            <span className="max-w-[38%] text-[clamp(0.95rem,1.9vw,1.6rem)] leading-snug text-bone/40 line-through decoration-bone/15 decoration-1">
              {r.info}
            </span>
          ) : (
            <span className="max-w-[42%] text-right font-serif text-[clamp(1.15rem,2.7vw,2.5rem)] leading-[1.1] text-ink">{r.trans}</span>
          )}
        </li>
      ))}
    </ol>
  );

  return (
    <section id="difference" ref={root} data-tone="dark" data-chapter="06 · Why us" className="relative py-32 md:py-44">
      <div className="container-x">
        <div className="df-head grid gap-8 md:grid-cols-12 md:items-end">
          <p className="eyebrow md:col-span-12">Why it’s different</p>
          <h2 className="h2 md:col-span-10">
            Most platforms focus on <span className="text-muted line-through decoration-1">information.</span> We focus on{" "}
            <em className="serif-em text-ember">transformation.</em>
          </h2>
        </div>

        <div
          ref={box}
          className="relative mt-16 select-none overflow-hidden rounded-[28px] border border-line md:mt-24"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          data-cursor="Drag"
          style={{ touchAction: "pan-y" }}
        >
          {/* Information */}
          <div className="bg-ink-2 pb-2 pt-6 md:pt-8">
            <p className="px-5 pb-5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-bone/35 md:px-12">Information</p>
            {rows("info")}
          </div>
          {/* Transformation */}
          <div
            className="grain absolute inset-0 bg-[radial-gradient(120%_140%_at_100%_0%,#f3b88b,#e58f5b_40%,#9a5a8a_95%)] pb-2 pt-6 md:pt-8"
            style={{ clipPath: `inset(0 0 0 ${pos}%)` }}
          >
            <p className="px-5 pb-5 text-right font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink/60 md:px-12">Transformation</p>
            {rows("trans")}
          </div>

          <input
            type="range"
            min={3}
            max={97}
            step={1}
            value={Math.round(pos)}
            onChange={(e) => {
              touched.current = true;
              setPos(Number(e.target.value));
            }}
            aria-label="Compare information with transformation"
            className="peer absolute inset-0 z-0 h-full w-full opacity-0"
            style={{ pointerEvents: "none" }}
          />
          {/* Handle */}
          <div className="pointer-events-none absolute inset-y-0 z-10 w-px bg-bone/80 peer-focus-visible:[&>div]:outline-2 peer-focus-visible:[&>div]:outline-offset-4 peer-focus-visible:[&>div]:outline-ember peer-focus-visible:[&>div]:[outline-style:solid]" style={{ left: `${pos}%` }}>
            <div className="absolute left-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-bone/40 bg-ink/70 text-bone shadow-xl backdrop-blur-md">
              <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
                <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </div>
          </div>

        </div>

        <p className="mt-16 text-center text-[clamp(1.5rem,3.2vw,2.75rem)] md:mt-24">
          <span className="text-muted">Built to help you </span>
          <span className="relative inline-flex overflow-hidden align-bottom">
            <span ref={word} className="inline-block font-serif italic text-ember">
              {difference.outcomes[0]}
            </span>
          </span>
          <span className="text-muted">.</span>
        </p>
      </div>
    </section>
  );
}
