"use client";

import { useRef, useState } from "react";
import { difference } from "@/lib/content";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";
import { SectionHeader } from "../SectionHeader";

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

  useGSAP(
    () => {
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
            kind === "info" ? "border-fg/[0.06]" : "flex-row-reverse border-powder/15"
          }`}
        >
          <span className={`font-mono text-[11px] ${kind === "info" ? "text-fg/50" : "text-powder/85"}`}>0{i + 1}</span>
          {kind === "info" ? (
            <span className="max-w-[38%] text-[clamp(0.95rem,1.8vw,1.5rem)] leading-snug text-fg/55 line-through decoration-fg/30 decoration-1">
              {r.info}
            </span>
          ) : (
            <span className="max-w-[42%] text-right text-[clamp(1.1rem,2.4vw,2.2rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-fg">{r.trans}</span>
          )}
        </li>
      ))}
    </ol>
  );

  return (
    <section id="difference" ref={root} data-tone="azure" className="relative py-28 md:py-40">
      <div className="container-x relative">
        <SectionHeader
          eyebrow="Why it’s different"
          wide
          title={
            <>
              Most platforms focus on <span className="text-muted line-through decoration-1">information.</span> We focus on{" "}
              <em className="text-gradient">transformation.</em>
            </>
          }
        />

        <div
          ref={box}
          className="glass relative mt-14 select-none overflow-hidden rounded-[32px] md:mt-20"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          data-cursor="Drag"
          style={{ touchAction: "pan-y" }}
        >
          {/* Information */}
          <div className="bg-mist pb-2 pt-6 md:pt-8">
            <p className="label px-5 pb-5 text-fg/60 md:px-12">Information</p>
            {rows("info")}
          </div>
          {/* Transformation */}
          <div
            className="theme-dark grain-panel absolute inset-0 bg-[radial-gradient(90%_120%_at_100%_0%,rgb(10_65_201/.9),transparent_62%),linear-gradient(135deg,#04278f,#031a66)] pb-2 pt-6 shadow-[inset_1px_0_0_rgb(227_235_253/.35)] md:pt-8"
            style={{ clipPath: `inset(0 0 0 ${pos}%)` }}
          >
            <p className="label px-5 pb-5 text-right text-powder/80 md:px-12">Transformation</p>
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
          <div className="pointer-events-none absolute inset-y-0 z-10 w-px bg-cobalt peer-focus-visible:[&>div]:outline-2 peer-focus-visible:[&>div]:outline-offset-4 peer-focus-visible:[&>div]:outline-cobalt peer-focus-visible:[&>div]:[outline-style:solid]" style={{ left: `${pos}%` }}>
            <div className="glass glass-blur absolute left-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-cornflower shadow-none">
              <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
                <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
