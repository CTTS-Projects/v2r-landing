"use client";

import { useEffect, useRef, useState } from "react";
import { hero } from "@/lib/content";
import { useVision } from "../VisionContext";
import { VisorGlyph } from "../Icon";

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

  const chips = hero.suggestions.slice(0, 2);

  return (
    <div className="hero-reveal w-full max-w-[640px]">
      <form
        onSubmit={onSubmit}
        className="glass glass-blur group/prompt flex items-center gap-3 rounded-full p-1.5 pl-5 transition-shadow duration-500 shadow-none focus-within:shadow-[0_0_0_1.5px_var(--color-cobalt)]"
      >
        <VisorGlyph className="w-[22px] shrink-0 text-cornflower" />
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
            className="peer relative z-10 w-full bg-transparent py-3 text-[15px] text-fg outline-none placeholder:text-transparent md:text-base"
            placeholder="Describe your vision"
          />
          {!value && (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 flex items-center justify-end overflow-hidden text-[15px] text-fg/60 md:text-base"
            >
              {/* When the text is wider than the field, its start slides out of view and the caret stays in. */}
              {focused ? (
                <span className="mr-auto min-w-0 truncate">Describe the future you want to step into…</span>
              ) : (
                <span className="mr-auto flex shrink-0 items-center whitespace-pre">
                  {ghost}
                  <span className="ml-0.5 inline-block h-[1.1em] w-[1.5px] animate-[caret_1.1s_steps(1)_infinite] bg-cobalt" />
                </span>
              )}
            </span>
          )}
        </div>
        <button
          type="submit"
          data-cursor="Render"
          className="btn btn-primary group/btn shrink-0 px-5 py-3"
        >
          <span>Visualise</span>
          <svg aria-hidden viewBox="0 0 16 16" className="size-3.5 transition-transform duration-500 group-hover/btn:translate-x-0.5">
            <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2 pl-1">
        <span className="label">{vision ? "Try another" : "Or try"}</span>
        {chips.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => submit(c)}
            className="chip text-xs"
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
