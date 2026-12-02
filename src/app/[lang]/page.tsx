import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/content/locales";
import { plans } from "@/content/site";
import { getDictionary, type Dictionary } from "./dictionaries";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = await getDictionary(lang);

  return (
    <>
      <Hero lang={lang} d={d} />
      <Approach d={d} />
      <HowItWorks d={d} />
      <Plans lang={lang} d={d} />
      <About d={d} />
      <Faq d={d} />
      <Closing lang={lang} d={d} />
    </>
  );
}

type P = { lang: Locale; d: Dictionary };

const wrap = "mx-auto max-w-6xl px-6 md:px-10";
const section = "border-t border-line py-24 md:py-32";
const h2 = "text-[clamp(2rem,4vw,3rem)] font-light leading-[1.1] tracking-[-0.025em] text-balance";

function Hero({ lang, d }: P) {
  return (
    <section className={`${wrap} pt-36 pb-20 md:pt-48 md:pb-28`}>
      <h1 className="max-w-[16ch] text-[clamp(2.75rem,7.2vw,6rem)] font-light leading-[1.02] tracking-[-0.035em] text-balance">
        {d.hero.title}
      </h1>

      <div className="mt-12 grid gap-10 md:mt-16 md:grid-cols-12 md:items-end">
        <p className="max-w-[42ch] text-lg text-mute md:col-span-6 md:text-xl md:leading-relaxed">{d.hero.lead}</p>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4 md:col-span-6 md:justify-end">
          <Link
            href={`/${lang}/sign-up`}
            className="rounded-full bg-pine px-7 py-3.5 font-medium text-paper transition-colors hover:bg-pine-deep"
          >
            {d.hero.primary}
          </Link>
          <a href="#plans" className="font-medium underline decoration-line decoration-1 underline-offset-[6px] hover:decoration-ink">
            {d.hero.secondary}
          </a>
        </div>
      </div>

      <WeekRuler d={d} />
    </section>
  );
}

// Signature element: twelve weeks as a hairline ruler that fills once.
function WeekRuler({ d }: { d: Dictionary }) {
  const weeks = Array.from({ length: 12 }, (_, i) => i);
  return (
    <figure className="mt-24 md:mt-32" aria-label={d.hero.rulerLabel}>
      <div className="relative h-10" aria-hidden="true">
        <div className="absolute inset-x-0 top-1/2 h-px bg-line" />
        <div className="ruler-fill absolute inset-x-0 top-1/2 h-px bg-ink" />
        {weeks.map((i) => (
          <span
            key={i}
            className={`absolute top-1/2 w-px -translate-y-1/2 bg-ink/40 ${i === 0 || i === 11 ? "h-6" : "h-2.5"}`}
            style={{ left: `${(i / 11) * 100}%` }}
          />
        ))}
        <span className="ruler-dot absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pine ring-4 ring-paper" />
      </div>
      <div className="mt-3 flex justify-between text-sm text-mute" aria-hidden="true">
        <span>{d.hero.rulerStart}</span>
        <span>{d.hero.rulerEnd}</span>
      </div>
      <figcaption className="mt-8 max-w-[40ch] text-mute">{d.hero.rulerCaption}</figcaption>
    </figure>
  );
}

