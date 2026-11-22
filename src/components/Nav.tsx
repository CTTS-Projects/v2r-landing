"use client";

import { useEffect, useRef, useState } from "react";
import { nav, site } from "@/lib/content";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { onIntroDone } from "@/lib/intro";
import { getLenis, scrollToTarget } from "./SmoothScroll";
import { LogoMark } from "./Logo";
import { Magnetic } from "./Magnetic";

export function Nav() {
  const bar = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  // Entrance after intro, then hide on scroll down / reveal on scroll up.
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    gsap.set(el, { yPercent: -120 });
    const off = onIntroDone(() => gsap.to(el, { yPercent: 0, duration: 1.2, delay: 0.5 }));

    let hidden = false;
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        const y = self.scroll();
        const shouldHide = self.direction === 1 && y > 240;
        if (shouldHide !== hidden) {
          hidden = shouldHide;
          gsap.to(el, { yPercent: hidden ? -120 : 0, duration: 0.7, ease: "expo.out", overwrite: "auto" });
        }
      },
    });
    return () => {
      off();
      st.kill();
    };
  }, []);

  // Full-screen mobile menu.
  const wasOpen = useRef(false);
  useEffect(() => {
    const el = menu.current;
    if (!el) return;
    const lenis = getLenis();
    if (open) {
      wasOpen.current = true;
      lenis?.stop();
      gsap.set(el, { display: "flex" });
      gsap.fromTo(el, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "expo.inOut" });
      gsap.fromTo(el.querySelectorAll(".m-link"), { yPercent: 110 }, { yPercent: 0, stagger: 0.06, delay: 0.35, duration: 1 });
    } else if (wasOpen.current) {
      wasOpen.current = false;
      lenis?.start();
      gsap.to(el, {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 0.7,
        ease: "expo.inOut",
        onComplete: () => {
          gsap.set(el, { display: "none" });
        },
      });
    }
  }, [open]);

  const go = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    setOpen(false);
    scrollToTarget(href);
  };

  return (
    <>
      <header ref={bar} className="fixed inset-x-0 top-0 z-50">
        <div className="container-x flex h-20 items-center justify-between gap-6 md:h-24">
          <a href="#top" onClick={(e) => go(e, "#top")} className="flex items-center gap-3 text-fg" aria-label={`${site.name}, back to top`}>
            <LogoMark />
            <span className="whitespace-nowrap font-serif text-[1.35rem] leading-none tracking-tight">
              Vision <span className="italic text-muted">to</span> Reality
            </span>
          </a>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 rounded-full border border-line bg-[color-mix(in_oklab,var(--bg)_55%,transparent)] px-2 py-1.5 backdrop-blur-xl lg:flex"
          >
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => go(e, item.href)}
                className="group rounded-full px-4 py-2 text-[13px] text-fg/80 transition-colors hover:bg-fg/[0.06] hover:text-fg"
              >
                <span className="roll">
                  <span>{item.label}</span>
                  <span aria-hidden>{item.label}</span>
                </span>
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
            <Magnetic>
              <a
                href="#waitlist"
                onClick={(e) => go(e, "#waitlist")}
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-fg px-5 py-3 text-[13px] font-medium text-bg"
              >
                <span className="absolute inset-0 translate-y-full rounded-full bg-ember transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-y-0" />
                <span className="roll relative">
                  <span>Join the waitlist</span>
                  <span aria-hidden>Join the waitlist</span>
                </span>
                <span className="relative size-1.5 rounded-full bg-ember transition-colors group-hover:bg-ink" />
              </a>
            </Magnetic>
            </div>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="relative flex size-11 items-center justify-center rounded-full border border-line bg-[color-mix(in_oklab,var(--bg)_55%,transparent)] backdrop-blur-xl lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              <span className={`absolute h-px w-4 bg-fg transition-transform duration-500 ${open ? "rotate-45" : "-translate-y-[3px]"}`} />
              <span className={`absolute h-px w-4 bg-fg transition-transform duration-500 ${open ? "-rotate-45" : "translate-y-[3px]"}`} />
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-menu"
        ref={menu}
        className="fixed inset-0 z-40 hidden flex-col justify-between bg-ink px-[var(--gutter)] pb-10 pt-28 text-bone lg:hidden"
        style={{ clipPath: "inset(0% 0% 100% 0%)" }}
      >
        <nav aria-label="Mobile" className="flex flex-col gap-3">
          {[...nav, { label: "Join the waitlist", href: "#waitlist" }].map((item, i) => (
            <a key={item.href} href={item.href} onClick={(e) => go(e, item.href)} className="line-mask">
              <span className="m-link display text-[clamp(2.6rem,11vw,4.5rem)]">
                <span className="mr-4 align-top font-mono text-xs text-ember">0{i + 1}</span>
                {item.label}
              </span>
            </a>
          ))}
        </nav>
        <p className="max-w-xs text-sm text-bone/60">Reprogram your mind. Transform your reality.</p>
      </div>
    </>
  );
}
