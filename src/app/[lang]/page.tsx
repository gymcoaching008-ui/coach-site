import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/content/locales";
import { getFaq, getPlans } from "@/lib/site-content";
import { getDictionary, type Dictionary } from "./dictionaries";
import { Hero } from "@/components/hero";
import { Reveal } from "@/components/reveal";
import { Dial } from "@/components/dial";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = await getDictionary(lang);

  return (
    <>
      <Hero lang={lang} t={d.hero} />
      <Approach d={d} />
      <HowItWorks d={d} />
      <Plans lang={lang} d={d} />
      <About d={d} />
      <Faq lang={lang} d={d} />
      <Closing lang={lang} d={d} />
    </>
  );
}

type P = { lang: Locale; d: Dictionary };

const wrap = "mx-auto max-w-[1200px] px-6 md:px-8";
const pad = "py-24 md:py-32";
const h2 = "text-[clamp(2.1rem,4vw,3.25rem)] font-light leading-[1.1] tracking-[-0.035em]";
const delay = (ms: number) => ({ transitionDelay: `${ms}ms` });

function Approach({ d }: { d: Dictionary }) {
  const [first, ...rest] = d.approach.title.split(", ");
  return (
    <Reveal as="section" id="approach" className="border-t border-line">
      <div className={`${wrap} ${pad} grid items-start gap-16 lg:grid-cols-2`}>
        <h2 className={`${h2} max-w-[13ch] lg:sticky lg:top-36`}>
          <span className="mask"><span>{rest.length ? `${first},` : first}</span></span>
          {rest.length > 0 && (
            <span className="mask"><span style={delay(100)}>{rest.join(", ")}</span></span>
          )}
        </h2>
        <div className="flex flex-col">
          {d.approach.items.map((item, i) => (
            <div key={item.title} className="fade grid grid-cols-[3.5rem_1fr] gap-5 py-8" style={delay(150 + i * 150)}>
              <span className="pt-1.5 text-sm text-mute tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <div className="draw mb-7 h-px bg-line" style={delay(150 + i * 150)} />
                <h3 className="text-2xl font-normal tracking-[-0.02em]">{item.title}</h3>
                <p className="mt-3 max-w-[46ch] text-mute">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Reveal>
  );
}

function HowItWorks({ d }: { d: Dictionary }) {
  return (
    <Reveal as="section" className="bg-paper-deep">
      <div className={`${wrap} ${pad}`}>
        <h2 className={h2}><span className="mask"><span>{d.how.title}</span></span></h2>
        <ol className="mt-16 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {d.how.steps.map((step, i) => (
            <li key={step.title} className="fade" style={delay(100 + i * 150)}>
              <span
                aria-hidden="true"
                className="num block text-[5.5rem] leading-[0.9] font-extralight tracking-[-0.05em]"
                style={delay(500 + i * 150)}
              >
                {i + 1}
              </span>
              <div className="draw mt-7 h-px bg-ink/25" style={delay(100 + i * 150)} />
              <h3 className="mt-5 text-lg font-medium">{step.title}</h3>
              <p className="mt-2 max-w-[30ch] text-mute-deep">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </Reveal>
  );
}

async function Plans({ lang, d }: P) {
  const t = d.plans;
  const plans = await getPlans(lang);
  const fmt = new Intl.NumberFormat(lang === "el" ? "el-GR" : "en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  });

  return (
    <Reveal as="section" id="plans">
      <div className={`${wrap} ${pad}`}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className={h2}><span className="mask"><span>{t.title}</span></span></h2>
          <p className="fade max-w-[44ch] text-mute">{t.lead}</p>
        </div>

        <ul className="mt-16 grid gap-5 md:grid-cols-3">
          {plans.map((p, i) => {
            const item = p;
            return (
              <li key={p.id} className="fade" style={delay(100 + i * 120)}>
                <article className={`lift flex h-full flex-col rounded-3xl border p-9 ${p.featured ? "border-pine bg-pine text-paper shadow-[0_24px_60px_-28px_rgba(46,74,60,0.6)] md:-my-3 md:py-12" : "border-line"}`}>
                  <h3 className="flex flex-wrap items-center justify-between gap-3 text-lg font-medium">
                    {item.name}
                    {p.featured && <span className="rounded-full bg-paper px-3 py-1 text-xs font-medium text-pine">{t.featured}</span>}
                  </h3>
                  <p className="mt-7 text-6xl leading-none font-extralight tracking-[-0.05em]">{fmt.format(p.price)}</p>
                  <p className={`mt-2.5 min-h-5 text-sm ${p.featured ? "text-paper/75" : "text-mute"}`}>
                    {p.months > 1 ? t.perMonth.replace("{price}", fmt.format(Math.round(p.price / p.months))) : ""}
                  </p>
                  <ul className={`mt-8 flex flex-1 flex-col gap-3 border-t pt-6 ${p.featured ? "border-paper/20 text-paper/90" : "border-line-soft text-mute-deep"}`}>
                    {item.features.map((f) => (
                      <li key={f} className="flex items-baseline gap-3">
                        <span aria-hidden="true" className={`h-px w-3 flex-none -translate-y-1 ${p.featured ? "bg-paper" : "bg-pine"}`} />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/${lang}/sign-up?plan=${p.id}`}
                    aria-label={t.chooseLabel.replace("{name}", item.name)}
                    className={`btn mt-9 inline-flex min-h-12 items-center self-start rounded-full px-6 font-medium ${p.featured ? "bg-paper text-pine" : "border border-ink/20"}`}
                  >
                    {t.choose}
                  </Link>
                </article>
              </li>
            );
          })}
        </ul>
        <p className="mt-7 text-sm text-mute">{t.note}</p>

        <div className="fade mt-14 border-t border-line pt-10" style={delay(300)}>
          <h3 className="text-lg font-medium">{t.nextTitle}</h3>
          <ol className="mt-6 grid gap-6 md:grid-cols-3">
            {t.next.map((step, i) => (
              <li key={step} className="flex gap-4">
                <span aria-hidden="true" className="grid h-9 w-9 flex-none place-items-center rounded-full border border-pine text-sm text-pine tabular-nums">{i + 1}</span>
                <span className="pt-1.5 text-mute-deep">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Reveal>
  );
}

function About({ d }: { d: Dictionary }) {
  const t = d.about;
  return (
    <Reveal as="section" id="about" className="border-t border-line">
      <div className={`${wrap} ${pad} grid items-end gap-16 lg:grid-cols-2`}>
        <div className="fade relative aspect-[4/5] overflow-hidden rounded-3xl bg-gradient-to-br from-[#e3e6df] to-[#d7dbd3]">
          <span className="absolute bottom-4 left-5 text-sm text-mute-deep">{t.photo}</span>
        </div>
        <div>
          <h2 className={h2}><span className="mask"><span>{t.title}</span></span></h2>
          <p className="fade mt-7 max-w-[46ch] text-lg leading-relaxed text-mute md:text-[1.1875rem]" style={delay(150)}>
            {t.text}
          </p>
          <div className="fade mt-12 grid grid-cols-2 gap-3" style={delay(300)}>
            {[t.before, t.after].map((label, i) => (
              <div key={label} className={`relative aspect-square rounded-2xl ${i ? "bg-[#dfe3dc]" : "bg-paper-deep"}`}>
                <span className="absolute bottom-3 left-3.5 text-[13px] text-mute-deep">{label}</span>
              </div>
            ))}
          </div>
          <p className="fade mt-3.5 text-sm text-mute" style={delay(350)}>{t.resultsText}</p>
        </div>
      </div>
    </Reveal>
  );
}

async function Faq({ lang, d }: { lang: Locale; d: Dictionary }) {
  const items = await getFaq(lang);
  return (
    <Reveal as="section" id="faq" className="border-t border-line">
      <div className={`${wrap} ${pad} grid items-start gap-14 lg:grid-cols-2`}>
        <h2 className={h2}><span className="mask"><span>{d.faq.title}</span></span></h2>
        <div className="fade border-t border-line">
          {items.map((item) => (
            <details key={item.q} className="border-b border-line">
              <summary className="flex min-h-11 items-center justify-between gap-6 py-6 text-[1.1875rem]">
                {item.q}
                <svg className="pl flex-none" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M8 1v14M1 8h14" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              </summary>
              <p className="max-w-[54ch] pb-7 text-mute">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </Reveal>
  );
}

function Closing({ lang, d }: P) {
  return (
    <Reveal as="section" className="relative overflow-hidden bg-pine text-paper">
      <Dial
        tone="paper"
        className="absolute top-1/2 -right-44 h-[640px] w-[640px] -translate-y-1/2 opacity-20"
      />
      <div className={`${wrap} relative flex flex-wrap items-end justify-between gap-12 py-28 md:py-36`}>
        <h2 aria-label={d.closing.title} className="max-w-[17ch] text-[clamp(2.4rem,5.2vw,4.5rem)] leading-[1.04] font-light tracking-[-0.04em]">
          {d.closing.titleLines.map((line, i) => (
            <span key={i} className="mask" aria-hidden="true">
              <span style={delay(i * 120)}>{line}</span>
            </span>
          ))}
        </h2>
        <Link
          href={`/${lang}/sign-up`}
          className="btn btn-light fade inline-flex min-h-15 items-center gap-3.5 rounded-full bg-paper px-8 text-[1.0625rem] font-medium text-ink"
          style={delay(400)}
        >
          {d.closing.button}
          <span aria-hidden="true" className="ln block h-px w-4 bg-current" />
        </Link>
      </div>
    </Reveal>
  );
}
