"use client";

import { useEffect, useState } from "react";

/** A palette swatch that copies its hex code. */
export function CopyHex({ name, hex, use }: { name: string; hex: string; use: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  return (
    <button
      type="button"
      onClick={() => navigator.clipboard?.writeText(hex).then(() => setCopied(true), () => {})}
      className="w-full text-left"
    >
      <span className="block h-40 rounded-2xl border border-line" style={{ background: hex }} />
      <span className="mt-3 block font-medium">{name}</span>
      <span className="block font-mono text-xs text-muted" aria-live="polite">
        {copied ? "Copied" : hex}
      </span>
      <span className="mt-2 block text-xs leading-relaxed text-muted">{use}</span>
    </button>
  );
}
