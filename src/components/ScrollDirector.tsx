"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * Watches every [data-tone] / [data-chapter] section:
 *  - sets body[data-tone] so the page background crossfades between ink and bone
 *  - updates the chapter label + page progress in the bottom-left corner
 */
export function ScrollDirector() {
  const [chapter, setChapter] = useState({ n: "00", label: "Imagine" });
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const triggers: ScrollTrigger[] = [];

    const build = () => {
      triggers.forEach((t) => t.kill());
      triggers.length = 0;
      document.querySelectorAll<HTMLElement>("[data-tone], [data-chapter]").forEach((el) => {
        triggers.push(
          ScrollTrigger.create({
            trigger: el,
            start: "top 50%",
            end: "bottom 50%",
            onToggle: (self) => {
              if (!self.isActive) return;
              if (el.dataset.tone) document.body.dataset.tone = el.dataset.tone;
              const c = el.dataset.chapter;
              if (c) {
                const [n, ...rest] = c.split("·").map((s) => s.trim());
                setChapter({ n, label: rest.join(" ") });
              }
            },
          }),
        );
      });
    };

    // Wait a frame so every section has created its own pins first.
    const raf = requestAnimationFrame(() => {
      build();
      ScrollTrigger.refresh();
    });

    const progress = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        if (bar.current) gsap.set(bar.current, { scaleX: self.progress });
      },
    });

    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("load", onLoad);
      triggers.forEach((t) => t.kill());
      progress.kill();
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed bottom-6 left-[var(--gutter)] z-40 hidden items-center gap-3 font-mono text-[10.5px] uppercase tracking-[0.18em] text-fg mix-blend-normal md:flex"
    >
      <span className="tabular-nums text-ember">{chapter.n}</span>
      <span className="relative block h-px w-16 overflow-hidden bg-line">
        <span ref={bar} className="absolute inset-0 origin-left scale-x-0 bg-fg" />
      </span>
      <span key={chapter.label} className="animate-[chapterIn_.7s_var(--ease-out-expo)] text-muted">
        {chapter.label}
      </span>
      <style>{`@keyframes chapterIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
