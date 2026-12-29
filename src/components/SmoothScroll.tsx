"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

let lenis: Lenis | null = null;

export const getLenis = () => lenis;

export function scrollToTarget(target: string | number | HTMLElement, offset = 0) {
  if (lenis) {
    lenis.start(); // the mobile menu holds the page still, and a page held still ignores scrollTo
    lenis.scrollTo(target, { offset, duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) });
    return;
  }
  if (typeof target === "number") window.scrollTo({ top: target + offset });
  else {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    el?.scrollIntoView();
  }
}

export function SmoothScroll() {
  const path = usePathname();
  const current = useRef(path);
  const places = useRef<Record<string, number>>({});
  const back = useRef(false);

  // Remember how far down each page the visitor was, for the back button.
  useEffect(() => {
    const save = () => {
      places.current[current.current] = window.scrollY;
    };
    const pop = () => {
      back.current = window.location.pathname !== current.current;
    };
    window.addEventListener("scroll", save, { passive: true });
    window.addEventListener("popstate", pop);
    return () => {
      window.removeEventListener("scroll", save);
      window.removeEventListener("popstate", pop);
    };
  }, []);

  // On a new page: measure its pinned sections first, then go to the #section, the old place, or the top.
  useEffect(() => {
    const place = back.current ? (places.current[path] ?? 0) : null;
    back.current = false;
    current.current = path;
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        const el = place === null ? document.getElementById(window.location.hash.slice(1)) : null;
        const y = place ?? (el ? el.getBoundingClientRect().top + window.scrollY : 0);
        if (lenis) {
          lenis.resize(); // it still holds the last page's height
          lenis.scrollTo(y, { immediate: true, force: true });
        } else window.scrollTo(0, y);
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [path]);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const instance = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1 });
    lenis = instance;

    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const html = document.documentElement;
    if (html.classList.contains("is-loading")) instance.stop();
    const onIntroDone = () => instance.start();
    window.addEventListener("v2r:intro-done", onIntroDone);

    return () => {
      window.removeEventListener("v2r:intro-done", onIntroDone);
      gsap.ticker.remove(tick);
      instance.destroy();
      if (lenis === instance) lenis = null;
    };
  }, []);

  return null;
}
