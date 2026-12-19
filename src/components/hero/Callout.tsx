"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { journey } from "@/lib/content";
import { prefersReducedMotion } from "@/lib/gsap";
import { onIntroDone } from "@/lib/intro";
import { Icon, type IconName } from "../Icon";

const ICONS: IconName[] = ["imagine", "visualise", "inside", "align", "reinforce"];
const STEP = 3200;

export type CalloutHandle = { pin: (x: number, y: number) => void };

/** A technical callout on the figure: a leader line runs from the visor to a label that steps through the journey. */
export const Callout = forwardRef<CalloutHandle>(function Callout(_, ref) {
  const line = useRef<SVGPolylineElement>(null);
  const end = useRef<SVGCircleElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [on, setOn] = useState(false);

  // Runs every frame, so it writes straight to the DOM.
  useImperativeHandle(ref, () => ({
    pin(x, y) {
      const b = box.current;
      if (!b || !line.current || !end.current) return;
      const x0 = b.offsetLeft, y0 = b.offsetTop + b.offsetHeight + 14, w = b.offsetWidth;
      line.current.setAttribute("points", `${x0},${y0} ${x0 + w},${y0} ${x.toFixed(1)},${y.toFixed(1)}`);
      end.current.setAttribute("cx", x.toFixed(1));
      end.current.setAttribute("cy", y.toFixed(1));
    },
  }), []);

  useEffect(() => {
    let id: ReturnType<typeof setInterval> | undefined;
    let start: ReturnType<typeof setTimeout> | undefined;
    const off = onIntroDone(() => {
      start = setTimeout(() => {
        setOn(true);
        if (!prefersReducedMotion()) id = setInterval(() => !document.hidden && window.scrollY < window.innerHeight && setI((k) => (k + 1) % journey.length), STEP);
      }, prefersReducedMotion() ? 0 : 2300);
    });
    return () => {
      off();
      clearTimeout(start);
      clearInterval(id);
    };
  }, []);

  const s = journey[i];
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 hidden transition-opacity duration-700 xl:block ${on ? "opacity-100" : "opacity-0"}`}>
      <svg className="absolute inset-0 h-full w-full overflow-visible text-cornflower">
        <polyline ref={line} fill="none" stroke="currentColor" strokeWidth="1" pathLength={1} style={{ strokeDasharray: 1, strokeDashoffset: on ? 0 : 1, transition: "stroke-dashoffset 1.4s var(--ease-out-expo)" }} />
        <circle ref={end} r="3" fill="var(--bg)" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <div ref={box} className="absolute left-[47.5%] top-[13%] w-[176px]">
        <div key={s.n} className="flex items-start gap-3.5">
          <Icon name={ICONS[i]} live={on} className="mt-0.5 size-8 shrink-0 text-cornflower" weight={2} />
          <div className="animate-[calloutIn_.8s_var(--ease-out-expo)]">
            <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-cornflower">{s.n}</p>
            <p className="mt-0.5 text-[17px] font-semibold leading-tight tracking-[-0.02em]">{s.title}</p>
            <p className="mt-1 text-[12.5px] leading-snug text-muted">{s.headline}</p>
          </div>
        </div>
      </div>
      <style>{`@keyframes calloutIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
});
