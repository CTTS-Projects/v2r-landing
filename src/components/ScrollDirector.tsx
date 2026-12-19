"use client";

import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * Page-wide scroll behaviour:
 *  - each [data-tone] section sets body[data-tone], which shifts the page's light field
 *  - decorative shapes with [data-depth] drift on scroll; deeper shapes move further
 */
export function ScrollDirector() {
  useEffect(() => {
    const ctx = gsap.context(() => {});

    // Wait a frame so every section has created its own pins first.
    const raf = requestAnimationFrame(() => {
      ctx.add(() => {
        document.querySelectorAll<HTMLElement>("[data-depth]").forEach((el) => {
          const depth = Number(el.dataset.depth) || 0;
          const trigger = el.closest("section") ?? el.parentElement;
          gsap.fromTo(el, { y: depth * 110 }, { y: depth * -110, ease: "none", scrollTrigger: { trigger, start: "top bottom", end: "bottom top", scrub: true } });
        });
        document.querySelectorAll<HTMLElement>("[data-tone]").forEach((el) => {
          ScrollTrigger.create({
            trigger: el,
            start: "top 50%",
            end: "bottom 50%",
            onToggle: (self) => {
              if (self.isActive) document.body.dataset.tone = el.dataset.tone;
            },
          });
        });
      });
      ScrollTrigger.refresh();
    });

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, []);

  return null;
}
