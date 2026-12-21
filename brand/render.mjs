/**
 * Exports the brand kit from brand/templates to public/brand (PNG for screens, PDF for print).
 * Needs Google Chrome and puppeteer-core, which isn't a site dependency:
 *   npm i --no-save puppeteer-core && node brand/render.mjs
 */
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const pub = join(here, "../public/brand");
const { default: puppeteer } = await import(process.env.PUPPETEER ?? "puppeteer-core");
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: "new",
  args: ["--allow-file-access-from-files"],
});
const open = async (file, scale) => {
  const page = await browser.newPage();
  await page.setViewport({ width: 2600, height: 1400, deviceScaleFactor: scale });
  await page.goto(pathToFileURL(join(here, "templates", file)).href, { waitUntil: "networkidle0" });
  await page.evaluate(() => document.fonts.ready);
  return page;
};

const SCREEN = ["social-profile", "social-banner-linkedin", "social-banner-x", "post-1-step-inside", "post-2-see-it-first", "post-3-faster", "story", "billboard", "presentation-cover"];
const PRINT = [
  // id, trim width and height in mm, bleed in mm
  ["poster", 420, 594, 0],
  ["business-card-front", 85, 55, 3],
  ["business-card-back", 85, 55, 3],
  ["letterhead", 210, 297, 0],
];
for (const d of ["social", "print", "logo"]) mkdirSync(join(pub, d), { recursive: true });

// Screen pieces at their exact pixel size; print previews at 2x.
const one = await open("materials.html", 1);
for (const id of SCREEN) await (await one.$(`#${id}`)).screenshot({ path: join(pub, "social", `v2r-${id}.png`) });
for (const [id, file] of [["opengraph-image", "(site)/opengraph-image.png"], ["apple-icon", "apple-icon.png"]]) await (await one.$(`#${id}`)).screenshot({ path: join(here, "../src/app", file) });
await one.close();

const two = await open("materials.html", 2);
for (const [id] of PRINT) await (await two.$(`#${id}`)).screenshot({ path: join(pub, "print", `v2r-${id}.png`) });

// PDFs: one artboard per file, scaled to its real size.
for (const [id, w, h, bleed] of PRINT) {
  const px = await two.$eval(`#${id}`, (el) => el.offsetWidth);
  const W = w + bleed * 2, H = h + bleed * 2;
  const zoom = ((W / 25.4) * 96 + 2) / px; // 2px over, so no white hairline at the edge
  const tag = await two.addStyleTag({
    content: `@page{size:${W}mm ${H}mm;margin:0} @media print{html,body{background:none;width:${W}mm;height:${H}mm;overflow:hidden} .ab{display:none;margin:0} #${id}{display:block;zoom:${zoom};-webkit-print-color-adjust:exact;print-color-adjust:exact}}`,
  });
  await two.pdf({ path: join(pub, "print", `v2r-${id}.pdf`), width: `${W}mm`, height: `${H}mm`, printBackground: true, pageRanges: "1" });
  await tag.evaluate((el) => el.remove());
}
await two.close();

// Guidelines: one page per section.
const guide = await open("guidelines.html", 1);
await guide.addStyleTag({ content: "@page{size:1920px 1080px;margin:0} .ab{-webkit-print-color-adjust:exact;print-color-adjust:exact}" });
await guide.pdf({ path: join(pub, "v2r-brand-guidelines.pdf"), width: "1920px", height: "1080px", printBackground: true });
await guide.close();

// Logo PNGs, for tools that don't take SVG.
const logos = await browser.newPage();
for (const [name, w, h] of [["v2r-lockup", 2400, 715], ["v2r-mark", 1600, 1600], ["v2r-stacked", 1600, 1742]])
  for (const c of ["blue", "white"]) {
    await logos.setViewport({ width: w, height: h });
    await logos.goto(pathToFileURL(join(pub, "logo", `${name}-${c}.svg`)).href);
    await logos.screenshot({ path: join(pub, "logo", `${name}-${c}.png`), omitBackground: true });
  }
await logos.setViewport({ width: 1024, height: 1024 });
await logos.goto(pathToFileURL(join(pub, "logo", "v2r-app-icon.svg")).href);
await logos.screenshot({ path: join(pub, "logo", "v2r-app-icon.png"), omitBackground: true });
await browser.close();
