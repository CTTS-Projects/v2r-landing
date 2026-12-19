import { audiences } from "@/lib/content";
import { ContourSphere } from "../Engraved";
import { Icon, type IconName } from "../Icon";
import { PageLink } from "../PageLink";
import { PillarList } from "../PillarList";
import { SectionHeader } from "../SectionHeader";

/** The audiences step down the palette, like a paint card. Each pair passes AA for small text. */
const STEPS = [
  "bg-[var(--color-ice)] text-midnight",
  "bg-[var(--color-powder)] text-midnight",
  "bg-[var(--color-sky)] text-midnight",
  "bg-[var(--color-cornflower)] text-white",
  "bg-[var(--color-cobalt)] text-white",
];

/** What V2R is made of and who it's for, by name. The detail is on the Platform page. */
export function Platform() {
  return (
    <section id="platform" data-tone="cobalt" className="relative py-28 md:py-36">
      <ContourSphere size="clamp(56px,6vw,96px)" depth={0.9} className="right-[7%] top-[3%] hidden md:block" />
      <div className="container-x relative">
        <SectionHeader
          eyebrow="The platform"
          title={
            <>
              Five disciplines. One ecosystem for <em className="text-gradient">becoming.</em>
            </>
          }
        />
        <div className="mt-14 md:mt-20">
          <PillarList />
        </div>

        <h3 className="label mt-20 md:mt-28">Built for</h3>
        <ul className="mt-5 grid overflow-hidden rounded-[24px] md:grid-cols-5">
          {audiences.map((a, i) => (
            <li key={a.id}>
              <PageLink
                href={`/platform#${a.id}`}
                className={`group flex h-full items-center gap-4 px-5 py-4 transition-[padding] duration-500 ease-[var(--ease-out-expo)] hover:pl-7 md:h-44 md:flex-col md:items-start md:justify-between md:px-6 md:py-6 ${STEPS[i]}`}
              >
                <Icon name={a.id as IconName} className="size-7 md:size-10" weight={1.8} />
                <span className="font-semibold leading-tight tracking-[-0.01em] md:text-lg">{a.label}</span>
              </PageLink>
            </li>
          ))}
        </ul>

        <PageLink href="/platform" className="btn btn-primary group mt-12">
          Explore the platform
          <svg aria-hidden viewBox="0 0 16 16" className="size-3.5 transition-transform duration-500 group-hover:translate-x-0.5">
            <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </PageLink>
      </div>
    </section>
  );
}
