"use client";

import { useEffect, useRef, useState } from "react";
import { hero } from "@/lib/content";
import { useVision } from "../VisionContext";

/** The prompt bar: a typewriter placeholder cycles example visions until you type your own. */
export function VisionPrompt() {
  const { submit, vision } = useVision();
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const [ghost, setGhost] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focused || value) return;
    let i = 0;
    let c = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const s = hero.suggestions[i % hero.suggestions.length];
      if (!deleting) {
        c++;
        setGhost(s.slice(0, c));
        if (c >= s.length) {
          deleting = true;
          timer = setTimeout(tick, 2200);
          return;
        }
        timer = setTimeout(tick, 38 + Math.random() * 40);
      } else {
        c -= 2;
        setGhost(s.slice(0, Math.max(0, c)));
        if (c <= 0) {
          deleting = false;
          i++;
          timer = setTimeout(tick, 380);
          return;
        }
        timer = setTimeout(tick, 18);
      }
    };
    timer = setTimeout(tick, 900);
    return () => clearTimeout(timer);
  }, [focused, value]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = value.trim() || ghost.trim() || hero.suggestions[0];
    submit(text);
    setValue("");
    inputRef.current?.blur();
  };

  const chips = hero.suggestions.slice(0, 3);

  return (
    <div className="hero-reveal w-full max-w-[640px]">
      <form
        onSubmit={onSubmit}
        className="group/prompt relative flex items-center gap-2 rounded-full border border-bone/15 bg-ink/45 p-1.5 pl-5 shadow-[0_20px_60px_-20px_rgba(0,0,0,.6)] backdrop-blur-xl transition-colors focus-within:border-ember/60"
      >
        <span aria-hidden className="relative flex size-2 shrink-0">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-ember/70" />
          <span className="relative inline-flex size-2 rounded-full bg-ember" />
        </span>
        <label htmlFor="vision-input" className="sr-only">
          Describe your vision
        </label>
        <div className="relative min-w-0 flex-1">
          <input
            id="vision-input"
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            maxLength={140}
            autoComplete="off"
            className="peer relative z-10 w-full bg-transparent py-3 text-[15px] text-bone outline-none placeholder:text-transparent md:text-base"
            placeholder="Describe your vision"
          />
          {!value && (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 flex items-center truncate text-[15px] text-bone/45 md:text-base"
            >
              {focused ? "Describe the future you want to step into…" : ghost}
              {!focused && <span className="ml-0.5 inline-block h-[1.1em] w-px animate-pulse bg-bone/60" />}
            </span>
          )}
        </div>
        <button
          type="submit"
          data-cursor="Render"
          className="group/btn relative inline-flex shrink-0 items-center gap-2 overflow-hidden rounded-full bg-bone px-5 py-3 text-sm font-medium text-ink transition-transform active:scale-95"
        >
          <span className="absolute inset-0 translate-y-full rounded-full bg-ember transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/btn:translate-y-0" />
          <span className="relative">Visualise</span>
          <svg aria-hidden viewBox="0 0 16 16" className="relative size-3.5 transition-transform duration-500 group-hover/btn:translate-x-0.5">
            <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2 pl-1">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone/40">{vision ? "Try another" : "Or try"}</span>
        {chips.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => submit(c)}
            className="rounded-full border border-bone/12 px-3 py-1.5 text-xs text-bone/65 transition-colors hover:border-ember/50 hover:text-bone"
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
