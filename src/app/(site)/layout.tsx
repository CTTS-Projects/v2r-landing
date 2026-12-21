import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { site } from "@/lib/content";
import { fontClass } from "@/lib/fonts";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Cursor } from "@/components/Cursor";
import { Intro } from "@/components/Intro";
import { Atmosphere } from "@/components/Engraved";
import "../globals.css";

/**
 * Public origin for absolute URLs (share image, canonical). Set NEXT_PUBLIC_SITE_URL once the
 * real domain is live; until then Vercel's production URL is used, then the old site's URL.
 */
const origin =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : site.url);

/** Previews stay out of search results until the real domain is configured. */
const indexable = Boolean(process.env.NEXT_PUBLIC_SITE_URL);

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  robots: indexable ? undefined : { index: false, follow: false },
  title: {
    default: `${site.name} | AI-powered personal transformation`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  openGraph: {
    title: `${site.name}: turn imagination into experience`,
    description: site.description,
    url: origin,
    siteName: site.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name}: turn imagination into experience`,
    description: site.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`is-loading ${fontClass}`} suppressHydrationWarning>
      <body data-tone="azure">
        <noscript>
          <style>{`html.is-loading,html.is-loading body{overflow:auto}.intro{display:none!important}.hero-reveal,.hero-line>span{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <a
          href="#main"
          className="sr-only-focusable fixed left-4 top-4 z-[110] rounded-full bg-cobalt px-4 py-2 text-sm font-medium text-white"
        >
          Skip to content
        </a>
        <Atmosphere />
        <div aria-hidden className="grain-overlay" />
        <SmoothScroll />
        <Intro />
        {children}
        <Cursor />
        {/* Counts visits, without cookies. The script only exists on Vercel, and the admin has its own layout, so it isn't counted. */}
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  );
}