function Approach({ d }: { d: Dictionary }) {
  return (
    <section id="approach" className={section}>
      <div className={`${wrap} grid gap-14 md:grid-cols-12`}>
        <h2 className={`${h2} max-w-[14ch] md:col-span-5`}>{d.approach.title}</h2>
        <dl className="md:col-span-7">
          {d.approach.items.map((item, i) => (
            <div key={item.title} className={`grid gap-2 py-7 sm:grid-cols-7 sm:gap-6 ${i > 0 ? "border-t border-line" : "sm:pt-1"}`}>
              <dt className="text-xl font-medium tracking-[-0.01em] sm:col-span-2">{item.title}</dt>
              <dd className="max-w-[46ch] text-mute sm:col-span-5">{item.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function HowItWorks({ d }: { d: Dictionary }) {
  return (
    <section className={`${section} bg-paper-deep`}>
      <div className={wrap}>
        <h2 className={h2}>{d.how.title}</h2>
        <ol className="mt-16 grid gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {d.how.steps.map((step, i) => (
            <li key={step.title}>
              <span className="block text-5xl font-extralight leading-none tracking-[-0.04em] text-pine" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="mt-6 border-t border-ink/20 pt-5 text-lg font-medium">{step.title}</h3>
              <p className="mt-2 max-w-[30ch] text-mute">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Plans({ lang, d }: P) {
  const t = d.plans;
  const fmt = new Intl.NumberFormat(lang === "el" ? "el-GR" : "en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  });

  return (
    <section id="plans" className={section}>
      <div className={wrap}>
        <div className="grid gap-6 md:grid-cols-12">
          <h2 className={`${h2} md:col-span-5`}>{t.title}</h2>
          <p className="max-w-[44ch] text-mute md:col-span-6 md:col-start-7 md:self-end">{t.lead}</p>
        </div>

        <ul className="mt-16 grid border-t border-line md:grid-cols-3">
          {plans.map((p, i) => {
            const item = t.items[p.id];
            return (
              <li
                key={p.id}
                className={`flex flex-col py-10 md:px-8 ${i > 0 ? "border-t border-line md:border-t-0 md:border-l" : "md:pl-0"} ${
                  i === plans.length - 1 ? "md:pr-0" : ""
                }`}
              >
                <h3 className="text-lg font-medium">{item.name}</h3>
                <p className="mt-6 text-5xl font-extralight leading-none tracking-[-0.04em]">{fmt.format(p.price)}</p>
                <p className="mt-2 text-sm text-mute">
                  {p.months > 1 ? t.perMonth.replace("{price}", fmt.format(Math.round(p.price / p.months))) : " "}
                </p>
                <ul className="mt-8 flex-1 space-y-3 text-mute">
                  {item.features.map((f) => (
                    <li key={f} className="flex gap-3">
                      <span className="mt-[0.7em] h-px w-3 shrink-0 bg-ink/40" aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/${lang}/sign-up?plan=${p.id}`}
                  aria-label={t.chooseLabel.replace("{name}", item.name)}
                  className="mt-10 self-start rounded-full border border-ink/25 px-6 py-2.5 font-medium transition-colors hover:border-pine hover:bg-pine hover:text-paper"
                >
                  {t.choose}
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 text-sm text-mute">{t.note}</p>
      </div>
    </section>
  );
}

function About({ d }: { d: Dictionary }) {
  const t = d.about;
  return (
    <section id="about" className={section}>
      <div className={`${wrap} grid gap-14 md:grid-cols-12 md:items-end`}>
        <div className="relative aspect-[4/5] bg-paper-deep md:col-span-5">
          <span className="absolute bottom-4 left-4 text-sm text-mute">{t.photo}</span>
        </div>
        <div className="md:col-span-6 md:col-start-7">
          <h2 className={h2}>{t.title}</h2>
          <p className="mt-6 max-w-[48ch] text-lg leading-relaxed text-mute">{t.text}</p>
        </div>
      </div>

      <div className={`${wrap} mt-24`}>
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h3 className="text-xl font-medium">{t.results}</h3>
          <p className="text-mute">{t.resultsText}</p>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="relative aspect-square bg-paper-deep">
              <span className="absolute bottom-3 left-3 text-sm text-mute">{t.resultSlot}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Faq({ d }: { d: Dictionary }) {
  return (
    <section id="faq" className={section}>
      <div className={`${wrap} grid gap-12 md:grid-cols-12`}>
        <h2 className={`${h2} md:col-span-5`}>{d.faq.title}</h2>
        <div className="border-t border-line md:col-span-7">
          {d.faq.items.map((item) => (
            <details key={item.q} className="group border-b border-line">
              <summary className="flex cursor-pointer items-center justify-between gap-6 py-6 text-lg">
                {item.q}
                <span
                  aria-hidden="true"
                  className="relative h-3.5 w-3.5 shrink-0 before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-ink after:absolute after:inset-y-0 after:left-1/2 after:w-px after:bg-ink after:transition-transform after:duration-300 group-open:after:scale-y-0"
                />
              </summary>
              <p className="max-w-[56ch] pb-7 text-mute">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Closing({ lang, d }: P) {
  return (
    <section className={section}>
      <div className={`${wrap} flex flex-col gap-10 md:flex-row md:items-end md:justify-between`}>
        <h2 className="max-w-[18ch] text-[clamp(2.25rem,5vw,4rem)] font-light leading-[1.05] tracking-[-0.03em] text-balance">
          {d.closing.title}
        </h2>
        <Link
          href={`/${lang}/sign-up`}
          className="self-start rounded-full bg-pine px-8 py-4 font-medium text-paper transition-colors hover:bg-pine-deep md:self-auto"
        >
          {d.closing.button}
        </Link>
      </div>
    </section>
  );
}
