import type { Metadata } from "next";
import { Closing } from "@/components/Closing";
import { PageHero } from "@/components/PageHero";
import { Shell } from "@/components/Shell";
import { Purpose } from "@/components/sections/Purpose";
import { future, pagePhotos, vision } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description: vision.statement,
};

/** One entry per photographer. */
const credits = [...new Map([...future.shots, ...Object.values(pagePhotos)].map((s) => [s.credit.name, s.credit])).values()];

export default function AboutPage() {
  return (
    <Shell>
      <PageHero eyebrow="Our vision" title={vision.statement} photo={pagePhotos.about} long />
      <Purpose />
      <Closing />
      <p className="container-x py-8 text-xs leading-relaxed text-muted">
        Photography on this site, from Unsplash:{" "}
        {credits.map((c, i) => (
          <span key={c.url}>
            <a href={c.url} target="_blank" rel="noopener noreferrer" className="underline decoration-line underline-offset-4 hover:text-cornflower">
              {c.name}
            </a>
            {i < credits.length - 1 ? ", " : "."}
          </span>
        ))}
      </p>
    </Shell>
  );
}
