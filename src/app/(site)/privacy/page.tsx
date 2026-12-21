import type { Metadata } from "next";
import { Shell } from "@/components/Shell";
import { privacy, site } from "@/lib/content";

export const metadata: Metadata = {
  title: "Privacy",
  description: `How ${site.name} collects, uses and protects the details you give us.`,
};

/** Paragraph text, with the contact address made into a link. */
function Text({ children }: { children: string }) {
  const [before, after] = children.split(site.contactEmail);
  if (after === undefined) return <p>{children}</p>;
  return (
    <p>
      {before}
      <a href={`mailto:${site.contactEmail}`} className="font-medium text-cobalt underline decoration-line underline-offset-4 hover:decoration-cobalt">
        {site.contactEmail}
      </a>
      {after}
    </p>
  );
}

export default function PrivacyPage() {
  return (
    <Shell>
      <article data-tone="white" className="container-x pb-28 pt-36 md:pb-40 md:pt-48">
        <header className="max-w-4xl">
          <p className="eyebrow">Privacy</p>
          <h1 className="display mt-8 text-[clamp(3rem,7vw,7rem)]">
            Your details, <em className="text-gradient">handled with care.</em>
          </h1>
          <p className="lede mt-8 max-w-xl">{privacy.intro}</p>
          <p className="mt-6 text-sm text-muted">Last updated {privacy.updated}</p>
        </header>

        <div className="mt-16 border-t border-line md:mt-24">
          {privacy.sections.map((s) => (
            <section key={s.title} className="grid gap-4 border-b border-line py-10 md:grid-cols-12 md:gap-10 md:py-14">
              <h2 className="text-xl font-semibold tracking-[-0.02em] md:col-span-4 md:text-2xl">{s.title}</h2>
              <div className="max-w-2xl space-y-4 text-[17px] leading-relaxed text-muted md:col-span-8">
                {s.body.map((t) => (
                  <Text key={t}>{t}</Text>
                ))}
                {s.list && (
                  <ul className="space-y-2">
                    {s.list.map((t) => (
                      <li key={t} className="relative pl-6 before:absolute before:left-0 before:top-[0.8em] before:h-px before:w-3 before:bg-cornflower">
                        {t}
                      </li>
                    ))}
                  </ul>
                )}
                {s.after?.map((t) => (
                  <Text key={t}>{t}</Text>
                ))}
              </div>
            </section>
          ))}
        </div>
      </article>
    </Shell>
  );
}
