import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { site } from "@/lib/content";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Cursor } from "@/components/Cursor";
import { Intro } from "@/components/Intro";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });
const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | AI-powered personal transformation`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  openGraph: {
    title: `${site.name}: turn imagination into experience`,
    description: site.description,
    url: site.url,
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
  themeColor: "#0c0b0a",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`is-loading ${geist.variable} ${geistMono.variable} ${instrument.variable}`} suppressHydrationWarning>
      <body data-tone="dark">
        <noscript>
          <style>{`html.is-loading,html.is-loading body{overflow:auto}.intro{display:none!important}.hero-reveal,.hero-line>span,.hero-aura{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <a
          href="#main"
          className="sr-only-focusable fixed left-4 top-4 z-[110] rounded-full bg-bone px-4 py-2 text-sm text-ink"
        >
          Skip to content
        </a>
        <SmoothScroll />
        <Intro />
        {children}
        <Cursor />
        <div aria-hidden className="grain-overlay" />
      </body>
    </html>
  );
}
