import type { Metadata } from "next";
import { ContourField } from "@/components/Engraved";
import { PageLink } from "@/components/PageLink";
import { Shell } from "@/components/Shell";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Shell>
      <section data-tone="white" className="relative flex min-h-[100svh] items-center overflow-hidden py-32">
        <ContourField className="left-1/2 top-1/2 size-[110vmax] -translate-x-1/2 -translate-y-1/2" />
        <div className="container-x relative flex flex-col items-center text-center">
          <h1 className="display text-[clamp(3rem,7vw,7rem)]">
            This page isn’t <em className="text-gradient">here.</em>
          </h1>
          <p className="lede mt-8">The link may be old, or the address may have a typo.</p>
          <PageLink href="/" className="btn btn-primary mt-10 px-7 py-4">
            Go to the home page
          </PageLink>
        </div>
      </section>
    </Shell>
  );
}
