"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useVision } from "../VisionContext";
import { scrollToTarget } from "../SmoothScroll";

/** After a prompt is submitted: a short "rendering" beat, then the generated scene summary. */
export function SceneCard() {
  const { vision, mood, pulse } = useVision();
  const card = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"idle" | "rendering" | "ready">("idle");

  useEffect(() => {
    if (!pulse) return;
    setPhase("rendering");
    const t = setTimeout(() => setPhase("ready"), 1500);
    return () => clearTimeout(t);
  }, [pulse]);

  const entered = useRef(false);
  useEffect(() => {
    if (phase === "idle" || !card.current) return;
    if (!entered.current) {
      entered.current = true;
      gsap.fromTo(card.current, { y: 30, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 1.2 });
    }
    const items = card.current.querySelectorAll(".sc-item");
    gsap.fromTo(items, { y: 14, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.9 });
    // On small screens the card grows the hero, so downstream triggers need new positions.
    if (card.current.offsetParent === null) return; // the hidden (other breakpoint) copy
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(raf);
  }, [phase, pulse]);

  if (phase === "idle") return null;

  return (
    <div
      ref={card}
      role="status"
      aria-live="polite"
      className="grain w-full max-w-[360px] overflow-hidden rounded-[22px] border border-bone/12 bg-ink/55 p-5 text-bone shadow-[0_30px_80px_-30px_rgba(0,0,0,.8)] backdrop-blur-2xl"
    >
      <div className="sc-item flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-bone/50">
        <span>{phase === "rendering" ? "Rendering world" : "Scene ready"}</span>
        <span className="tabular-nums">{phase === "rendering" ? "…" : "VR · 360°"}</span>
      </div>

      {phase === "rendering" ? (
        <div className="sc-item mt-6">
          <p className="line-clamp-2 font-serif text-xl italic text-bone/80">“{vision}”</p>
          <div className="mt-5 h-px w-full overflow-hidden bg-bone/10">
            <div className="h-full origin-left animate-[render_1.5s_var(--ease-in-out-quart)_forwards] bg-[var(--m1)]" />
          </div>
          <style>{`@keyframes render{from{transform:scaleX(0)}to{transform:scaleX(1)}}`}</style>
        </div>
      ) : (
        <>
          <h3 className="sc-item mt-4 font-serif text-[2rem] leading-none">{mood.name}</h3>
          <p className="sc-item mt-2 line-clamp-2 text-sm text-bone/55">From “{vision}”</p>
          <dl className="mt-5 grid gap-2.5 text-[13px]">
            {[
              ["Environment", mood.environment],
              ["Soundscape", mood.soundscape],
              ["Light", mood.light],
              ["Session", "7-min guided visualisation"],
            ].map(([k, v]) => (
              <div key={k} className="sc-item flex justify-between gap-4 border-t border-bone/8 pt-2.5">
                <dt className="text-bone/45">{k}</dt>
                <dd className="text-right text-bone/90">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="sc-item mt-5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => scrollToTarget("#portal")}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-ink transition-transform hover:scale-[1.03]"
              style={{ background: "var(--m1)" }}
            >
              Step inside
              <svg aria-hidden viewBox="0 0 16 16" className="size-3">
                <path d="M8 2v11M4 9l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </button>
            <span className="text-[10.5px] leading-tight text-bone/35">Preview. Full VR with early access.</span>
          </div>
        </>
      )}
    </div>
  );
}
