import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/content/locales";
import { packages } from "@/content/site";
import { getDictionary, type Dictionary } from "./dictionaries";
import { Compare } from "@/components/compare";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = await getDictionary(lang);

  return (
    <>
      <Hero lang={lang} d={d} />
      <Credentials d={d} />
      <Included d={d} />
      <HowItWorks d={d} />
      <Results lang={lang} d={d} />
      <Packages lang={lang} d={d} />
      <Story lang={lang} d={d} />
      <Faq d={d} />
      <Closing lang={lang} d={d} />
    </>
  );
}

type P = { lang: Locale; d: Dictionary };

const wrap = "mx-auto max-w-7xl px-5 md:px-8";
const sectionTitle = "font-display text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.01em]";

function Hero({ lang, d }: P) {
  return (
    <section className="relative overflow-hidden bg-stage">
      <div aria-hidden="true" className="spotlight lights-up absolute inset-0" />
      <div className={`${wrap} relative grid gap-12 pt-28 pb-16 md:min-h-[min(92dvh,900px)] md:grid-cols-12 md:items-end md:pt-32 md:pb-20`}>
        <div className="md:col-span-7 md:pb-6">
          <p className="rise mb-6 inline-flex items-center gap-2 text-sm text-dust">
            <span className="h-2 w-2 rounded-full bg-bronze" aria-hidden="true" />
            {d.hero.spots}
          </p>
          <h1 className="rise font-display text-[clamp(4.1rem,11vw,10rem)] font-extrabold leading-[0.98] tracking-[-0.015em] text-balance">
            {d.hero.title}
          </h1>
          <p className="rise-late mt-8 max-w-[38ch] text-lg text-dust md:text-xl">{d.hero.lead}</p>
          <div className="rise-late mt-10 flex flex-wrap gap-4">
            <Link
              href={`/${lang}/sign-up`}
              className="rounded-sm bg-bronze px-6 py-3.5 font-semibold text-ink transition-colors hover:bg-bronze-bright"
            >
              {d.hero.primary}
            </Link>
            <a
              href="#packages"
              className="rounded-sm border border-chalk/30 px-6 py-3.5 font-semibold transition-colors hover:border-chalk"
            >
              {d.hero.secondary}
            </a>
          </div>
        </div>
        <div className="lights-up md:col-span-5">
          <div className="relative mx-auto aspect-[4/5] max-w-md overflow-hidden rounded-sm bg-gradient-to-b from-[#5a4635] to-stage-raised md:max-w-none">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-1/3"
              style={{ background: "radial-gradient(55% 45% at 50% 100%, rgb(236 196 150 / 0.28), transparent 70%)" }}
            />
            <span aria-hidden="true" className="absolute inset-5 border border-chalk/15" />
            <span className="absolute bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap text-sm text-dust">{d.hero.photo}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Credentials({ d }: { d: Dictionary }) {
  return (
    <section aria-label={d.credentials.label} className="border-y border-stage-line bg-stage">
      <dl className={`${wrap} grid grid-cols-2 gap-x-6 gap-y-10 py-12 md:grid-cols-4 md:py-14`}>
        {d.credentials.items.map((item) => (
          <div key={item.label} className="flex flex-col-reverse gap-2">
            <dt className="max-w-[20ch] text-dust">{item.label}</dt>
            <dd className="font-display text-6xl font-extrabold leading-none text-bronze md:text-7xl">{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Included({ d }: { d: Dictionary }) {
  return (
    <section className="bg-concrete text-ink">
      <div className={`${wrap} py-20 md:py-28`}>
        <div className="grid gap-6 md:grid-cols-12">
          <h2 className={`${sectionTitle} md:col-span-5`}>{d.included.title}</h2>
          <p className="max-w-[44ch] text-lg text-ink-soft md:col-span-6 md:col-start-7 md:self-end">{d.included.lead}</p>
        </div>
        <ul className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {d.included.items.map((item) => (
            <li key={item.title} className="border-t-2 border-ink pt-5">
              <h3 className="font-display text-3xl font-semibold leading-tight">{item.title}</h3>
              <p className="mt-3 max-w-[40ch] text-ink-soft">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function HowItWorks({ d }: { d: Dictionary }) {
  return (
    <section className="border-t border-concrete-line bg-concrete text-ink">
      <div className={`${wrap} py-20 md:py-28`}>
        <h2 className={sectionTitle}>{d.how.title}</h2>
        <ol className="mt-14 grid gap-10 md:grid-cols-5 md:gap-6">
          {d.how.steps.map((step, i) => (
            <li key={step.title} className="relative grid grid-cols-[3.5rem_1fr] gap-x-4 md:block">
              <span className="font-display text-5xl font-extrabold leading-none text-bronze md:text-6xl" aria-hidden="true">
                {i + 1}
              </span>
              <div className="md:mt-5 md:border-t md:border-ink/25 md:pt-5">
                <h3 className="text-lg font-semibold leading-snug">{step.title}</h3>
                <p className="mt-2 text-ink-soft">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Results({ lang, d }: P) {
  return (
    <section className="bg-stage">
      <div className={`${wrap} py-20 md:py-28`}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className={sectionTitle}>{d.results.title}</h2>
            <p className="mt-4 text-lg text-dust">{d.results.lead}</p>
          </div>
          <Link href={`/${lang}/results`} className="border-b border-bronze pb-1 font-semibold text-bronze hover:text-bronze-bright">
            {d.results.all}
          </Link>
        </div>
        <div className="-mx-5 mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-8 sm:overflow-visible sm:px-0 lg:grid-cols-3">
          {d.results.items.map((item, i) => (
            <Compare
              key={item.caption}
              before={d.results.before}
              after={d.results.after}
              label={d.results.sliderLabel}
              caption={item.caption}
              tone={i * 4}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function Packages({ lang, d }: P) {
  const t = d.packages;
  const fmt = new Intl.NumberFormat(lang === "el" ? "el-GR" : "en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  });

  return (
    <section id="packages" className="bg-concrete text-ink">
      <div className={`${wrap} py-20 md:py-28`}>
        <div className="grid gap-6 md:grid-cols-12">
          <h2 className={`${sectionTitle} md:col-span-5`}>{t.title}</h2>
          <p className="max-w-[44ch] text-lg text-ink-soft md:col-span-6 md:col-start-7 md:self-end">{t.lead}</p>
        </div>

        {t.groups.map((group) => (
          <div key={group.id} className="mt-16">
            <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-b-2 border-ink pb-4">
              <h3 className="font-display text-4xl font-extrabold">{group.title}</h3>
              <p className="max-w-[48ch] text-ink-soft">{group.text}</p>
            </div>

            <div role="table" aria-label={group.title}>
              <div role="row" className="hidden grid-cols-12 gap-4 border-b border-concrete-line py-3 text-sm text-ink-soft md:grid">
                <span role="columnheader" className="col-span-3">{t.columns.package}</span>
                <span role="columnheader" className="col-span-2">{t.columns.duration}</span>
                <span role="columnheader" className="col-span-2">{t.columns.checkIns}</span>
                <span role="columnheader" className="col-span-2">{t.columns.calls}</span>
                <span role="columnheader" className="col-span-1 text-right">{t.columns.price}</span>
                <span className="col-span-2" />
              </div>

              {packages
                .filter((p) => p.group === group.id)
                .map((p) => {
                  const item = t.items[p.id];
                  return (
                    <div
                      key={p.id}
                      role="row"
                      className="grid grid-cols-2 items-center gap-x-4 gap-y-1 border-b border-concrete-line py-6 md:grid-cols-12 md:py-5"
                    >
                      <span role="cell" className="order-1 font-display text-3xl font-semibold leading-none md:order-none md:col-span-3">
                        {item.name}
                      </span>
                      <span role="cell" className="order-3 col-span-2 text-ink-soft md:order-none md:col-span-2 md:text-ink">
                        {p.months} {p.months === 1 ? t.month : t.months}
                      </span>
                      <span role="cell" className="order-3 col-span-2 text-ink-soft md:order-none md:col-span-2 md:text-ink">
                        <span className="md:hidden">{t.columns.checkIns}: </span>
                        {item.checkIns}
                      </span>
                      <span role="cell" className="order-3 col-span-2 text-ink-soft md:order-none md:col-span-2 md:text-ink">
                        <span className="md:hidden">{t.columns.calls}: </span>
                        {item.calls}
                      </span>
                      <span role="cell" className="order-2 text-right font-display text-3xl font-extrabold md:order-none md:col-span-1 md:text-2xl">
                        {fmt.format(p.price)}
                      </span>
                      <span role="cell" className="order-4 col-span-2 pt-2 md:order-none md:col-span-2 md:pt-0 md:text-right">
                        <Link
                          href={`/${lang}/sign-up?package=${p.id}`}
                          aria-label={t.chooseLabel.replace("{name}", item.name)}
                          className="block rounded-sm bg-ink px-5 py-2.5 text-center font-semibold text-chalk md:inline-block transition-colors hover:bg-stage-raised"
                        >
                          {t.choose}
                        </Link>
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>
        ))}

        <p className="mt-8 text-sm text-ink-soft">{t.note}</p>
      </div>
    </section>
  );
}

function Story({ lang, d }: P) {
  return (
    <section className="bg-stage">
      <div className={`${wrap} grid gap-10 py-20 md:grid-cols-12 md:py-32`}>
        <blockquote className="md:col-span-8">
          <p className="font-display text-[clamp(2rem,4.4vw,3.6rem)] font-semibold leading-[1.08] text-balance">
            {lang === "el" ? `«${d.story.quote}»` : `“${d.story.quote}”`}
          </p>
        </blockquote>
        <div className="md:col-span-4 md:self-end">
          <p className="max-w-[40ch] text-dust">{d.story.text}</p>
          <Link
            href={`/${lang}/story`}
            className="mt-6 inline-block border-b border-bronze pb-1 font-semibold text-bronze hover:text-bronze-bright"
          >
            {d.story.link}
          </Link>
        </div>
      </div>
    </section>
  );
}

function Faq({ d }: { d: Dictionary }) {
  return (
    <section className="bg-concrete text-ink">
      <div className={`${wrap} grid gap-10 py-20 md:grid-cols-12 md:py-28`}>
        <h2 className={`${sectionTitle} md:col-span-4`}>{d.faq.title}</h2>
        <div className="md:col-span-8">
          {d.faq.items.map((item) => (
            <details key={item.q} className="group border-b border-concrete-line">
              <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-lg font-semibold">
                {item.q}
                <span
                  aria-hidden="true"
                  className="relative h-4 w-4 shrink-0 before:absolute before:inset-x-0 before:top-1/2 before:h-0.5 before:-translate-y-1/2 before:bg-ink after:absolute after:inset-y-0 after:left-1/2 after:w-0.5 after:-translate-x-1/2 after:bg-ink after:transition-transform group-open:after:scale-y-0"
                />
              </summary>
              <p className="max-w-[60ch] pb-6 text-ink-soft">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Closing({ lang, d }: P) {
  return (
    <section className="relative overflow-hidden bg-stage">
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: "radial-gradient(50% 70% at 20% 0%, rgb(236 196 150 / 0.18), transparent 70%)" }}
      />
      <div className={`${wrap} relative py-24 md:py-36`}>
        <h2 className="max-w-[14ch] font-display text-[clamp(3rem,8vw,7rem)] font-extrabold leading-[0.9] text-balance">
          {d.closing.title}
        </h2>
        <p className="mt-8 max-w-[46ch] text-lg text-dust">{d.closing.text}</p>
        <Link
          href={`/${lang}/sign-up`}
          className="mt-10 inline-block rounded-sm bg-bronze px-7 py-4 font-semibold text-ink transition-colors hover:bg-bronze-bright"
        >
          {d.closing.button}
        </Link>
      </div>
    </section>
  );
}
