"use client";

import { useEffect, useMemo, useRef } from "react";
import { gsap, useGSAP, isFinePointer } from "@/lib/gsap";
import { mulberry32 } from "@/lib/moods";
import { useVision } from "../VisionContext";
import { scrollToTarget } from "../SmoothScroll";

/** Seeded ridge silhouette so server and client render identical paths. */
function ridge(seed: number, base: number, amp: number, freq: number) {
  const r = mulberry32(seed);
  const phase = [r() * 10, r() * 10, r() * 10];
  const pts: string[] = [];
  for (let x = 0; x <= 1600; x += 20) {
    const u = x / 1600;
    const y =
      base -
      amp *
        (0.55 * Math.sin(u * freq * 6.28 + phase[0]) +
          0.3 * Math.sin(u * freq * 2.3 * 6.28 + phase[1]) +
          0.15 * Math.sin(u * freq * 5.1 * 6.28 + phase[2]));
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return `M0,900 L${pts.join(" L")} L1600,900 Z`;
}

/**
 * Pinned. A small lens in the dark grows until you're standing inside the world.
 * The world is tinted by the mood of the vision typed in the hero.
 */
export function Portal() {
  const root = useRef<HTMLElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const { vision, mood } = useVision();

  const paths = useMemo(
    () => ({
      far: ridge(7, 560, 70, 1.3),
      mid: ridge(19, 640, 90, 1.7),
      near: ridge(31, 740, 70, 2.4),
    }),
    [],
  );
  const stars = useMemo(() => {
    const r = mulberry32(99);
    return Array.from({ length: 70 }, () => ({ x: r() * 1600, y: r() * 420, s: r() * 1.4 + 0.3, o: r() * 0.6 + 0.2 }));
  }, []);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const lens = { r: 13 };
      const setClip = () => {
        if (world.current) world.current.style.clipPath = `circle(${lens.r}vmax at 50% 50%)`;
      };
      setClip();

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "+=230%",
          pin: q(".p-stage")[0],
          scrub: 0.8,
        },
      });

      tl.to(lens, { r: 110, duration: 1, ease: "power2.in", onUpdate: setClip }, 0)
        .to(q(".p-word-l"), { xPercent: -140, opacity: 0, duration: 0.7, ease: "power2.in" }, 0)
        .to(q(".p-word-r"), { xPercent: 140, opacity: 0, duration: 0.7, ease: "power2.in" }, 0)
        .to(q(".p-hint"), { opacity: 0, duration: 0.2 }, 0)
        .fromTo(q(".layer-sky"), { scale: 1.25, svgOrigin: "800 600" }, { scale: 1, svgOrigin: "800 600", duration: 1.2 }, 0)
        .fromTo(q(".layer-sun"), { scale: 1.3, y: -90, svgOrigin: "800 560" }, { scale: 1, y: 0, svgOrigin: "800 560", duration: 1.2 }, 0)
        .fromTo(q(".layer-far"), { scale: 1.2, svgOrigin: "800 900" }, { scale: 1, svgOrigin: "800 900", duration: 1.2 }, 0)
        .fromTo(q(".layer-mid"), { scale: 1.35, svgOrigin: "800 900" }, { scale: 1, svgOrigin: "800 900", duration: 1.2 }, 0)
        .fromTo(q(".layer-near"), { scale: 1.6, svgOrigin: "800 900" }, { scale: 1, svgOrigin: "800 900", duration: 1.2 }, 0)
        .fromTo(q(".p-copy > *"), { y: 50, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.5, ease: "power2.out" }, 0.95)
        .to({}, { duration: 0.6 });
    },
    { scope: root },
  );

  // Mouse parallax: deeper layers move less.
  useEffect(() => {
    const el = root.current;
    if (!el || !isFinePointer()) return;
    const layers = [
      { sel: ".px-sky", d: 6 },
      { sel: ".px-sun", d: 14 },
      { sel: ".px-far", d: 18 },
      { sel: ".px-mid", d: 30 },
      { sel: ".px-near", d: 48 },
    ].map(({ sel, d }) => {
      const node = el.querySelector(sel);
      return node
        ? { x: gsap.quickTo(node, "x", { duration: 1.2, ease: "power3" }), y: gsap.quickTo(node, "y", { duration: 1.2, ease: "power3" }), d }
        : null;
    });
    const move = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      layers.forEach((l) => {
        if (!l) return;
        l.x(-nx * l.d);
        l.y(-ny * l.d * 0.5);
      });
    };
    el.addEventListener("pointermove", move);
    return () => el.removeEventListener("pointermove", move);
  }, []);

  return (
    <section id="portal" ref={root} data-tone="dark" data-chapter="03 · Step inside" className="relative">
      <div className="p-stage relative h-[100svh] overflow-hidden bg-ink">
        {/* The world */}
        <div ref={world} className="absolute inset-0 will-change-[clip-path]" style={{ clipPath: "circle(13vmax at 50% 50%)" }}>
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden>
            <defs>
              <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" style={{ stopColor: "var(--m3)" }} />
                <stop offset="0.55" style={{ stopColor: "var(--m2)" }} />
                <stop offset="0.85" style={{ stopColor: "var(--m1)" }} />
              </linearGradient>
              <radialGradient id="sunGlow">
                <stop offset="0" style={{ stopColor: "var(--m1)", stopOpacity: 0.95 }} />
                <stop offset="0.35" style={{ stopColor: "var(--m1)", stopOpacity: 0.35 }} />
                <stop offset="1" style={{ stopColor: "var(--m1)", stopOpacity: 0 }} />
              </radialGradient>
              <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                <stop offset="0.5" stopColor="#fff" stopOpacity="0.14" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
            </defs>

            <g className="px-sky">
              <g className="layer-sky">
                <rect x="-100" y="-100" width="1800" height="1100" fill="url(#sky)" />
                {stars.map((s, i) => (
                  <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#fff" opacity={s.o} />
                ))}
              </g>
            </g>
            <g className="px-sun">
              <g className="layer-sun">
                <circle cx="800" cy="560" r="420" fill="url(#sunGlow)" />
                <circle cx="800" cy="560" r="96" style={{ fill: "var(--m1)" }} />
              </g>
            </g>
            <g className="px-far">
              <g className="layer-far">
                <path d={paths.far} style={{ fill: "color-mix(in oklab, var(--m2) 70%, #000)" }} opacity="0.85" />
                <rect x="-100" y="520" width="1800" height="160" fill="url(#mist)" />
              </g>
            </g>
            <g className="px-mid">
              <g className="layer-mid">
                <path d={paths.mid} style={{ fill: "color-mix(in oklab, var(--m3) 70%, var(--m2))" }} />
              </g>
            </g>
            <g className="px-near">
              <g className="layer-near">
                <path d={paths.near} style={{ fill: "color-mix(in oklab, var(--m3) 80%, #000)" }} />
              </g>
            </g>
          </svg>
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,rgba(12,11,10,.55)_100%)]" />

          <div className="p-copy container-x absolute inset-x-0 bottom-0 flex flex-col gap-6 pb-[clamp(2.5rem,9vh,6rem)] text-bone">
            <p className="eyebrow text-bone/70">Immersive visualisation</p>
            <h2 className="display max-w-[16ch] text-[clamp(2.6rem,6.4vw,6.5rem)]">
              This is what the future feels like when it <em>arrives early.</em>
            </h2>
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <p className="max-w-lg text-base leading-relaxed text-bone/75 md:text-lg">
                In VR, your goal stops being a sentence and becomes a place, with light, sound and a version of you who already lives
                there.
              </p>
              {vision ? (
                <p className="max-w-sm rounded-2xl border border-bone/15 bg-ink/30 px-5 py-4 text-sm text-bone/85 backdrop-blur-md">
                  <span className="mb-1 block font-mono text-[10px] uppercase tracking-[0.18em] text-bone/50">Your vision · {mood.name}</span>“{vision}”
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    scrollToTarget("#top");
                    setTimeout(() => document.getElementById("vision-input")?.focus({ preventScroll: true }), 1500);
                  }}
                  className="group inline-flex items-center gap-3 self-start rounded-full border border-bone/25 bg-ink/25 px-5 py-3 text-sm backdrop-blur-md transition-colors hover:border-bone/60 md:self-auto"
                >
                  <span className="size-1.5 rounded-full" style={{ background: "var(--m1)" }} />
                  Type your own vision to recolour this world
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Before entering */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <span className="p-word-l display absolute right-[calc(50%+15.5vmax)] top-1/2 -translate-y-1/2 text-[clamp(2.6rem,9vw,9rem)] text-bone">
            Step
          </span>
          <span className="p-word-r display absolute left-[calc(50%+15.5vmax)] top-1/2 -translate-y-1/2 text-[clamp(2.6rem,9vw,9rem)] italic text-bone">
            inside
          </span>
        </div>
        <p className="p-hint pointer-events-none absolute inset-x-0 bottom-10 text-center font-mono text-[10.5px] uppercase tracking-[0.2em] text-bone/45">
          Keep scrolling to enter
        </p>
      </div>
    </section>
  );
}
