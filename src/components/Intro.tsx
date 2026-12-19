"use client";

import { useEffect, useRef, useState } from "react";
import { DESCRIPTOR, MARK, WORDMARK } from "@/lib/brand";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { markIntroDone } from "@/lib/intro";

/**
 * The logo assembling itself (~2s): the head is drawn, the visor drops into place, V2R slides out
 * from behind it, then the curtain lifts on the hero. Shown once per browser session.
 */
export function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    let seen = false;
    try {
      seen = sessionStorage.getItem("v2r-intro") === "1";
    } catch {}
    const remember = () => {
      try {
        sessionStorage.setItem("v2r-intro", "1");
      } catch {}
    };

    if (seen || prefersReducedMotion() || !root.current) {
      markIntroDone();
      setGone(true);
      return;
    }

    const q = gsap.utils.selector(root);
    gsap.set(q(".in-svg"), { opacity: 1 });
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.fromTo(q(".in-dome"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.85, ease: "power3.inOut" }, 0)
      .fromTo(q(".in-jaw"), { strokeDashoffset: -1 }, { strokeDashoffset: 0, duration: 0.85, ease: "power3.inOut" }, 0)
      .fromTo(q(".in-visor"), { y: -44, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, 0.5)
      .fromTo(q(".in-strap"), { scaleY: 0, transformOrigin: "50% 50%" }, { scaleY: 1, duration: 0.6 }, 0.72)
      .fromTo(q(".in-glint"), { x: 0 }, { x: 160, duration: 0.95, ease: "power2.inOut" }, 0.72)
      // The mark starts centred, then makes room for the letters.
      .fromTo(q(".in-mark"), { x: 141.5 }, { x: 0, duration: 0.95, ease: "expo.inOut" }, 0.62)
      .fromTo(q(".in-letter"), { x: -150, opacity: 0 }, { x: 0, opacity: 1, duration: 0.9, stagger: 0.06 }, 0.98)
      .fromTo(q(".in-desc"), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, 1.28)
      .add(() => {
        remember();
        markIntroDone();
      }, 1.95)
      .to(q(".in-svg"), { y: -70, opacity: 0, duration: 0.6, ease: "power3.in" }, 1.75)
      .to(root.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.95, ease: "expo.inOut" }, 1.85)
      .add(() => setGone(true));

    // Strict mode runs this effect twice; killing is enough, the re-run restarts it.
    return () => {
      tl.kill();
    };
  }, []);

  if (gone) return null;

  return (
    <div ref={root} className="intro fixed inset-0 z-[80] flex items-center justify-center bg-bg text-sapphire" style={{ clipPath: "inset(0% 0% 0% 0%)" }} aria-hidden>
      <svg viewBox="-4 -50 411 174" className="in-svg w-[min(440px,74vw)] overflow-visible" style={{ opacity: 0 }} fill="currentColor">
        <defs>
          <clipPath id="in-lens">
            <path d={MARK.visor} />
          </clipPath>
          {/* Letters are revealed from behind the mark's right edge */}
          <clipPath id="in-slot">
            <rect x="128" y="0" width="290" height="124" />
          </clipPath>
          {/* Strokes drawn along the head's centre line, cut to the logo's exact shape */}
          <clipPath id="in-dome">
            <path d={MARK.dome} />
          </clipPath>
          <clipPath id="in-jaw">
            <path d={MARK.jaw} />
          </clipPath>
        </defs>
        <g className="in-mark">
          <g fill="none" stroke="currentColor" strokeWidth="9">
            <path className="in-dome" clipPath="url(#in-dome)" d="M14 40A50 50 0 0 1 106 40" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
            <path className="in-jaw" clipPath="url(#in-jaw)" d="M10 70A51 51 0 0 0 110 70" pathLength={1} strokeDasharray="1" strokeDashoffset="-1" />
          </g>
          <path className="in-strap" d={MARK.strapLeft} />
          <path className="in-strap" d={MARK.strapRight} />
          <g className="in-visor" style={{ opacity: 0 }}>
            <path d={MARK.visor} />
            <g clipPath="url(#in-lens)">
              <path className="in-glint" d="M-40 92L-6 24H14L-20 92Z" fill="#fff" />
            </g>
          </g>
        </g>
        <g clipPath="url(#in-slot)">
          {[WORDMARK.V, WORDMARK.two, WORDMARK.R].map((d) => (
            <g key={d} transform="translate(144 18)">
              <path className="in-letter" d={d} style={{ opacity: 0 }} />
            </g>
          ))}
          <g transform="translate(144 90.5)">
            <path className="in-desc" d={DESCRIPTOR.d} style={{ opacity: 0 }} />
          </g>
        </g>
      </svg>
    </div>
  );
}
