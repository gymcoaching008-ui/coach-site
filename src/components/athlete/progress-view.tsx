import type { Locale } from "@/content/locales";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import type { CheckIn } from "@/lib/athlete";
import { WeightChart } from "./weight-chart";

// Shared by the athlete's Progress page and the coach's view of an athlete.
export function ProgressView({
  lang,
  d,
  items,
  pair,
  compact = false,
}: {
  lang: Locale;
  d: Dictionary;
  items: CheckIn[];
  pair: { date: string; url: string }[];
  compact?: boolean;
}) {
  const t = d.progress;
  const weights = items.filter((c) => c.weight_kg != null).map((c) => ({ date: c.checked_on, kg: Number(c.weight_kg) }));
  const fmtDay = (iso: string) => new Intl.DateTimeFormat(lang === "el" ? "el-GR" : "en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${iso}T12:00:00Z`));
  const fmtKg = (v: number) => new Intl.NumberFormat(lang === "el" ? "el-GR" : "en-GB", { maximumFractionDigits: 1 }).format(v);
  const change = weights.length >= 2 ? weights[weights.length - 1].kg - weights[0].kg : null;
  const measureKeys = Array.from(new Set(items.flatMap((c) => Object.keys(c.measurements ?? {}))));
  const ms = d.checkin.measurements as Record<string, string>;

  return (
    <div className={compact ? "" : "hero"}>
      {!compact && (
        <>
          <h1 className="text-[clamp(2.2rem,4.6vw,3.25rem)] leading-[1.05] font-light tracking-[-0.035em]">
            <span className="mask"><span style={{ animationDelay: "80ms" }}>{t.title}</span></span>
          </h1>
          <p className="fade mt-4 text-mute" style={{ animationDelay: "200ms" }}>{t.lead}</p>
        </>
      )}

      <section className={`fade rounded-3xl border border-line bg-white/60 p-6 md:p-8 ${compact ? "" : "mt-10"}`} style={{ animationDelay: "280ms" }}>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-lg font-medium">{t.weightTitle}</h2>
          {change !== null && (
            <p className="text-sm text-mute tabular-nums">
              {t.change.replace("{sign}", change > 0 ? "+" : change < 0 ? "−" : "").replace("{value}", fmtKg(Math.abs(change))).replace("{date}", fmtDay(weights[0].date))}
            </p>
          )}
        </div>
        <div className="mt-6">
          {weights.length === 0 ? (
            <p className="text-mute">{t.empty}</p>
          ) : (
            <>
              <WeightChart points={weights} lang={lang} label={t.weightTitle} />
              {weights.length === 1 && <p className="mt-2 text-sm text-mute">{t.oneMore}</p>}
            </>
          )}
        </div>
      </section>

      {items.length > 0 && (
        <section className="fade mt-6" style={{ animationDelay: "340ms" }}>
          <h2 className="text-lg font-medium">{t.table}</h2>
          <div className="mt-4 overflow-x-auto rounded-3xl border border-line bg-white/60">
            <table className="w-full min-w-[420px] text-left text-[0.95rem]">
              <thead className="border-b border-line text-sm text-mute">
                <tr>
                  <th scope="col" className="px-5 py-3 font-normal">{t.date}</th>
                  <th scope="col" className="px-5 py-3 text-right font-normal">{d.checkin.weight} (kg)</th>
                  {measureKeys.map((k) => (
                    <th key={k} scope="col" className="px-5 py-3 text-right font-normal">{ms[k] ?? k} (cm)</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {[...items].reverse().map((c) => (
                  <tr key={c.id}>
                    <td className="px-5 py-3 tabular-nums">{fmtDay(c.checked_on)}</td>
                    <td className="px-5 py-3 text-right tabular-nums">{c.weight_kg != null ? fmtKg(Number(c.weight_kg)) : "—"}</td>
                    {measureKeys.map((k) => (
                      <td key={k} className="px-5 py-3 text-right tabular-nums">{c.measurements?.[k] != null ? fmtKg(c.measurements[k]) : "—"}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="fade mt-10" style={{ animationDelay: "400ms" }}>
        <h2 className="text-lg font-medium">{t.photosTitle}</h2>
        {pair.length === 0 || !pair[0].url ? (
          <p className="mt-3 text-mute">{t.noPhotos}</p>
        ) : (
          <div className="mt-4 grid max-w-xl grid-cols-2 gap-3">
            {pair.map((p, i) => (
              <figure key={i}>
                <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-paper-deep">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.url && <img src={p.url} alt={`${i === 0 ? t.first : t.latest}, ${fmtDay(p.date)}`} className="h-full w-full object-cover" />}
                </div>
                <figcaption className="mt-2 text-sm text-mute">{pair.length === 1 ? fmtDay(p.date) : `${i === 0 ? t.first : t.latest} · ${fmtDay(p.date)}`}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
