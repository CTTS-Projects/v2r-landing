"use client";

import { useEffect, useRef, useState } from "react";
import { nav, site } from "@/lib/content";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { onIntroDone } from "@/lib/intro";
import { PageLink } from "./PageLink";
import { getLenis } from "./SmoothScroll";
import { LogoMark, Wordmark } from "./Logo";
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
        el.toggleAttribute("data-solid", y > 240);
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

  return (
    <>
      <header ref={bar} className="site-bar fixed inset-x-0 top-0 z-50">
        <div className="container-x flex h-20 items-center justify-between gap-6 md:h-24">
          <PageLink href="/" onClick={() => setOpen(false)} className="logo flex items-center gap-2.5 text-sapphire" aria-label={`${site.name}, home`}>
            <LogoMark className="size-10 md:size-11" />
            <Wordmark className="h-[19px] w-auto md:h-[21px]" />
            <span className="ml-1.5 hidden border-l border-line pl-4 text-[13px] font-medium leading-[1.15] tracking-[-0.01em] text-fg xl:block">
              Vision
              <br />
              to Reality
            </span>
          </PageLink>

          <nav
            aria-label="Primary"
            className="glass glass-blur hidden items-center gap-0.5 rounded-full px-1.5 py-1.5 lg:flex"
          >
            {nav.map((item) => (
              <PageLink
                key={item.href}
                href={item.href}
                className="group rounded-full px-3.5 py-2 text-[13px] font-medium text-fg/90 transition-colors hover:bg-cobalt/[0.07] hover:text-cornflower"
              >
                <span className="roll">
                  <span>{item.label}</span>
                  <span aria-hidden>{item.label}</span>
                </span>
              </PageLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
            <Magnetic>
              <PageLink
                href="/#waitlist"
                className="btn btn-primary group px-5 py-3 text-[13px]"
              >
                <span className="roll">
                  <span>Join the waitlist</span>
                  <span aria-hidden>Join the waitlist</span>
                </span>
              </PageLink>
            </Magnetic>
            </div>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="glass glass-blur flex size-11 shadow-none items-center justify-center rounded-full lg:hidden"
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
        className="fixed inset-0 z-40 hidden flex-col justify-between bg-bg bg-[radial-gradient(80%_50%_at_100%_0%,rgb(165_185_207/.16),transparent_70%),radial-gradient(70%_50%_at_0%_100%,rgb(255_255_255/.12),transparent_70%)] px-[var(--gutter)] pb-10 pt-28 text-fg lg:hidden"
        style={{ clipPath: "inset(0% 0% 100% 0%)" }}
      >
        <nav aria-label="Mobile" className="flex flex-col gap-3">
          {[...nav, { label: "Join the waitlist", href: "/#waitlist" }].map((item, i) => (
            <PageLink key={item.href} href={item.href} onClick={() => setOpen(false)} className="line-mask">
              <span className="m-link display text-[clamp(2.2rem,9.5vw,4rem)]">
                <span className="mr-4 align-top font-mono text-xs font-normal tracking-normal text-cornflower">0{i + 1}</span>
                {item.label}
              </span>
            </PageLink>
          ))}
        </nav>
        <p className="max-w-xs text-sm text-muted">Reprogram your mind. Transform your reality.</p>
      </div>
    </>
  );
}
