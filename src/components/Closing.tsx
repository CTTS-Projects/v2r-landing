import { ContourField } from "./Engraved";
import { PageLink } from "./PageLink";

/** The last thing on every page after the home page: one line and one button. */
export function Closing() {
  return (
    <section aria-label="Join the waitlist" data-tone="white" className="relative mt-28 overflow-hidden bg-ice/60 py-28 md:mt-40 md:py-36">
      <ContourField className="left-1/2 top-1/2 size-[110vmax] -translate-x-1/2 -translate-y-1/2" />
      <div className="container-x relative flex flex-col items-center gap-10 text-center">
        <p className="h2 max-w-[14ch]">
          Step inside your own <em className="text-gradient">vision.</em>
        </p>
        <PageLink href="/#waitlist" className="btn btn-primary px-7 py-4">
          Join the waitlist
        </PageLink>
      </div>
    </section>
  );
}
