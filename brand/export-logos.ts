/**
 * Writes every logo file in public/brand/logo from the geometry in src/lib/brand.ts.
 * Run with: node brand/export-logos.ts   (Node 22.18 or later)
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BLUES, DESCRIPTOR, MARK, WORDMARK } from "../src/lib/brand.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public/brand/logo");
mkdirSync(out, { recursive: true });

const mark = [MARK.dome, MARK.jaw, MARK.strapLeft, MARK.strapRight, MARK.visor].join("");
const word = [WORDMARK.V, WORDMARK.two, WORDMARK.R].join("");
const COLOURS = { blue: BLUES.sapphire, ink: BLUES.midnight, white: "#FFFFFF" } as const;

const svg = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="V2R, Vision to Reality">${body}</svg>\n`;

for (const [name, c] of Object.entries(COLOURS)) {
  const g = (inner: string) => `<g fill="${c}" fill-rule="evenodd">${inner}</g>`;
  const at = (x: number, y: number, s: number, d: string) => `<path transform="translate(${x} ${y}) scale(${s})" d="${d}"/>`;

  writeFileSync(join(out, `v2r-mark-${name}.svg`), svg(120, 120, g(`<path d="${mark}"/>`)));
  writeFileSync(join(out, `v2r-wordmark-${name}.svg`), svg(259, 60, g(`<path d="${word}"/>`)));
  // Horizontal: the mark, then V2R over its full name. Text block is centred on the mark.
  writeFileSync(
    join(out, `v2r-lockup-${name}.svg`),
    svg(403, 120, g(at(0, 0, 1, mark) + at(144, 18, 1, word) + at(144, 90.5, 1, DESCRIPTOR.d))),
  );
  // Stacked: for square and narrow spaces.
  writeFileSync(
    join(out, `v2r-stacked-${name}.svg`),
    svg(259, 282, g(at(44.5, 0, 170 / 120, mark) + at(0, 197, 1, word) + at(0, 270.5, 1, DESCRIPTOR.d))),
  );
}

// App icon: white mark on sapphire. Also used as the site's favicon.
const icon = (r: number) =>
  svg(512, 512, `<rect width="512" height="512" rx="${r}" fill="${BLUES.sapphire}"/><path fill="#fff" fill-rule="evenodd" transform="translate(88 88) scale(2.8)" d="${mark}"/>`);
writeFileSync(join(out, "v2r-app-icon.svg"), icon(116));
writeFileSync(join(root, "src/app/icon.svg"), icon(116));
