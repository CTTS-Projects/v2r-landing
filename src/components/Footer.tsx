"use client";

import { useRef } from "react";
import { nav, site } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { scrollToTarget } from "./SmoothScroll";
import { LogoMark } from "./Logo";

export function Footer() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.fromTo(
        q(".ft-mark > span"),
        { yPercent: 100 },
        { yPercent: 0, stagger: 0.05, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: true } },
      );
    },
    { scope: root },
  );

  const go = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    scrollToTarget(href);
  };

  return (
    <footer ref={root} data-tone="dark" className="relative overflow-hidden border-t border-line pt-20">
      <div className="container-x grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <LogoMark className="size-9" />
          <p className="mt-6 font-serif text-3xl leading-tight">
            Reprogram your mind.
            <br />
            <em className="text-ember">Transform your reality.</em>
          </p>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted">
            Building transformational systems for individuals, organisations and future-focused communities across the world.
          </p>
        </div>

        <nav aria-label="Footer" className="md:col-span-3 md:col-start-7">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted">Explore</p>
          <ul className="mt-5 space-y-2.5">
            {nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} onClick={(e) => go(e, n.href)} className="group inline-flex text-fg/85 hover:text-fg">
                  <span className="roll">
                    <span>{n.label}</span>
                    <span aria-hidden>{n.label}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted">Contact</p>
          <a href={`mailto:${site.contactEmail}`} className="group mt-5 inline-flex text-fg/85 hover:text-fg">
            <span className="roll">
              <span>{site.contactEmail}</span>
              <span aria-hidden>{site.contactEmail}</span>
            </span>
          </a>
          <button
            type="button"
            onClick={() => scrollToTarget("#top")}
            className="mt-10 inline-flex items-center gap-3 rounded-full border border-line px-4 py-2 text-sm text-muted transition-colors hover:border-fg hover:text-fg"
          >
            Back to top
            <svg viewBox="0 0 16 16" className="size-3" aria-hidden>
              <path d="M8 14V3M4 7l4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </div>
      </div>

      <div className="container-x mt-20 flex flex-col justify-between gap-3 border-t border-line py-6 font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted md:flex-row">
        <span>© {new Date().getFullYear()} {site.name}</span>
        <span>Powered by {site.poweredBy}</span>
      </div>

      <p aria-hidden className="ft-mark display flex select-none justify-center overflow-hidden whitespace-nowrap pb-[2vw] text-[clamp(4rem,13.4vw,15rem)] leading-[0.85] text-fg/[0.07]">
        {"Vision to Reality".split("").map((c, i) => (
          <span key={i} className="inline-block">
            {c === " " ? " " : c}
          </span>
        ))}
      </p>
    </footer>
  );
}
