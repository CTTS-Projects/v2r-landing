import type { LegalDoc } from "@/lib/content";
import { PageLink } from "./PageLink";
import { Shell } from "./Shell";

const LINK = "break-words font-medium text-cobalt underline decoration-line underline-offset-4 hover:decoration-cobalt";

/** A line of copy from content.ts, with [label](address) made into a link. */
function Copy({ children }: { children: string }) {
  // Splitting on both groups gives text, label, address, text, label, address, text…
  const parts = children.split(/\[([^\]]+)\]\(([^)]+)\)/);
  return parts.map((part, i) => {
    if (i % 3 === 0) return part;
    if (i % 3 === 2) return null;
    const href = parts[i + 1];
    return href.startsWith("/") ? (
      <PageLink key={i} href={href} className={LINK}>
        {part}
      </PageLink>
    ) : (
      <a key={i} href={href} className={LINK}>
        {part}
      </a>
    );
  });
}

/** The layout for privacy, terms and account deletion: a headline, then one ruled row per topic. */
export function LegalPage({ eyebrow, title, doc }: { eyebrow: string; title: React.ReactNode; doc: LegalDoc }) {
  return (
    <Shell>
      <article data-tone="white" className="container-x pb-28 pt-36 md:pb-40 md:pt-48">
        <header className="max-w-4xl">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="display mt-8 text-balance text-[clamp(3rem,7vw,7rem)] max-[359px]:text-[2.6rem]">{title}</h1>
          <p className="lede mt-8 max-w-xl">{doc.intro}</p>
          {doc.updated && <p className="mt-6 text-sm text-muted">Last updated {doc.updated}</p>}
        </header>

        <div className="mt-16 border-t border-line md:mt-24">
          {doc.sections.map((s) => (
            <section key={s.title} className="grid gap-4 border-b border-line py-10 md:grid-cols-12 md:gap-10 md:py-14">
              <h2 className="text-xl font-semibold tracking-[-0.02em] md:col-span-4 md:text-2xl">{s.title}</h2>
              <div className="max-w-2xl space-y-4 text-[17px] leading-relaxed text-muted md:col-span-8">
                {s.body?.map((t) => (
                  <p key={t}>
                    <Copy>{t}</Copy>
                  </p>
                ))}
                {s.steps && (
                  <ol className="space-y-5">
                    {s.steps.map((t, i) => (
                      <li key={t} className="grid grid-cols-[2.25rem_minmax(0,1fr)] items-baseline">
                        <span aria-hidden className="font-mono text-[12px] font-medium tracking-[0.14em] text-cornflower">
                          0{i + 1}
                        </span>
                        <p>
                          <Copy>{t}</Copy>
                        </p>
                      </li>
                    ))}
                  </ol>
                )}
                {s.list && (
                  <ul className="space-y-2">
                    {s.list.map((t) => (
                      <li key={t} className="relative pl-6 before:absolute before:left-0 before:top-[0.8em] before:h-px before:w-3 before:bg-cornflower">
                        <Copy>{t}</Copy>
                      </li>
                    ))}
                  </ul>
                )}
                {s.after?.map((t) => (
                  <p key={t}>
                    <Copy>{t}</Copy>
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </article>
    </Shell>
  );
}
