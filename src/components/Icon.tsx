import { MARK } from "@/lib/brand";

/**
 * The V2R icon family: 48 grid, one line weight, round ends, and a single solid accent per icon.
 * Lines are normalised to length 1 so they can draw themselves: on hover of a parent .group,
 * or whenever `live` is set (see .ic in globals.css).
 */

type Part = { d: string; solid?: boolean };
const rect = (x: number, y: number, w: number, h: number, r: number): string =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const dot = (x: number, y: number, r: number): string => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

const ICONS = {
  // Journey
  imagine: [{ d: "M11 8h26a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H24l-9 7v-7h-4a6 6 0 0 1-6-6V14a6 6 0 0 1 6-6z" }, { d: "M14 17h13" }, { d: "M14 25h8" }, { d: rect(31.5, 14.5, 3, 13, 1.5), solid: true }],
  visualise: [{ d: "M10 12h28a6 6 0 0 1 6 6v11a6 6 0 0 1-6 6h-4.5c-3 0-4-1.7-5-3.3-.9-1.4-2.4-2.5-4.5-2.5s-3.6 1.1-4.5 2.5c-1 1.6-2 3.3-5 3.3H10a6 6 0 0 1-6-6V18a6 6 0 0 1 6-6z" }, { d: "M9 26l6-4.5 5 3 7-6 5 4 7-4.5" }, { d: dot(16.5, 17.8, 2), solid: true }],
  inside: [{ d: "M15 42V17a9.5 9.5 0 0 1 19 0v25" }, { d: "M5 42h38" }, { d: "M4 28h18" }, { d: "M16.5 22.5L22 28l-5.5 5.5" }, { d: dot(29, 28, 2), solid: true }],
  align: [{ d: dot(17.5, 24, 12.5) }, { d: dot(30.5, 24, 12.5) }, { d: "M24 13.3a12.5 12.5 0 0 1 0 21.4a12.5 12.5 0 0 1 0-21.4z", solid: true }],
  reinforce: [{ d: "M41 24a17 17 0 1 1-5-12" }, { d: "M36.5 4.5V12H29" }, { d: "M17 24.5l5 5 10-11" }],
  // Platform
  coaching: [{ d: "M10 7h28a6 6 0 0 1 6 6v15a6 6 0 0 1-6 6H22l-9 7v-7h-3a6 6 0 0 1-6-6V13a6 6 0 0 1 6-6z" }, { d: "M13 18v5" }, { d: "M18.5 14v13" }, { d: "M29.5 12v17" }, { d: "M35 17v7" }, { d: rect(22.5, 16.5, 3, 8, 1.5), solid: true }],
  habit: [{ d: rect(6, 9, 36, 33, 6) }, { d: "M6 18.5h36" }, { d: "M15 5v7" }, { d: "M33 5v7" }, { d: "M26 31l3.5 3.5L36 27" }, { d: rect(12, 24, 4.5, 4.5, 1.2), solid: true }, { d: rect(19, 24, 4.5, 4.5, 1.2), solid: true }, { d: rect(12, 31.5, 4.5, 4.5, 1.2), solid: true }],
  leadership: [{ d: "M3 42L19 18l8 12 5.5-7.5L45 42z" }, { d: "M19 18V5" }, { d: "M19 5l11 4-11 4.5z", solid: true }],
  enterprise: [{ d: "M24 5l19 9.5L24 24 5 14.5z" }, { d: "M5 24l19 9.5L43 24" }, { d: "M5 33.5L24 43l19-9.5" }, { d: "M24 11l7 3.5-7 3.5-7-3.5z", solid: true }],
  // Audiences
  individuals: [{ d: dot(24, 15, 9.5) }, { d: "M7 43a17 14 0 0 1 34 0" }, { d: "M17 12.5h14a1.8 1.8 0 0 1 1.8 1.8v2a2.2 2.2 0 0 1-2.2 2.2h-3.4c-1.3 0-1.5-1.7-3.2-1.7s-1.9 1.7-3.2 1.7h-3.4a2.2 2.2 0 0 1-2.2-2.2v-2A1.8 1.8 0 0 1 17 12.5z", solid: true }],
  education: [{ d: "M24 9L3 18.5 24 28l21-9.5z" }, { d: "M11 23v10c0 3.5 6 7 13 7s13-3.5 13-7V23" }, { d: "M44.5 19v11" }, { d: dot(44.5, 33, 2.2), solid: true }],
  corporations: [{ d: "M8 43V10a4 4 0 0 1 4-4h14a4 4 0 0 1 4 4v33" }, { d: "M30 19h7a4 4 0 0 1 4 4v20" }, { d: "M3 43h42" }, { d: "M15 14.5h8" }, { d: "M15 22h8" }, { d: rect(15.5, 30, 7, 13, 1), solid: true }],
  governments: [{ d: "M4 18L24 6l20 12z" }, { d: "M10 23v13" }, { d: "M19.3 23v13" }, { d: "M28.7 23v13" }, { d: "M38 23v13" }, { d: "M5 42h38" }, { d: dot(24, 13.6, 1.9), solid: true }],
  communities: [{ d: dot(24, 14, 7) }, { d: "M11 42a13 12 0 0 1 26 0" }, { d: "M10.5 24a5 5 0 1 1 3-9" }, { d: "M3 37a9 9 0 0 1 8-8" }, { d: "M37.5 24a5 5 0 1 0-3-9" }, { d: "M45 37a9 9 0 0 0-8-8" }, { d: rect(19, 12, 10, 4, 2), solid: true }],
} satisfies Record<string, Part[]>;

export type IconName = keyof typeof ICONS;
export const iconNames = Object.keys(ICONS) as IconName[];

export function Icon({ name, className = "size-6", weight = 2, live = false }: { name: IconName; className?: string; weight?: number; live?: boolean }) {
  return (
    <svg viewBox="0 0 48 48" className={`ic ${className}`} data-live={live || undefined} fill="none" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {(ICONS[name] as Part[]).map((p, i) =>
        p.solid ? (
          <path key={i} d={p.d} fill="currentColor" stroke="none" className="ic-solid" />
        ) : (
          <path key={i} d={p.d} pathLength={1} className="ic-line" style={{ animationDelay: `${i * 70}ms` }} />
        ),
      )}
    </svg>
  );
}

/** The visor from the logo, used as the site's bullet, separator and eyebrow marker. */
export function VisorGlyph({ className = "w-4" }: { className?: string }) {
  return (
    <svg viewBox="10 34 100 48" className={className} fill="currentColor" aria-hidden>
      <path d={MARK.visor} />
    </svg>
  );
}
