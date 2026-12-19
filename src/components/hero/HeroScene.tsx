"use client";

import { useEffect, useRef } from "react";
import { isFinePointer, prefersReducedMotion } from "@/lib/gsap";
import { onIntroDone } from "@/lib/intro";
import { useVision } from "../VisionContext";
import type { Layout, Scene } from "./scene/scene";

/** Where the figure stands: beside the copy on wide screens, above it on phones. */
function layoutFor(w: number, h: number, aside: boolean): Layout {
  if (w >= 1024) {
    // `aside`: the scene card is showing, so the figure steps left to make room for it.
    return { x: aside ? 0.685 : 0.745, y: 0.555, size: Math.min(0.86, (w * 0.6) / h), quiet: { from: 0.36, to: 0.66, floor: 0.16 }, ground: 1 };
  }
  if (w >= 640) return { x: 0.5, y: 0.58, size: 0.84, quiet: { from: -1, to: -0.5, floor: 1 }, ground: 0.9 };
  return { x: 0.5, y: 0.61, size: 0.8, quiet: { from: -1, to: -0.5, floor: 1 }, ground: 0.8 };
}

/**
 * The V2R mark brought to life: an engraved figure in a visor, looking around, following the
 * pointer, with the visitor's world playing in its lens. The WebGL code is loaded after the page
 * is interactive, and it pauses whenever the hero is off screen or the tab is hidden.
 */
export function HeroScene({ className = "", onPin }: { className?: string; onPin?: (x: number, y: number) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const { mood, pulse } = useVision();
  const colors = useRef(mood.colors);
  const pin = useRef(onPin);
  const aside = useRef(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let alive = true;
    let visible = true;
    const reduce = prefersReducedMotion();
    const cleanups: (() => void)[] = [];

    const sync = () => {
      const s = scene.current;
      if (!s || reduce) return;
      if (visible && !document.hidden) s.start();
      else s.stop();
    };

    const boot = async () => {
      try {
        const { createScene } = await import("./scene/scene");
        const small = window.innerWidth < 768;
        const s = await createScene(el, {
          layout: layoutFor(el.clientWidth, el.clientHeight, aside.current),
          detail: small ? "low" : "high",
          maxDpr: small ? 2 : 1.75,
          preserve: reduce,
          alive: () => alive,
        });
        if (!s) return;
        if (!alive) return s.destroy();
        scene.current = s;
        s.setColors(colors.current);
        // Top corner of the visor, on the side nearest the headline
        if (pin.current) s.track([-0.5, 0.33, 0.62], (x, y) => pin.current?.(x, y));

        const fit = new ResizeObserver(() => {
          s.setLayout(layoutFor(el.clientWidth, el.clientHeight, aside.current));
          if (reduce) s.still({ time: 12, yaw: -0.42 });
        });
        fit.observe(el);
        const io = new IntersectionObserver(([e]) => {
          visible = e.isIntersecting;
          sync();
        });
        io.observe(el);
        document.addEventListener("visibilitychange", sync);
        const onScroll = () => s.setScroll(window.scrollY / Math.max(1, el.clientHeight));
        window.addEventListener("scroll", onScroll, { passive: true });
        cleanups.push(() => {
          fit.disconnect();
          io.disconnect();
          document.removeEventListener("visibilitychange", sync);
          window.removeEventListener("scroll", onScroll);
        });

        if (isFinePointer() && !reduce) {
          const onMove = (e: PointerEvent) => {
            if (!visible) return;
            const r = el.getBoundingClientRect();
            s.point(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
          };
          window.addEventListener("pointermove", onMove, { passive: true });
          cleanups.push(() => window.removeEventListener("pointermove", onMove));
        }

        if (reduce) s.still({ time: 12, yaw: -0.42 });
        else {
          cleanups.push(onIntroDone(() => s.reveal()));
          sync();
        }
      } catch (err) {
        // The hero reads fine without the figure, so a driver problem shouldn't break the page.
        console.warn("V2R hero scene unavailable", err);
      }
    };
    boot();

    return () => {
      alive = false;
      cleanups.forEach((f) => f());
      scene.current?.destroy();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    colors.current = mood.colors;
    scene.current?.setColors(mood.colors);
  }, [mood]);

  useEffect(() => {
    const el = canvas.current;
    if (!pulse || !el) return;
    aside.current = true;
    scene.current?.setLayout(layoutFor(el.clientWidth, el.clientHeight, true), true);
    scene.current?.pulse();
  }, [pulse]);

  return <canvas ref={canvas} aria-hidden className={className} />;
}
