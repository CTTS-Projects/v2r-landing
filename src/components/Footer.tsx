"use client";

import { useRef } from "react";
import { BLUES, WORDMARK } from "@/lib/brand";
import { legalNav, nav, site } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { LogoMark, Wordmark } from "./Logo";
import { PageLink } from "./PageLink";

/** The V2R at the foot of the page is cut into lines that run down the palette. */
const RAMP = [BLUES.ice, BLUES.powder, BLUES.sky, BLUES.azure, BLUES.cornflower];
const LINES = 20;

export function Footer() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.fromTo(
        q(".ft-cut"),
        { scaleY: 0.12, transformOrigin: "50% 50%" },
        { scaleY: 1, stagger: { each: 0.03, from: "end" }, ease: "power1.out", scrollTrigger: { trigger: q(".ft-mark")[0], start: "top 98%", end: "bottom bottom", scrub: 0.4 } },
      );
    },
    { scope: root },
  );

  return (
    <footer ref={root} data-tone="azure" className="theme-dark grain-panel relative overflow-hidden bg-navy pt-20">
      <div className="container-x relative z-[2] flex flex-col gap-12 md:flex-row md:items-start md:justify-between">
        <div>
          <PageLink href="/" className="logo inline-flex items-center gap-4" aria-label={`${site.name}, home`}>
            <LogoMark className="size-16" />
            <Wordmark className="h-11 w-auto" descriptor />
          </PageLink>
          <p className="mt-7 text-2xl font-semibold leading-tight tracking-[-0.03em]">
            Reprogram your mind.
            <br />
            <span className="text-sky">Transform your reality.</span>
          </p>
        </div>
        <nav aria-label="Footer" className="md:text-right">
          <ul className="space-y-3 text-[17px]">
            {nav.map((n) => (
              <li key={n.href}>
                <PageLink href={n.href} className="text-powder transition-colors hover:text-white">
                  {n.label}
                </PageLink>
              </li>
            ))}
            <li>
              <a href={`mailto:${site.contactEmail}`} className="text-powder transition-colors hover:text-white">
                {site.contactEmail}
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div className="container-x relative z-[2] mt-16 flex flex-col justify-between gap-2 border-t border-line pt-6 text-[13px] text-muted md:flex-row">
        <span>
          © {new Date().getFullYear()} {site.name}
        </span>
        <span>Powered by {site.poweredBy}</span>
        <nav aria-label="Legal">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {legalNav.map((n) => (
              <li key={n.href}>
                <PageLink href={n.href} className="transition-colors hover:text-white">
                  {n.label}
                </PageLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <svg aria-hidden viewBox={`0 0 ${WORDMARK.width} ${WORDMARK.height}`} className="ft-mark container-x relative z-[2] block h-auto select-none pb-[3vw] pt-12">
        <clipPath id="ft-word">
          <path d={WORDMARK.V} />
          <path d={WORDMARK.two} />
          <path d={WORDMARK.R} />
        </clipPath>
        <g clipPath="url(#ft-word)">
          {Array.from({ length: LINES }, (_, k) => {
            const gap = WORDMARK.height / LINES;
            const h = gap * (0.14 + 0.78 * (k / (LINES - 1)) ** 1.2);
            return <rect key={k} className="ft-cut" fill={RAMP[Math.floor((k / LINES) * RAMP.length)]} x="0" width={WORDMARK.width} y={(gap * (k + 0.5) - h / 2).toFixed(3)} height={h.toFixed(3)} />;
          })}
        </g>
      </svg>
    </footer>
  );
}
