import Link from "next/link";
import { Skeleton } from "@/components/skeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/content/locales";
import { getDictionary, type Dictionary } from "../../dictionaries";
import { pageMeta } from "../../meta";
import { requireAdmin, fmtDate } from "@/lib/admin";
import { updateLead } from "@/lib/admin-actions";
import { quizSteps, answerLabel } from "@/content/quiz";
import { Badge, field } from "@/components/admin/ui";
import { SaveButton } from "@/components/admin/save-button";

export const generateMetadata = ({ params }: PageProps<"/[lang]/admin/leads">) =>
  pageMeta(params, (d) => d.admin.leads.title, "/admin/leads");

export default async function LeadsPage({ params }: PageProps<"/[lang]/admin/leads">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = await getDictionary(lang);
  return (
    <Suspense fallback={<Skeleton label={d.admin.loading} variant="list" />}>
      <Leads lang={lang} d={d} />
    </Suspense>
  );
}

const qs = quizSteps.flatMap((s) => s.questions);
const goalQ = qs.find((q) => q.id === "goal")!;
const planQ = qs.find((q) => q.id === "plan")!;
const ORDER = { new: 0, contacted: 1, client: 2, declined: 3 } as const;

async function Leads({ lang, d }: { lang: Locale; d: Dictionary }) {
  const { supabase } = await requireAdmin(lang);
  const t = d.admin.leads;
  const { data } = await supabase
    .from("quiz_submissions")
    .select("id, user_id, created_at, answers, lead_notes(lead_status, notes), profiles(full_name, email)")
    .order("created_at", { ascending: false });

  const rows = (data ?? [])
    .map((r) => {
      const ln = Array.isArray(r.lead_notes) ? r.lead_notes[0] : r.lead_notes;
      const p = Array.isArray(r.profiles) ? r.profiles[0] : r.profiles;
      return { ...r, status: (ln?.lead_status ?? "new") as keyof typeof ORDER, notes: ln?.notes ?? "", name: p?.full_name ?? "", email: p?.email ?? "" };
    })
    .sort((a, b) => ORDER[a.status] - ORDER[b.status]);
  const yesNo = { yes: d.quiz.yes, no: d.quiz.no };

  return (
    <div className="hero">
      <h1 className="text-[clamp(2.4rem,4.6vw,3.5rem)] leading-[1.05] font-light tracking-[-0.035em]">
        <span className="mask"><span style={{ animationDelay: "80ms" }}>{t.title}</span></span>
      </h1>
      <p className="fade mt-4 max-w-[60ch] text-mute" style={{ animationDelay: "200ms" }}>{t.lead}</p>

      {rows.length === 0 ? (
        <p className="fade mt-10 text-mute" style={{ animationDelay: "300ms" }}>{t.empty}</p>
      ) : (
        <ul className="fade mt-10 flex flex-col gap-4" style={{ animationDelay: "300ms" }}>
          {rows.map((r) => {
            const a = r.answers as Record<string, string>;
            return (
              <li key={r.id} className="rounded-3xl border border-line bg-white/60 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="text-lg font-medium">{r.name}</p>
                      <Badge tone={r.status}>{d.admin.leadStatus[r.status]}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-mute">{r.email}{a.contact ? ` · ${a.contact}` : ""}</p>
                    <ContactLinks contact={a.contact} email={r.email} labels={{ call: d.admin.call, message: d.admin.message }} />
                  </div>
                  <Link href={`/${lang}/admin/athletes/${r.user_id}?tab=answers`} className="link text-[0.95rem] text-pine">
                    {t.open}
                  </Link>
                </div>

                <dl className="mt-4 grid gap-x-8 gap-y-2 text-[0.95rem] sm:grid-cols-3">
                  <div><dt className="text-sm text-mute">{t.goal}</dt><dd>{answerLabel(goalQ, a.goal, lang, yesNo)}</dd></div>
                  <div><dt className="text-sm text-mute">{t.plan}</dt><dd>{answerLabel(planQ, a.plan, lang, yesNo) || "—"}</dd></div>
                  <div><dt className="text-sm text-mute">{t.date}</dt><dd>{fmtDate(lang, r.created_at)}</dd></div>
                </dl>

                <form action={updateLead} className="mt-5 grid gap-3 border-t border-line pt-5 md:grid-cols-[12rem_1fr_auto] md:items-end">
                  <input type="hidden" name="submission_id" value={r.id} />
                  <div>
                    <label htmlFor={`st-${r.id}`} className="mb-1.5 block text-sm font-medium">{t.status}</label>
                    <select id={`st-${r.id}`} name="lead_status" defaultValue={r.status} className={field}>
                      {(Object.keys(ORDER) as (keyof typeof ORDER)[]).map((k) => (
                        <option key={k} value={k}>{d.admin.leadStatus[k]}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor={`nt-${r.id}`} className="mb-1.5 block text-sm font-medium">{t.notes}</label>
                    <input id={`nt-${r.id}`} name="notes" defaultValue={r.notes} className={field} />
                  </div>
                  <SaveButton saved={d.admin.saved} label={t.save} variant="outline" />
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// One-tap ways to reach a lead: a phone number gets Call and WhatsApp,
// an @handle gets Instagram, and email is always there.
function ContactLinks({ contact, email, labels }: { contact?: string; email: string; labels: { call: string; message: string } }) {
  const c = (contact ?? "").trim();
  const digits = c.replace(/[^\d+]/g, "");
  const isPhone = digits.replace("+", "").length >= 8;
  const handle = c.startsWith("@") ? c.slice(1).replace(/[^\w.]/g, "") : "";
  const intl = digits.startsWith("+") ? digits.slice(1) : digits.startsWith("00") ? digits.slice(2) : digits.length === 10 ? `30${digits}` : digits;
  const pill = "inline-flex min-h-9 items-center rounded-full border border-line bg-white px-3.5 text-sm hover:border-pine hover:text-pine";
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {isPhone && <a className={pill} href={`tel:${digits}`}>{labels.call}</a>}
      {isPhone && <a className={pill} href={`https://wa.me/${intl}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
      {handle && <a className={pill} href={`https://instagram.com/${handle}`} target="_blank" rel="noopener noreferrer">Instagram</a>}
      <a className={pill} href={`mailto:${email}`}>Email</a>
    </div>
  );
}
