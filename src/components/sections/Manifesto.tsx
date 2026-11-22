"use client";

import { useRef } from "react";
import { vision } from "@/lib/content";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";

export function Manifesto() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);

      // Vision statement: words ink in as you read.
      gsap.fromTo(
        q(".mf-w"),
        { opacity: 0.12 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: { trigger: q(".mf-statement")[0], start: "top 80%", end: "bottom 45%", scrub: true },
        },
      );

      gsap.from(q(".mf-serve > *"), {
        y: 30,
        opacity: 0,
        stagger: 0.06,
        scrollTrigger: { trigger: q(".mf-serve")[0], start: "top 85%" },
      });
      gsap.from(q(".mf-purpose > *"), {
        y: 40,
        opacity: 0,
        stagger: 0.12,
        scrollTrigger: { trigger: q(".mf-purpose")[0], start: "top 80%" },
      });

      // Quote: characters rise in.
      const quote = q(".mf-quote")[0];
      if (quote) {
        const split = SplitText.create(quote, { type: "lines,chars", mask: "lines" });
        gsap.from(split.chars, {
          yPercent: 110,
          stagger: 0.012,
          duration: 1.1,
          scrollTrigger: { trigger: quote, start: "top 80%" },
        });
      }

      gsap.from(q(".mf-pill"), {
        scale: 0.6,
        opacity: 0,
        stagger: 0.04,
        ease: "back.out(2)",
        duration: 0.8,
        scrollTrigger: { trigger: q(".mf-pills")[0], start: "top 90%" },
      });
    },
    { scope: root },
  );

  return (
    <section id="vision" ref={root} data-tone="light" data-chapter="07 · Our vision" className="relative py-32 md:py-48">
      <div className="container-x">
        <p className="eyebrow">Our vision</p>
        <p className="mf-statement display mt-10 max-w-[20ch] text-[clamp(2.4rem,6.2vw,6.6rem)] leading-[1.0]">
          {vision.statement.split(" ").map((w, i) => (
            <span key={i} className="mf-w">
              {w}{" "}
            </span>
          ))}
        </p>

        <div className="mf-serve mt-14 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-8 md:mt-20">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted">Serving</span>
          {vision.serving.map((s, i) => (
            <span key={s} className="flex items-center gap-6 text-lg md:text-xl">
              {s}
              {i < vision.serving.length - 1 && <span className="size-1 rounded-full bg-ember" aria-hidden />}
            </span>
          ))}
        </div>

        <div className="mf-purpose mt-28 grid gap-8 md:mt-40 md:grid-cols-12">
          <p className="eyebrow self-start md:col-span-4">Our purpose</p>
          <div className="space-y-6 md:col-span-8">
            <p className="font-serif text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.15]">{vision.purpose[0]}</p>
            <p className="lede max-w-2xl">{vision.purpose[1]}</p>
          </div>
        </div>

        <figure className="mt-28 md:mt-44">
          <blockquote>
            <p className="mf-quote display mx-auto max-w-[14ch] text-center text-[clamp(3rem,8.4vw,9rem)] italic">“{vision.quote}”</p>
          </blockquote>
          <figcaption className="mt-8 text-center font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted">Brand philosophy</figcaption>
        </figure>

        <div className="mf-pills mx-auto mt-20 flex max-w-4xl flex-wrap justify-center gap-2.5">
          {vision.focus.map((f) => (
            <span
              key={f}
              className="mf-pill rounded-full border border-line px-4 py-2 text-sm text-fg/80 transition-colors duration-300 hover:border-ember hover:bg-ember hover:text-ink"
            >
              {f}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
