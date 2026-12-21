import type { Metadata } from "next";
import { Closing } from "@/components/Closing";
import { PageHero } from "@/components/PageHero";
import { PillarList } from "@/components/PillarList";
import { Shell } from "@/components/Shell";
import { Audiences } from "@/components/sections/Audiences";
import { pagePhotos } from "@/lib/content";

export const metadata: Metadata = {
  title: "Platform",
  description: "Personalised AI coaching, immersive visualisation, habit transformation, leadership development and enterprise learning, and who each is for.",
};

export default function PlatformPage() {
  return (
    <Shell>
      <PageHero
        eyebrow="The platform"
        title={
          <>
            One ecosystem for <em className="text-gradient">becoming.</em>
          </>
        }
        lede="Coaching, immersive visualisation and habit science that work together, for one person or a whole organisation."
        photo={pagePhotos.platform}
      />
      <section aria-label="The five disciplines" data-tone="cobalt" className="container-x pb-10">
        <PillarList detailed />
      </section>
      <Audiences />
      <Closing />
    </Shell>
  );
}
