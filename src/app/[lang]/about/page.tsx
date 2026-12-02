import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale } from "@/content/locales";
import { getDictionary } from "../dictionaries";
import { pageMeta } from "../meta";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";

export const generateMetadata = ({ params }: PageProps<"/[lang]/about">) =>
  pageMeta(params, (d) => d.aboutPage.meta, "/about");

const wrap = "mx-auto max-w-[1200px] px-6 md:px-8";
const h2 = "text-[clamp(2.1rem,4vw,3.25rem)] font-light leading-[1.1] tracking-[-0.035em]";

export default async function About({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = (await getDictionary(lang)).aboutPage;

  return (
    <>
      <PageHeader title={t.title} lead={t.lead} />

      <section className={`${wrap} grid items-start gap-16 pb-24 md:pb-32 lg:grid-cols-[1fr_1.1fr]`}>
        <div className="hero">
          <div className="fade relative aspect-[4/5] overflow-hidden rounded-3xl bg-gradient-to-br from-[#e3e6df] to-[#d7dbd3]" style={{ animationDelay: "450ms" }}>
            <span className="absolute bottom-4 left-5 text-sm text-mute-deep">{t.photo}</span>
          </div>
        </div>
        <Reveal className="lg:pt-6">
          <h2 className={h2}><span className="mask"><span>{t.storyTitle}</span></span></h2>
          <div className="mt-8 flex flex-col gap-5">
            {t.story.map((para, i) => (
              <p key={i} className="fade max-w-[54ch] text-lg leading-relaxed text-mute" style={{ transitionDelay: `${120 + i * 100}ms` }}>
                {para}
              </p>
            ))}
          </div>
        </Reveal>
      </section>

      <Reveal as="section" className="bg-paper-deep">
        <div className={`${wrap} py-24 md:py-32`}>
          <h2 className={h2}><span className="mask"><span>{t.principlesTitle}</span></span></h2>
          <ul className="mt-14 grid gap-10 md:grid-cols-3">
            {t.principles.map((p, i) => (
              <li key={p.title} className="fade" style={{ transitionDelay: `${100 + i * 140}ms` }}>
                <div className="draw h-px bg-ink/25" style={{ transitionDelay: `${100 + i * 140}ms` }} />
                <h3 className="mt-6 text-xl font-medium tracking-[-0.01em]">{p.title}</h3>
                <p className="mt-3 max-w-[36ch] text-mute-deep">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>

      <Reveal as="section">
        <div className={`${wrap} grid items-start gap-12 py-24 md:py-32 lg:grid-cols-2`}>
          <h2 className={h2}><span className="mask"><span>{t.credentialsTitle}</span></span></h2>
          <div>
            <ul className="fade border-t border-line">
              {t.credentials.map((c) => (
                <li key={c} className="border-b border-line py-5 text-lg">{c}</li>
              ))}
            </ul>
            <Link
              href={`/${lang}/sign-up`}
              className="btn fade mt-12 inline-flex min-h-14 items-center gap-3.5 rounded-full bg-pine px-7 font-medium text-paper"
              style={{ transitionDelay: "200ms" }}
            >
              {t.cta}
              <span aria-hidden="true" className="ln block h-px w-4 bg-current" />
            </Link>
          </div>
        </div>
      </Reveal>
    </>
  );
}
