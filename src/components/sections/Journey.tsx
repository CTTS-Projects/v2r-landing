"use client";

import { useEffect, useRef, useState } from "react";
import { journey } from "@/lib/content";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { align, portal, rise, scatter, seed, sphere, type Shape } from "../journey/shapes";
import { scrollToTarget } from "../SmoothScroll";
import { SectionHeader } from "../SectionHeader";
import { Icon, type IconName } from "../Icon";
import { OrbitRing } from "../Engraved";

const STEPS = journey.length; // 5 steps, 6 shapes (starts as a scattered thought)

const STEP_ICONS: IconName[] = ["imagine", "visualise", "inside", "align", "reinforce"];

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function Journey() {
  const root = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ticks = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const stRef = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);

  // Pin + scrub: progress is written to a ref, read by the canvas loop.
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      stRef.current = ScrollTrigger.create({
        trigger: q(".j-stage")[0],
        start: "top top",
        end: `+=${STEPS * 70}%`,
        pin: true,
        scrub: true,
        onUpdate: (self) => {
          progress.current = self.progress;
          const t = self.progress * STEPS;
          const idx = Math.min(STEPS - 1, Math.floor(t));
          setActive((a) => (a === idx ? a : idx));
          ticks.current?.querySelectorAll<HTMLElement>("[data-tick]").forEach((el, k) => {
            el.style.setProperty("--fill", String(Math.max(0, Math.min(1, t - k))));
          });
        },
      });
    },
    { scope: root },
  );

  // Particle field
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = prefersReducedMotion();
    const small = window.matchMedia("(max-width: 768px)").matches;
    const N = small ? 900 : 1600;
    const ACC = Math.round(N * 0.18);

    const shapes: Shape[] = [scatter(N, ACC), seed(N, ACC), sphere(N), portal(N, ACC), align(N, ACC), rise(N, ACC)];
    const sph = shapes[2];
    const sphere2D: Shape = { x: new Float32Array(N), y: new Float32Array(N), z: new Float32Array(N) };
    const seeds = new Float32Array(N);
    for (let i = 0; i < N; i++) seeds[i] = ((i * 2654435761) % 1000) / 1000;

    let w = 0, h = 0, dpr = 1;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.round(r.width * dpr);
      h = Math.round(r.height * dpr);
      canvas.width = w;
      canvas.height = h;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left) * dpr;
      mouse.ty = (e.clientY - r.top) * dpr;
    };
    const onLeave = () => {
      mouse.tx = -9999;
      mouse.ty = -9999;
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    let raf = 0;
    let running = false;
    let time = 0;
    let last = performance.now();
    let smooth = 0;

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reduce) time += dt;
      smooth += (progress.current - smooth) * (1 - Math.exp(-dt * 10));
      if (mouse.tx < -9000) {
        mouse.x = mouse.tx;
        mouse.y = mouse.ty;
      } else {
        if (mouse.x < -9000) {
          mouse.x = mouse.tx;
          mouse.y = mouse.ty;
        }
        mouse.x += (mouse.tx - mouse.x) * 0.2;
        mouse.y += (mouse.ty - mouse.y) * 0.2;
      }

      const t = smooth * STEPS;
      const seg = Math.min(STEPS - 1, Math.floor(t));
      const local = Math.min(1, t - seg);
      const e = easeInOut(Math.min(1, local / 0.6));
      const burst = Math.sin(Math.PI * e) * 0.22;

      // Sphere: rotate around Y, tilt toward the viewer.
      const usesSphere = seg === 1 || seg === 2;
      if (usesSphere) {
        const ry = time * 0.22 + smooth * 4;
        const cy = Math.cos(ry), sy = Math.sin(ry);
        const tilt = 0.38, ct = Math.cos(tilt), st = Math.sin(tilt);
        for (let i = 0; i < N; i++) {
          const x = sph.x[i], y = sph.y[i], z = sph.z![i];
          const x1 = x * cy - z * sy;
          const z1 = x * sy + z * cy;
          sphere2D.x[i] = x1;
          sphere2D.y[i] = y * ct - z1 * st;
          sphere2D.z![i] = y * st + z1 * ct;
        }
      }
      const A = seg === 2 ? sphere2D : shapes[seg];
      const B = seg + 1 === 2 ? sphere2D : shapes[seg + 1];
      const depthW = seg === 1 ? e : seg === 2 ? 1 - e : 0;

      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min(w, h) * 0.44;
      const R = 110 * dpr;
      const R2 = R * R;
      const size = Math.max(1.5, 1.7 * dpr);

      // Three passes: light-blue body, cobalt accents, and a few deep-blue sparks.
      const SPARK = Math.round(ACC * 0.25);
      for (let pass = 0; pass < 3; pass++) {
        ctx.fillStyle = pass === 0 ? "#6b8fb3" : pass === 1 ? "#093680" : "#032567";
        const from = pass === 0 ? ACC : pass === 1 ? SPARK : 0;
        const to = pass === 0 ? N : pass === 1 ? ACC : SPARK;
        for (let i = from; i < to; i++) {
          const sd = seeds[i];
          let x = A.x[i] + (B.x[i] - A.x[i]) * e;
          let y = A.y[i] + (B.y[i] - A.y[i]) * e;
          // organic drift + spread mid-transition
          const wob = 0.006 + burst * 0.18;
          x += Math.sin(time * 0.9 + sd * 40) * wob + (sd - 0.5) * burst * 0.35;
          y += Math.cos(time * 0.8 + sd * 57) * wob + (((sd * 7.31) % 1) - 0.5) * burst * 0.35;

          let sx = cx + x * scale;
          let sy = cy - y * scale;

          const dx = sx - mouse.x;
          const dy = sy - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < R2) {
            const d = Math.sqrt(d2) + 0.001;
            const f = (1 - d / R) ** 2 * 46 * dpr;
            sx += (dx / d) * f;
            sy += (dy / d) * f;
          }

          let alpha = pass === 0 ? 0.7 + sd * 0.3 : 1;
          if (depthW > 0) {
            const z = sphere2D.z![i];
            alpha *= 1 - depthW * (0.75 - ((z / 0.78) * 0.5 + 0.5) * 0.75);
          }
          ctx.globalAlpha = alpha;
          const s = pass === 0 ? size : size * 1.3;
          ctx.fillRect(sx, sy, s, s);
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(loop);
      } else if (!entry.isIntersecting && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(canvas);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const jumpTo = (k: number) => {
    const st = stRef.current;
    if (!st) return;
    scrollToTarget(st.start + (st.end - st.start) * ((k + 0.62) / STEPS));
  };

  return (
    <section id="journey" ref={root} data-tone="azure" className="relative">
      <div className="container-x pb-10 pt-28 md:pt-40">
        <SectionHeader
          eyebrow="How it works"
          title={
            <>
              From a single thought to a lived <em className="text-gradient">reality.</em>
            </>
          }
        />
      </div>

      <div className="j-stage relative h-[100svh] overflow-hidden">
        <div className="container-x grid h-full grid-rows-[minmax(0,1fr)_auto] gap-6 pb-8 pt-24 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:grid-rows-1 md:pb-24 md:pt-28">
          <div className="relative order-2 min-h-[240px] md:order-1 md:self-center md:min-h-[420px]">
            {journey.map((s, i) => {
              const on = i === active;
              return (
                <article
                  key={s.n}
                  aria-hidden={!on}
                  className={`absolute inset-0 flex flex-col justify-center transition-all duration-700 ease-[var(--ease-out-expo)] ${
                    on ? "translate-y-0 opacity-100 blur-0" : i < active ? "-translate-y-8 opacity-0 blur-sm" : "translate-y-8 opacity-0 blur-sm"
                  }`}
                >
                  <p className="flex items-center gap-4 font-mono text-[12px] font-medium tracking-[0.14em] text-cornflower">
                    <Icon name={STEP_ICONS[i]} live={on} className="size-12" weight={1.7} />
                    <span>
                      {s.n} <span className="text-muted">/ 0{STEPS}</span>
                    </span>
                  </p>
                  <h3 className="display mt-4 text-[clamp(2.6rem,6vw,6rem)]">{s.title}</h3>
                  <p className="mt-6 max-w-md text-lg leading-relaxed text-muted md:text-xl">{s.body}</p>
                </article>
              );
            })}
          </div>

          <div className="relative order-1 min-h-0 md:order-2">
            <OrbitRing size="min(100%,78vh)" tilt={0} className="left-1/2 top-1/2 aspect-square !h-auto -translate-x-1/2 -translate-y-1/2 opacity-40" />
            <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full" />
          </div>
        </div>

        <div ref={ticks} className="container-x absolute inset-x-0 bottom-6 hidden md:block">
          <div className="ml-auto grid max-w-[58%] grid-cols-5 gap-3">
            {journey.map((s, k) => (
              <button
                key={s.n}
                type="button"
                data-tick
                onClick={() => jumpTo(k)}
                className="group text-left"
                style={{ ["--fill" as string]: 0 }}
                aria-label={`Go to step ${s.n}: ${s.title}`}
              >
                <span className="relative block h-px overflow-hidden bg-line">
                  <span className="absolute inset-0 origin-left bg-gradient-to-r from-cornflower to-sky" style={{ transform: "scaleX(var(--fill))" }} />
                </span>
                <span
                  className={`mt-3 block font-mono text-[10.5px] uppercase tracking-[0.18em] transition-colors ${
                    k === active ? "text-fg" : "text-muted group-hover:text-fg"
                  }`}
                >
                  {s.n} {s.title}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
