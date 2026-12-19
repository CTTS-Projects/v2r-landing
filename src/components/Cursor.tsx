"use client";

import { useEffect, useRef } from "react";
import { gsap, isFinePointer, prefersReducedMotion } from "@/lib/gsap";

/**
 * Dot follows the pointer exactly; the ring trails it.
 * Any element with data-cursor="Label" shows that label inside the ring.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const circle = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!isFinePointer() || prefersReducedMotion()) return;
    if (!dot.current || !ring.current || !circle.current || !label.current) return;
    const html = document.documentElement;
    html.classList.add("has-cursor");

    const dx = gsap.quickTo(dot.current, "x", { duration: 0.08, ease: "power3" });
    const dy = gsap.quickTo(dot.current, "y", { duration: 0.08, ease: "power3" });
    const rx = gsap.quickTo(ring.current, "x", { duration: 0.5, ease: "power3" });
    const ry = gsap.quickTo(ring.current, "y", { duration: 0.5, ease: "power3" });

    let shown = false;
    let mode = "";
    let text = "";
    let pressed = false;

    const scaleFor = (m: string) => (m === "label" ? 2.4 : m === "hover" ? 1.6 : 1) * (pressed ? 0.82 : 1);

    const apply = () => {
      gsap.to(circle.current, {
        scale: scaleFor(mode),
        backgroundColor: mode === "label" ? "rgba(10,65,201,0.94)" : "rgba(10,65,201,0)",
        borderColor: mode === "label" ? "rgba(10,65,201,0)" : "rgba(10,65,201,0.45)",
        duration: 0.45,
        ease: "expo.out",
        overwrite: "auto",
      });
      gsap.to(dot.current, { scale: mode ? 0 : 1, duration: 0.3, overwrite: "auto" });
      gsap.to(label.current, { opacity: mode === "label" ? 1 : 0, duration: 0.25, overwrite: "auto" });
    };

    const setMode = (next: string, nextText = "") => {
      if (next === mode && nextText === text) return;
      mode = next;
      text = nextText;
      if (label.current) label.current.textContent = nextText;
      apply();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!shown) {
        shown = true;
        gsap.set([dot.current, ring.current], { x: e.clientX, y: e.clientY });
        gsap.to([dot.current, ring.current], { opacity: 1, duration: 0.3 });
      }
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);

      const t = e.target as HTMLElement | null;
      const labelled = t?.closest<HTMLElement>("[data-cursor]");
      if (labelled) setMode("label", labelled.dataset.cursor ?? "");
      else if (t?.closest("a, button, [role='tab'], label, select, [role='slider']")) setMode("hover");
      else setMode("");
    };

    const onLeave = () => {
      shown = false;
      gsap.to([dot.current, ring.current], { opacity: 0, duration: 0.3 });
    };
    const onDown = () => {
      pressed = true;
      apply();
    };
    const onUp = () => {
      pressed = false;
      apply();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      html.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[100] hidden [@media(hover:hover)_and_(pointer:fine)]:block">
      <div ref={ring} className="absolute left-0 top-0 opacity-0">
        <div ref={circle} className="absolute -left-5 -top-5 size-10 rounded-full border border-cobalt/40" />
        <span
          ref={label}
          className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-white opacity-0"
        />
      </div>
      <div ref={dot} className="absolute left-0 top-0 -ml-[3px] -mt-[3px] size-1.5 rounded-full bg-cobalt opacity-0" />
    </div>
  );
}
