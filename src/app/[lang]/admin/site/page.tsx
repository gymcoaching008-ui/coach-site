import { Suspense } from "react";
import { Skeleton } from "@/components/skeleton";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/content/locales";
import { getDictionary, type Dictionary } from "../../dictionaries";
import { pageMeta } from "../../meta";
import { requireAdmin } from "@/lib/admin";
import { Badge, field, label } from "@/components/admin/ui";
import { SaveButton } from "@/components/admin/save-button";
import { ResultPhoto } from "@/components/admin/result-photo";
import { addFaq, addPlan, addResult, deleteFaq, deleteResult, saveFaq, savePlan, saveResult } from "@/lib/site-actions";

export const generateMetadata = ({ params }: PageProps<"/[lang]/admin/site">) =>
  pageMeta(params, (d) => d.site.title, "/admin/site");

export default async function SitePage({ params }: PageProps<"/[lang]/admin/site">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = await getDictionary(lang);
  return (
    <Suspense fallback={<Skeleton label={d.admin.loading} variant="form" />}>
      <Site lang={lang} d={d} />
    </Suspense>
  );
}

const card = "rounded-3xl border border-line bg-white/60 p-5 md:p-7";
const h2 = "text-2xl font-light tracking-[-0.02em]";
const check = "flex min-h-11 cursor-pointer items-center gap-3";
const del = "rounded-full px-4 py-2 text-sm text-mute transition-colors hover:bg-danger-soft hover:text-danger-deep";
const add = "min-h-11 rounded-full border border-dashed border-line px-5 text-[0.95rem] text-mute-deep transition-colors hover:border-pine hover:text-pine";

