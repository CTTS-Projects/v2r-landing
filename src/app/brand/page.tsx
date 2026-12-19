import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Icon, iconNames } from "@/components/Icon";
import { LogoMark, Wordmark } from "@/components/Logo";
import { SectionHeader } from "@/components/SectionHeader";
import { palette } from "@/lib/brand";
import { CopyHex } from "./CopyHex";

export const metadata: Metadata = {
  title: "Brand kit",
  description: "The V2R logo, colours, icons and publicity material, ready to download.",
  // Not linked from the site, and kept out of search.
  robots: { index: false, follow: false },
};

const logos = [
  { file: "v2r-lockup-blue", name: "Logo", box: "md:col-span-8", size: "w-[min(74%,30rem)]" },
  { file: "v2r-stacked-white", name: "Stacked", box: "md:col-span-4", size: "w-[46%]", blue: true },
  { file: "v2r-mark-white", name: "Mark", box: "md:col-span-4", size: "w-[44%]", blue: true },
  { file: "v2r-wordmark-ink", name: "Lettering", box: "md:col-span-4", size: "w-[52%]", svgOnly: true },
  { file: "v2r-app-icon", name: "App icon", box: "md:col-span-4", size: "w-[40%]" },
];

const pieces = [
  { file: "print/v2r-poster", name: "Poster, A2", w: 2380, h: 3368, box: "md:col-span-5 md:row-span-2", pdf: true },
  { file: "social/v2r-billboard", name: "Billboard, 3:1", w: 2400, h: 800, box: "md:col-span-7" },
  { file: "social/v2r-presentation-cover", name: "Presentation cover", w: 1920, h: 1080, box: "md:col-span-7" },
  { file: "social/v2r-post-1-step-inside", name: "Social post 1", w: 1080, h: 1350, box: "md:col-span-4" },
  { file: "social/v2r-post-2-see-it-first", name: "Social post 2", w: 1080, h: 1350, box: "md:col-span-4" },
  { file: "social/v2r-post-3-faster", name: "Social post 3", w: 1080, h: 1350, box: "md:col-span-4" },
  { file: "print/v2r-business-card-front", name: "Business card, front", w: 1820, h: 1220, box: "md:col-span-6", pdf: true },
  { file: "print/v2r-business-card-back", name: "Business card, back", w: 1820, h: 1220, box: "md:col-span-6", pdf: true },
  { file: "social/v2r-social-banner-linkedin", name: "LinkedIn banner", w: 1584, h: 396, box: "md:col-span-7" },
  { file: "social/v2r-social-banner-x", name: "X banner", w: 1500, h: 500, box: "md:col-span-5" },
  { file: "social/v2r-story", name: "Story", w: 1080, h: 1920, box: "md:col-span-4" },
  { file: "print/v2r-letterhead", name: "Letterhead, A4", w: 2480, h: 3508, box: "md:col-span-5", pdf: true },
  { file: "social/v2r-social-profile", name: "Profile picture", w: 800, h: 800, box: "md:col-span-3" },
];

function Download({ href, children, label }: { href: string; children: string; label: string }) {
  return (
    <a href={href} download aria-label={`Download ${label} as ${children}`} className="font-medium text-cornflower underline decoration-cornflower/30 underline-offset-4 hover:decoration-cornflower">
      {children}
    </a>
  );
}

export default function Brand() {
  return (
    <>
      <header className="container-x flex items-center justify-between py-6">
        <Link href="/" aria-label="Vision to Reality, home" className="logo flex items-center gap-3 text-sapphire">
          <LogoMark className="size-10" />
          <Wordmark className="h-5 w-auto" />
        </Link>
        <a href="/brand/v2r-brand-guidelines.pdf" download className="btn btn-primary px-5 py-2.5">
          Guidelines PDF
        </a>
      </header>

      <main id="main" className="container-x pb-32 pt-16 md:pt-24">
        <h1 className="display text-[clamp(3.2rem,9vw,8rem)]">
          The V2R
          <br />
          <span className="text-cornflower">brand kit.</span>
        </h1>
        <p className="lede mt-8 max-w-xl">Logos, colours, icons and publicity material to download. The business card, letterhead and presentation cover hold placeholder details.</p>

        <section aria-labelledby="logos" className="mt-28">
          <SectionHeader id="logos" eyebrow="Logo" title="A head wearing a visor." lede="The original idea, redrawn to stay sharp at any size." />
          <ul className="mt-12 grid gap-4 md:grid-cols-12">
            {logos.map((l) => (
              <li key={l.file} className={l.box}>
                <div className={`relative grid h-72 place-items-center overflow-hidden rounded-2xl border ${l.blue ? "grain-panel border-transparent bg-sapphire" : "border-line bg-white"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- plain SVG, nothing to optimise */}
                  <img src={`/brand/logo/${l.file}.svg`} alt={`V2R ${l.name.toLowerCase()}`} className={`relative ${l.size} max-h-52`} />
                </div>
                <p className="mt-3 flex items-center gap-4 text-sm">
                  <span className="mr-auto text-fg">{l.name}</span>
                  <Download href={`/brand/logo/${l.file}.svg`} label={l.name}>SVG</Download>
                  {!l.svgOnly && <Download href={`/brand/logo/${l.file}.png`} label={l.name}>PNG</Download>}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="colour" className="mt-32">
          <SectionHeader id="colour" eyebrow="Colour" title="White first, then ten blues." lede="Select a colour to copy its code." />
          <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-5">
            {palette.map((c) => (
              <li key={c.hex}>
                <CopyHex {...c} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="icons" className="mt-32">
          <SectionHeader id="icons" eyebrow="Icons" title="One line, one solid detail." lede="Each icon draws itself when you point at it." />
          <ul className="mt-12 grid grid-cols-3 overflow-hidden rounded-2xl border border-line bg-white sm:grid-cols-4 md:grid-cols-7">
            {iconNames.map((n) => (
              <li key={n} className="group -mb-px -mr-px flex flex-col items-center gap-4 border-b border-r border-line px-2 py-8 text-cornflower">
                <Icon name={n} className="size-10" />
                <span className="text-xs capitalize text-muted">{n}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="publicity" className="mt-32">
          <SectionHeader id="publicity" eyebrow="Publicity" title="Ready to post and print." lede="PNG for screens. PDF at real size for print, with 3 mm bleed on the business cards." />
          <ul className="mt-12 grid items-start gap-x-4 gap-y-10 md:grid-cols-12">
            {pieces.map((p) => (
              <li key={p.file} className={p.box}>
                <Image
                  src={`/brand/${p.file}.png`}
                  alt={`V2R ${p.name.toLowerCase()}`}
                  width={p.w}
                  height={p.h}
                  sizes="(min-width: 768px) 50vw, 92vw"
                  className="h-auto w-full rounded-xl border border-line"
                />
                <p className="mt-3 flex items-center gap-4 text-sm">
                  <span className="mr-auto text-fg">{p.name}</span>
                  <Download href={`/brand/${p.file}.png`} label={p.name}>PNG</Download>
                  {p.pdf && <Download href={`/brand/${p.file}.pdf`} label={p.name}>PDF</Download>}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
