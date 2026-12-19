"use client";

import Image from "next/image";
import { useRef } from "react";
import type { FutureShot } from "@/lib/content";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { onIntroDone } from "@/lib/intro";
import { OrbitRing } from "./Engraved";

/** The opening of every page after the home page: a headline beside one photo. */
export function PageHero({
  eyebrow,
  title,
  lede,
  photo,
  long = false,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lede?: string;
  photo: FutureShot;
  /** for a headline that is a full sentence */
  long?: boolean;
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const tl = gsap
        .timeline({ paused: true })
        .from(q(".ph-copy > *"), { y: 44, opacity: 0, stagger: 0.1, duration: 1.2 }, 0)
        .fromTo(q(".ph-photo"), { clipPath: "inset(100% 0% 0% 0% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 28px)", duration: 1.5, ease: "expo.inOut" }, 0)
        .from(q(".ph-img"), { scale: 1.25, duration: 2 }, 0.1);
      const off = onIntroDone(() => (prefersReducedMotion() ? tl.progress(1) : tl.play()));
      gsap.to(q(".ph-img"), { yPercent: 7, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      return off;
    },
    { scope: root },
  );

  return (
    <section id="top" ref={root} data-tone="azure" className="relative overflow-hidden pb-20 pt-32 md:pb-28 md:pt-40">
      <div className="container-x grid items-center gap-12 md:grid-cols-12 md:gap-10">
        <div className="ph-copy md:col-span-7">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className={`display mt-8 text-balance ${long ? "text-[clamp(2.1rem,4.4vw,4.6rem)] leading-[1.02]" : "text-[clamp(3rem,7vw,7.4rem)]"}`}>{title}</h1>
          {lede && <p className="lede mt-8 max-w-lg">{lede}</p>}
        </div>
        <div className="relative md:col-span-5">
          <OrbitRing size="130%" tilt={74} turn={-16} className="-left-[15%] -top-[12%]" />
          <div className="ph-photo group relative aspect-[4/5] overflow-hidden rounded-[28px] bg-ice max-md:aspect-square">
            <Image
              src={photo.image}
              alt={photo.alt}
              fill
              priority
              placeholder="blur"
              sizes="(min-width: 768px) 40vw, 92vw"
              className="ph-img object-cover"
              style={{ objectPosition: photo.focus }}
            />
            <div aria-hidden className="photo-grade" />
          </div>
        </div>
      </div>
    </section>
  );
}
