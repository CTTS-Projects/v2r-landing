"use client";

declare global {
  interface Window {
    __v2rIntroDone?: boolean;
  }
}

/** Runs cb once the intro curtain has started lifting (immediately if it already has). */
export function onIntroDone(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  if (window.__v2rIntroDone) {
    cb();
    return () => {};
  }
  const handler = () => cb();
  window.addEventListener("v2r:intro-done", handler, { once: true });
  return () => window.removeEventListener("v2r:intro-done", handler);
}

export function markIntroDone() {
  window.__v2rIntroDone = true;
  document.documentElement.classList.remove("is-loading");
  window.dispatchEvent(new Event("v2r:intro-done"));
}
