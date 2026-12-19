"use client";

import Image from "next/image";
import { useRef } from "react";
import { future } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { ContourSphere, OrbitRing } from "../Engraved";

/**
 * Pinned horizontal gallery, straight after the hero. Vertical scroll drives the track
 * sideways; every card is the same glass frame with the same 4:5 photo crop. Photos drift
 * inside their frames, cards lean with scroll speed and the "faster" streaks stretch.
 */
export function Future() {
  const root = useRef<HTMLElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const n = future.shots.length;

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const track = q(".f-track")[0] as HTMLElement | undefined;
      const stage = q(".f-stage")[0] as HTMLElement | undefined;
      if (!track || !stage) return;

      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const skewTo = gsap.quickTo(q(".f-card"), "skewX", { duration: 0.6, ease: "power3" });
      const streakTo = gsap.quickTo(q(".f-streak"), "scaleX", { duration: 0.4, ease: "power3" });

      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (bar.current) gsap.set(bar.current, { scaleX: self.progress });
            if (count.current) count.current.textContent = String(Math.min(n, Math.floor(self.progress * n) + 1)).padStart(2, "0");
            const v = self.getVelocity();
            skewTo(gsap.utils.clamp(-3, 3, v / 500));
            streakTo(gsap.utils.clamp(0.15, 1, Math.abs(v) / 1600));
          },
          onScrubComplete: () => {
            skewTo(0);
            streakTo(0.15);
          },
        },
      });

      // Decorative glass drifts against the track for depth.
      gsap.to(q(".f-deco"), {
        x: (i) => (i + 1) * -90,
        ease: "none",
        scrollTrigger: { trigger: stage, start: "top top", end: () => `+=${distance()}`, scrub: true, invalidateOnRefresh: true },
      });

      q(".f-card").forEach((card) => {
        const img = card.querySelector(".f-img");
        if (img) {
          gsap.fromTo(
            img,
            { xPercent: -6 },
            { xPercent: 6, ease: "none", scrollTrigger: { trigger: card, containerAnimation: tween, start: "left right", end: "right left", scrub: true } },
          );
        }
        // Cards already on screen when the section arrives reveal with it; the rest as they slide in.
        const onScreen = (card as HTMLElement).offsetLeft < window.innerWidth * 0.9;
        gsap.from(card.querySelectorAll(".f-cap > *"), {
          y: 20,
          opacity: 0,
          stagger: 0.07,
          duration: 0.9,
          scrollTrigger: onScreen
            ? { trigger: root.current, start: "top 55%" }
            : { trigger: card, containerAnimation: tween, start: "left 88%" },
        });
      });

      gsap.from(q(".f-intro > *"), { y: 40, opacity: 0, stagger: 0.1, scrollTrigger: { trigger: root.current, start: "top 70%" } });
    },
    { scope: root },
  );

  const title = (
    <>
      V2R brings the future to you{" "}
      <span className="relative inline-block whitespace-nowrap">
        <em className="text-gradient">faster.</em>
        <span aria-hidden className="absolute left-full top-1/2 ml-[0.15em] flex w-[1.1em] -translate-y-1/2 flex-col gap-[0.14em]">
          {[1, 0.7, 0.45].map((w, k) => (
            <span
              key={k}
              className="f-streak block h-[2px] origin-left rounded-full bg-gradient-to-r from-cobalt to-sky"
              style={{ width: `${w * 100}%`, opacity: 0.9 - k * 0.2, transform: "scaleX(0.15)" }}
            />
          ))}
        </span>
      </span>
    </>
  );

  return (
    <section id="future" ref={root} data-tone="cobalt" aria-label="V2R brings the future to you faster" className="relative">
      <div className="f-stage relative flex h-[100svh] flex-col overflow-hidden [--card-w:min(76vw,400px,calc((100svh_-_24rem)_*_0.8))] md:[--card-w:min(460px,calc((100svh_-_13rem)_*_0.8))]">
        {/* Glass suspended behind the track */}
        <OrbitRing size="min(64vw,760px)" tilt={70} turn={-14} className="f-deco -right-[14vw] top-[calc(34%-min(32vw,380px))] hidden opacity-70 md:block" />
        <ContourSphere size="clamp(70px,9vw,140px)" className="f-deco right-[12%] top-[12%] hidden md:block" />
        <ContourSphere size="clamp(40px,4vw,64px)" className="f-deco left-[42%] top-[2.5%] hidden md:block" />

        {/* Small screens: the headline sits above the cards so a photo is in view straight away. */}
        <div className="container-x relative pt-24 md:hidden">
          <p className="eyebrow">{future.eyebrow}</p>
          <h2 className="display mt-5 text-[clamp(2rem,8.4vw,2.8rem)]">
            {title}
          </h2>
        </div>

        <div className="f-track relative flex min-h-0 w-max flex-1 items-center gap-6 px-[var(--gutter)] will-change-transform md:gap-8">
          <div className="f-intro hidden w-[min(38vw,560px)] shrink-0 flex-col gap-7 md:flex">
            <p className="eyebrow">{future.eyebrow}</p>
            <h2 className="display text-[clamp(2.6rem,4.6vw,4.8rem)]">{title}</h2>
            <p className="lede max-w-md">{future.body}</p>
          </div>

          {/* Every card: same width, same 4:5 crop, same caption block. */}
          <ol className="flex items-stretch gap-6 md:gap-8">
            {future.shots.map((s, i) => (
              <li key={s.caption} className="f-card glass group flex shrink-0 flex-col rounded-[30px] p-2.5" style={{ width: "var(--card-w)" }}>
                <figure className="flex flex-1 flex-col">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-ice">
                    <div className="f-img absolute inset-y-0 -left-[8%] -right-[8%]">
                      <Image
                        src={s.image}
                        alt={s.alt}
                        fill
                        placeholder="blur"
                        sizes="(max-width: 768px) 76vw, 460px"
                        className="object-cover"
                        style={{ objectPosition: s.focus }}
                      />
                    </div>
                    <div aria-hidden className="photo-grade" />
                    {/* Glass sheen and inner edge */}
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(115deg,rgb(255_255_255/.16)_0%,transparent_26%)] shadow-[inset_0_0_0_1px_rgb(227_235_253/.14),inset_0_-80px_80px_-50px_rgb(4_15_59/.85)]"
                    />
                    <span className="absolute left-3 top-3 rounded-full border border-white/30 bg-navy/45 px-2.5 py-1 font-mono text-[10.5px] tracking-[0.12em] text-white backdrop-blur-md">
                      0{i + 1}
                    </span>
                  </div>
                  <figcaption className="f-cap px-2.5 pb-3 pt-4">
                    <span className="block text-[clamp(1.05rem,1.4vw,1.25rem)] font-semibold leading-snug tracking-[-0.02em]">{s.caption}</span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ol>

        </div>

        {/* Progress */}
        <div aria-hidden className="pointer-events-none absolute bottom-5 right-[var(--gutter)] flex items-center gap-3 font-mono text-[10.5px] tracking-[0.18em] text-muted">
          <span ref={count} className="tabular-nums text-fg">
            01
          </span>
          <span className="relative block h-px w-24 overflow-hidden bg-line md:w-40">
            <span ref={bar} className="absolute inset-0 origin-left bg-gradient-to-r from-cobalt via-cornflower to-sky" style={{ transform: "scaleX(0)" }} />
          </span>
          <span className="tabular-nums">0{n}</span>
        </div>
      </div>
    </section>
  );
}
