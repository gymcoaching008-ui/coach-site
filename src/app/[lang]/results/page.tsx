import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale } from "@/content/locales";
import { getDictionary } from "../dictionaries";
import { pageMeta } from "../meta";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { getResults } from "@/lib/site-content";

export const generateMetadata = ({ params }: PageProps<"/[lang]/results">) =>
  pageMeta(params, (d) => d.resultsPage.meta, "/results");

const wrap = "mx-auto max-w-[1200px] px-6 md:px-8";

export default async function Results({ params }: PageProps<"/[lang]/results">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = (await getDictionary(lang)).resultsPage;
  // Until the coach publishes real results, the page keeps its placeholders.
  const real = await getResults(lang);
  const items = real.length ? real : t.items.map((i) => ({ ...i, before: null as string | null, after: null as string | null }));

  return (
    <>
      <PageHeader title={t.title} lead={t.lead} />

      <section className={`${wrap} pb-24 md:pb-32`}>
        <ul className="grid gap-x-8 gap-y-16 md:grid-cols-2">
          {items.map((item, i) => (
            <Reveal as="li" key={i}>
              <figure className="fade" style={{ transitionDelay: `${(i % 2) * 120}ms` }}>
                <div className="grid grid-cols-2 gap-2">
                  {[t.before, t.after].map((label, j) => (
                    <div
                      key={label}
                      className={`relative aspect-[4/5] overflow-hidden ${j ? "rounded-r-3xl bg-[#dfe3dc]" : "rounded-l-3xl bg-paper-deep"}`}
                    >
                      {(j ? item.after : item.before) && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={(j ? item.after : item.before)!} alt={`${item.name}: ${label}`} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                      )}
                      <span className="absolute bottom-3 left-4 rounded-full bg-paper/80 px-2.5 py-1 text-xs text-mute-deep">{label}</span>
                    </div>
                  ))}
                </div>
                <figcaption className="mt-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <p className="text-lg font-medium">{item.name}</p>
                    <p className="text-sm text-mute">{item.detail}</p>
                  </div>
                  <blockquote className="mt-3 max-w-[48ch] text-mute">{item.quote}</blockquote>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </section>

      <Reveal as="section" className="border-t border-line">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-8 py-20 md:py-24`}>
          <h2 className="text-[clamp(2rem,3.6vw,3rem)] font-light tracking-[-0.035em]">
            <span className="mask"><span>{t.cta}</span></span>
          </h2>
          <Link
            href={`/${lang}/sign-up`}
            className="btn fade inline-flex min-h-14 items-center gap-3.5 rounded-full bg-pine px-8 font-medium text-paper"
          >
            {t.ctaButton}
            <span aria-hidden="true" className="ln block h-px w-4 bg-current" />
          </Link>
        </div>
      </Reveal>
    </>
  );
}
