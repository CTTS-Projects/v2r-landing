"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * One header layout for every section: eyebrow pill, headline, and an optional lede
 * that sits to the right on wide screens. Rises in when it scrolls into view.
 */
export function SectionHeader({
  eyebrow,
  title,
  lede,
  id,
  wide = false,
  className = "",
}: {
  eyebrow: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
  id?: string;
  /** headline spans more columns (no lede beside it) */
  wide?: boolean;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.from(root.current!.children, {
        y: 40,
        opacity: 0,
        stagger: 0.1,
        scrollTrigger: { trigger: root.current, start: "top 82%" },
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className={`grid gap-7 md:grid-cols-12 md:items-end md:gap-x-10 ${className}`}>
      <p className="eyebrow md:col-span-12">{eyebrow}</p>
      <h2 id={id} className={`h2 ${wide || !lede ? "md:col-span-10" : "md:col-span-8"}`}>
        {title}
      </h2>
      {lede && <p className="lede md:col-span-4 md:max-w-sm md:justify-self-end">{lede}</p>}
    </div>
  );
}