async function Site({ lang, d }: { lang: Locale; d: Dictionary }) {
  const { supabase } = await requireAdmin(lang);
  const t = d.site;
  const [{ data: plans }, { data: faq }, { data: results }] = await Promise.all([
    supabase.from("plans").select("id, name_en, name_el, months, price_cents, features_en, features_el, is_public, featured, sort").order("sort"),
    supabase.from("site_faq").select("id, sort, q_en, a_en, q_el, a_el, published").order("sort"),
    supabase.from("site_results").select("id, sort, name, detail_en, detail_el, quote_en, quote_el, before_path, after_path, consent, published").order("sort"),
  ]);
  const publicBase = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/site-media`;
  const ta = (name: string, text: string, value: string, rows = 3, max?: number) => (
    <div>
      <label className={label} htmlFor={name}>{text}</label>
      <textarea id={name} name={name.split("-")[0]} rows={rows} maxLength={max} defaultValue={value} className={`${field} resize-y leading-relaxed`} />
    </div>
  );

  return (
    <div className="flex flex-col gap-16">
      <header>
        <h1 className="text-[clamp(2.2rem,4.5vw,3.25rem)] leading-[1.05] font-light tracking-[-0.035em]">{t.title}</h1>
        <p className="mt-3 max-w-[60ch] text-mute">{t.lead}</p>
        <nav className="mt-6 flex flex-wrap gap-2 text-sm">
          {[["plans", t.plansTitle], ["faq", t.faqTitle], ["results", t.resultsTitle]].map(([id, text]) => (
            <a key={id} href={`#${id}`} className="rounded-full border border-line px-4 py-2 transition-colors hover:border-pine hover:text-pine">{text}</a>
          ))}
        </nav>
      </header>

      {/* Plans */}
      <section id="plans" className="flex scroll-mt-24 flex-col gap-5">
        <h2 className={h2}>{t.plansTitle}</h2>
        <p className="-mt-2 text-mute">{t.plansHint}</p>
        {(plans ?? []).map((p) => (
          <form key={p.id} action={savePlan} className={`${card} flex flex-col gap-4`}>
            <input type="hidden" name="id" value={p.id} />
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="text-lg font-medium">{lang === "el" ? p.name_el : p.name_en}</h3>
              {!p.is_public && <Badge tone="registered">{t.hidden}</Badge>}
              {p.featured && <Badge tone="active">{d.plans.featured}</Badge>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_6rem_8rem_5rem]">
              <div><label className={label} htmlFor={`ne-${p.id}`}>{t.nameEn}</label><input id={`ne-${p.id}`} name="name_en" required maxLength={60} defaultValue={p.name_en} className={field} /></div>
              <div><label className={label} htmlFor={`nl-${p.id}`}>{t.nameEl}</label><input id={`nl-${p.id}`} name="name_el" required maxLength={60} defaultValue={p.name_el} className={field} /></div>
              <div><label className={label} htmlFor={`m-${p.id}`}>{t.months}</label><input id={`m-${p.id}`} name="months" type="number" min={1} max={24} required defaultValue={p.months} className={`${field} tabular-nums`} /></div>
              <div><label className={label} htmlFor={`pr-${p.id}`}>{t.price}</label><input id={`pr-${p.id}`} name="price" inputMode="decimal" required defaultValue={p.price_cents / 100} className={`${field} tabular-nums`} /></div>
              <div><label className={label} htmlFor={`so-${p.id}`}>{t.order}</label><input id={`so-${p.id}`} name="sort" type="number" min={0} max={99} defaultValue={p.sort} className={`${field} tabular-nums`} /></div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {ta(`features_en-${p.id}`, t.featuresEn, ((p.features_en as string[]) ?? []).join("\n"), 4)}
              {ta(`features_el-${p.id}`, t.featuresEl, ((p.features_el as string[]) ?? []).join("\n"), 4)}
            </div>
            <div className="flex flex-wrap items-center gap-x-6">
              <label className={check}><input type="checkbox" name="is_public" defaultChecked={p.is_public} className="h-5 w-5 accent-pine" />{t.isPublic}</label>
              <label className={check}><input type="checkbox" name="featured" defaultChecked={p.featured} className="h-5 w-5 accent-pine" />{t.featured}</label>
              <SaveButton saved={d.admin.saved} label={t.savePlan} className="ml-auto" />
            </div>
          </form>
        ))}
        <form action={addPlan}><button type="submit" className={add}>{t.addPlan}</button></form>
      </section>

      {/* FAQ */}
      <section id="faq" className="flex scroll-mt-24 flex-col gap-4">
        <h2 className={h2}>{t.faqTitle}</h2>
        <p className="-mt-1 text-mute">{t.faqHint}</p>
        {(faq ?? []).map((f) => (
          <details key={f.id} className={`${card} group`} open={!f.q_en && !f.q_el}>
            <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-4 text-[1.05rem]">
              <span>{(lang === "el" ? f.q_el || f.q_en : f.q_en || f.q_el) || "—"}</span>
              {!f.published && <Badge tone="registered">{t.hidden}</Badge>}
            </summary>
            <form action={saveFaq} className="mt-5 flex flex-col gap-4">
              <input type="hidden" name="id" value={f.id} />
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-4">
                  <div><label className={label} htmlFor={`qe-${f.id}`}>{t.qEn}</label><input id={`qe-${f.id}`} name="q_en" maxLength={300} defaultValue={f.q_en} className={field} /></div>
                  {ta(`a_en-${f.id}`, t.aEn, f.a_en, 4, 3000)}
                </div>
                <div className="flex flex-col gap-4">
                  <div><label className={label} htmlFor={`ql-${f.id}`}>{t.qEl}</label><input id={`ql-${f.id}`} name="q_el" maxLength={300} defaultValue={f.q_el} className={field} /></div>
                  {ta(`a_el-${f.id}`, t.aEl, f.a_el, 4, 3000)}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <div className="flex items-center gap-2"><label htmlFor={`fs-${f.id}`} className="text-sm">{t.order}</label><input id={`fs-${f.id}`} name="sort" type="number" min={0} max={999} defaultValue={f.sort} className={`${field} w-20 tabular-nums`} /></div>
                <label className={check}><input type="checkbox" name="published" defaultChecked={f.published} className="h-5 w-5 accent-pine" />{t.show}</label>
                <SaveButton saved={d.admin.saved} label={t.saveFaq} className="ml-auto" />
              </div>
            </form>
            <form action={deleteFaq} className="mt-2 flex justify-end">
              <input type="hidden" name="id" value={f.id} />
              <button type="submit" className={del}>{t.delete}</button>
            </form>
          </details>
        ))}
        <form action={addFaq}><button type="submit" className={add}>{t.addFaq}</button></form>
      </section>

      {/* Results */}
      <section id="results" className="flex scroll-mt-24 flex-col gap-5">
        <h2 className={h2}>{t.resultsTitle}</h2>
        <p className="-mt-2 max-w-[70ch] text-mute">{t.resultsHint}</p>
        {(results ?? []).map((r) => (
          <div key={r.id} className={card}>
            <form action={saveResult} className="flex flex-col gap-5">
              <input type="hidden" name="id" value={r.id} />
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-lg font-medium">{r.name || "—"}</h3>
                <Badge tone={r.published ? "active" : "registered"}>{r.published ? t.live : t.draft}</Badge>
              </div>
              <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
                <div className="grid grid-cols-2 gap-4">
                  <ResultPhoto name="before_path" label={t.before} initialPath={r.before_path} publicBase={publicBase} t={t} />
                  <ResultPhoto name="after_path" label={t.after} initialPath={r.after_path} publicBase={publicBase} t={t} />
                </div>
                <div className="flex flex-col gap-4">
                  <div className="grid gap-4 sm:grid-cols-[1fr_6rem]">
                    <div><label className={label} htmlFor={`rn-${r.id}`}>{t.rName}</label><input id={`rn-${r.id}`} name="name" maxLength={80} defaultValue={r.name} className={field} /></div>
                    <div><label className={label} htmlFor={`rs-${r.id}`}>{t.order}</label><input id={`rs-${r.id}`} name="sort" type="number" min={0} max={999} defaultValue={r.sort} className={`${field} tabular-nums`} /></div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div><label className={label} htmlFor={`de-${r.id}`}>{t.detailEn}</label><input id={`de-${r.id}`} name="detail_en" maxLength={200} placeholder={t.detailPh} defaultValue={r.detail_en} className={field} /></div>
                    <div><label className={label} htmlFor={`dl-${r.id}`}>{t.detailEl}</label><input id={`dl-${r.id}`} name="detail_el" maxLength={200} defaultValue={r.detail_el} className={field} /></div>
                    {ta(`quote_en-${r.id}`, t.quoteEn, r.quote_en, 3, 1000)}
                    {ta(`quote_el-${r.id}`, t.quoteEl, r.quote_el, 3, 1000)}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <label className={check}><input type="checkbox" name="consent" defaultChecked={r.consent} className="h-5 w-5 accent-pine" />{t.consent}</label>
                <label className={check}><input type="checkbox" name="published" defaultChecked={r.published} className="h-5 w-5 accent-pine" />{t.publish}</label>
                <SaveButton saved={d.admin.saved} label={t.saveResult} className="ml-auto" />
              </div>
              <p className="-mt-3 text-sm text-mute">{t.publishNeedsConsent}</p>
            </form>
            <form action={deleteResult} className="mt-2 flex justify-end">
              <input type="hidden" name="id" value={r.id} />
              <button type="submit" className={del}>{t.delete}</button>
            </form>
          </div>
        ))}
        <form action={addResult}><button type="submit" className={add}>{t.addResult}</button></form>
      </section>
    </div>
  );
}
