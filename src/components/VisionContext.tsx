"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DEFAULT_MOOD, matchMood, type Mood } from "@/lib/moods";

type VisionState = {
  vision: string;
  mood: Mood;
  /** Increments on every submit, used to trigger one-shot effects. */
  pulse: number;
  submit: (text: string) => void;
};

const VisionCtx = createContext<VisionState | null>(null);

export function VisionProvider({ children }: { children: React.ReactNode }) {
  const [vision, setVision] = useState("");
  const [mood, setMood] = useState<Mood>(DEFAULT_MOOD);
  const [pulse, setPulse] = useState(0);

  const submit = useCallback((text: string) => {
    const clean = text.trim().slice(0, 140);
    if (!clean) return;
    setVision(clean);
    setMood(matchMood(clean));
    setPulse((p) => p + 1);
  }, []);

  // Mood colours are exposed as CSS custom properties for any section to use.
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--m1", mood.colors[0]);
    root.style.setProperty("--m2", mood.colors[1]);
    root.style.setProperty("--m3", mood.colors[2]);
  }, [mood]);

  const value = useMemo(() => ({ vision, mood, pulse, submit }), [vision, mood, pulse, submit]);
  return <VisionCtx.Provider value={value}>{children}</VisionCtx.Provider>;
}

export function useVision() {
  const ctx = useContext(VisionCtx);
  if (!ctx) throw new Error("useVision must be used inside <VisionProvider>");
  return ctx;
}
