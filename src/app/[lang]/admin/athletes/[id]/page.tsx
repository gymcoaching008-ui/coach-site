import Link from "next/link";
import { Skeleton } from "@/components/skeleton";
import { getPlanNames } from "@/lib/site-content";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/content/locales";
import { getDictionary, type Dictionary } from "../../../dictionaries";
import { requireAdmin, fmtDate, fmtMoney, today } from "@/lib/admin";
import { setStatus, toggleChecklist, recordPayment, copyProgram, replyCheckIn, saveNotes } from "@/lib/admin-actions";
import { quizSteps, answerLabel } from "@/content/quiz";
import { Badge, Panel, field, label } from "@/components/admin/ui";
import { SaveButton } from "@/components/admin/save-button";
import { signedPhotoUrls, type CheckIn } from "@/lib/athlete";
import { ProgressView } from "@/components/athlete/progress-view";
import { ProgramBuilder } from "@/components/admin/program-builder";
import { toProgram } from "@/content/program";

const TABS = ["overview", "answers", "payments", "program", "checkins", "notes"] as const;
type Tab = (typeof TABS)[number];

export default function AthletePage({ params, searchParams }: PageProps<"/[lang]/admin/athletes/[id]">) {
  return (
    <Suspense fallback={<Skeleton label="Φόρτωση… / Loading…" variant="profile" />}>
      <Athlete params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Athlete({ params, searchParams }: Pick<PageProps<"/[lang]/admin/athletes/[id]">, "params" | "searchParams">) {
  const { lang, id } = await params;
  if (!hasLocale(lang) || !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const sp = await searchParams;
  const tab: Tab = TABS.includes(sp.tab as Tab) ? (sp.tab as Tab) : "overview";
  const d = await getDictionary(lang);
  const { supabase } = await requireAdmin(lang);
  const t = d.admin.profile;

  const { data: p } = await supabase
    .from("profiles")
    .select("id, full_name, email, status, plan_id, starts_on, ends_on, locale, created_at, deletion_requested_at")
    .eq("id", id)
    .maybeSingle();
  if (!p) notFound();

  const status = p.status === "active" && p.ends_on && p.ends_on < today() ? "expired" : p.status;
  const planNames = await getPlanNames(lang);

  return (
    <div className="hero">
      <Link href={`/${lang}/admin/athletes`} className="link text-sm text-mute hover:text-ink">← {t.back}</Link>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <h1 className="text-[clamp(2.2rem,4.2vw,3.25rem)] leading-[1.05] font-light tracking-[-0.035em]">
          <span className="mask"><span style={{ animationDelay: "80ms" }}>{p.full_name || p.email}</span></span>
        </h1>
        <span className="fade" style={{ animationDelay: "220ms" }}>
          <Badge tone={status}>{d.admin.status[status as keyof typeof d.admin.status]}</Badge>
        </span>
      </div>
      <p className="fade mt-2 text-mute" style={{ animationDelay: "220ms" }}>
        {p.email}
        {p.plan_id && ` · ${planNames[p.plan_id] ?? p.plan_id}`}
        {p.ends_on && ` · ${fmtDate(lang, p.starts_on)} – ${fmtDate(lang, p.ends_on)}`}
      </p>

      {p.deletion_requested_at && (
        <p role="alert" className="fade mt-5 inline-flex rounded-2xl border border-danger-line bg-danger-soft px-4 py-3 text-[0.95rem] text-danger-deep" style={{ animationDelay: "250ms" }}>
          {d.adminExtra.deletionRequested.replace("{date}", fmtDate(lang, p.deletion_requested_at))}
        </p>
      )}

      <nav aria-label={t.tabs.overview} className="fade -mx-6 mt-8 overflow-x-auto px-6 md:mx-0 md:px-0" style={{ animationDelay: "300ms" }}>
        <ul className="flex min-w-max gap-2">
          {TABS.map((k) => (
            <li key={k}>
              <Link
                href={`?tab=${k}`}
                scroll={false}
                aria-current={tab === k ? "page" : undefined}
                className={`inline-flex min-h-10 items-center rounded-full border px-4 text-sm transition-colors ${
                  tab === k ? "border-pine bg-pine text-paper" : "border-line bg-white/70 hover:border-ink/40"
                }`}
              >
                {t.tabs[k]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="fade mt-8" style={{ animationDelay: "360ms" }}>
        {tab === "overview" && <OverviewTab lang={lang} d={d} p={p} status={status} supabase={supabase} />}
        {tab === "answers" && <AnswersTab lang={lang} d={d} id={id} supabase={supabase} />}
        {tab === "payments" && <PaymentsTab lang={lang} d={d} p={p} supabase={supabase} />}
        {tab === "program" && <ProgramTab lang={lang} d={d} id={id} supabase={supabase} />}
        {tab === "checkins" && <CheckInsTab lang={lang} d={d} id={id} supabase={supabase} />}
        {tab === "notes" && <NotesTab d={d} id={id} supabase={supabase} />}
      </div>
    </div>
  );
}

type SB = Awaited<ReturnType<typeof requireAdmin>>["supabase"];
type P = { id: string; full_name: string; email: string; status: string; plan_id: string | null; starts_on: string | null; ends_on: string | null; locale: string; created_at: string; deletion_requested_at: string | null };

async function OverviewTab({ lang, d, p, status, supabase }: { lang: Locale; d: Dictionary; p: P; status: string; supabase: SB }) {
  const t = d.admin.profile;
  const { data: admin } = await supabase.from("athlete_admin").select("checklist").eq("user_id", p.id).maybeSingle();
  const checklist = (admin?.checklist ?? {}) as Record<string, boolean>;
  const onboarding = ["call_done", "plan_agreed", "payment_received", "program_published", "first_checkin_reviewed"] as const;
  const renewal = ["reminder_sent", "renewed"] as const;
  const done = onboarding.filter((k) => checklist[k]).length;

  const { data: checks } = await supabase
    .from("check_ins")
    .select("id, checked_on, weight_kg, measurements, notes, photo_paths, coach_reply, replied_at")
    .eq("user_id", p.id)
    .order("checked_on");
  return (
    <div className="flex flex-col gap-5">
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
      <Panel title={`${t.checklistTitle}`} count={undefined}>
        <div className="mb-4 h-[3px] overflow-hidden rounded-full bg-paper-deep" aria-hidden="true">
          <div className="h-full origin-left rounded-full bg-pine transition-transform duration-700" style={{ transform: `scaleX(${done / onboarding.length})` }} />
        </div>
        <ul className="flex flex-col gap-1">
          {onboarding.map((k) => <CheckItem key={k} userId={p.id} k={k} label={t.checklist[k]} on={Boolean(checklist[k])} />)}
        </ul>
        <p className="mt-4 text-sm text-mute">{t.autoTicked}</p>
        {p.ends_on && (
          <>
            <h3 className="mt-7 text-base font-medium">{t.renewalTitle}</h3>
            <ul className="mt-2 flex flex-col gap-1">
              {renewal.map((k) => <CheckItem key={k} userId={p.id} k={k} label={t.checklist[k]} on={Boolean(checklist[k])} />)}
            </ul>
          </>
        )}
      </Panel>

      <div className="flex flex-col gap-5">
        <Panel title={t.tabs.overview}>
          <dl className="divide-y divide-line border-t border-line text-[0.95rem]">
            {[
              [t.email, p.email],
              [t.language, p.locale === "el" ? "Ελληνικά" : "English"],
              [t.joined, fmtDate(lang, p.created_at)],
              [t.plan, p.plan_id ? (await getPlanNames(lang))[p.plan_id] ?? p.plan_id : "—"],
              [t.period, p.ends_on ? `${fmtDate(lang, p.starts_on)} – ${fmtDate(lang, p.ends_on)}` : "—"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-3">
                <dt className="text-mute">{k}</dt>
                <dd className="text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </Panel>

        <Panel title={t.changeStatus}>
          <form action={setStatus} className="flex flex-wrap items-end gap-3">
            <input type="hidden" name="user_id" value={p.id} />
            <div className="min-w-48 flex-1">
              <label htmlFor="status" className={label}>{t.status}</label>
              <select id="status" name="status" defaultValue={status} className={field}>
                {(["registered", "pending", "active", "expired"] as const).map((s) => (
                  <option key={s} value={s}>{d.admin.status[s]}</option>
                ))}
              </select>
            </div>
            <SaveButton saved={d.admin.saved} label={t.saveStatus} variant="outline" />
          </form>
        </Panel>
      </div>
    </div>
    {(checks?.length ?? 0) > 0 && (
      <ProgressView lang={lang} d={d} items={(checks ?? []) as CheckIn[]} pair={[]} compact />
    )}
    </div>
  );
}

function CheckItem({ userId, k, label: text, on }: { userId: string; k: string; label: string; on: boolean }) {
  return (
    <li>
      <form action={toggleChecklist}>
        <input type="hidden" name="user_id" value={userId} />
        <input type="hidden" name="key" value={k} />
        <input type="hidden" name="value" value={on ? "false" : "true"} />
        <button type="submit" aria-pressed={on} className="group flex min-h-11 w-full items-center gap-3 rounded-xl px-2 text-left transition-colors hover:bg-paper-deep">
          <span className={`flex h-5 w-5 flex-none items-center justify-center rounded-full border transition-colors ${on ? "border-pine bg-pine" : "border-line bg-white"}`} aria-hidden="true">
            {on && (
              <svg width="10" height="10" viewBox="0 0 10 10"><path d="M2 5.2l2 2L8 3" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            )}
          </span>
          <span className={on ? "text-ink" : "text-mute-deep"}>{text}</span>
        </button>
      </form>
    </li>
  );
}

async function AnswersTab({ lang, d, id, supabase }: { lang: Locale; d: Dictionary; id: string; supabase: SB }) {
  const { data } = await supabase.from("quiz_submissions").select("answers, created_at").eq("user_id", id).maybeSingle();
  if (!data) return <p className="text-mute">{d.admin.profile.noAnswers}</p>;
  const answers = data.answers as Record<string, string>;
  const yesNo = { yes: d.quiz.yes, no: d.quiz.no };
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {quizSteps.map((step) => {
        const rows = step.questions.filter((q) => answers[q.id]);
        if (!rows.length) return null;
        return (
          <Panel key={step.id} title={step.title[lang]}>
            <dl className="divide-y divide-line border-t border-line">
              {rows.map((q) => {
                const flag = (q.id === "heart" || q.id === "chest_pain" || q.id === "pregnancy") && answers[q.id] === "yes";
                return (
                  <div key={q.id} className="grid gap-1 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] sm:gap-5">
                    <dt className="text-sm text-mute">{q.label[lang]}</dt>
                    <dd className={`text-[0.95rem] whitespace-pre-line ${flag ? "font-medium text-danger" : ""}`}>{answerLabel(q, answers[q.id], lang, yesNo)}</dd>
                  </div>
                );
              })}
            </dl>
          </Panel>
        );
      })}
    </div>
  );
}

async function PaymentsTab({ lang, d, p, supabase }: { lang: Locale; d: Dictionary; p: P; supabase: SB }) {
  const t = d.admin.profile;
  const [{ data: payments }, { data: plans }] = await Promise.all([
    supabase.from("payments").select("id, plan_id, amount_cents, paid_on, method, note").eq("user_id", p.id).order("paid_on", { ascending: false }),
    supabase.from("plans").select("id, months, price_cents, name_en, name_el").order("sort"),
  ]);
  const defaultPlan = plans?.find((x) => x.id === p.plan_id) ?? plans?.[0];
  const planName = (pid: string) => {
    const x = plans?.find((pl) => pl.id === pid);
    return x ? (lang === "el" ? x.name_el : x.name_en) : pid;
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
      <Panel title={t.recordPayment}>
        <form action={recordPayment} className="grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="user_id" value={p.id} />
          <div className="sm:col-span-2">
            <label htmlFor="plan_id" className={label}>{t.plan}</label>
            <select id="plan_id" name="plan_id" defaultValue={defaultPlan?.id} className={field}>
              {plans?.map((pl) => (
                <option key={pl.id} value={pl.id}>{lang === "el" ? pl.name_el : pl.name_en} · {fmtMoney(lang, pl.price_cents)}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="amount" className={label}>{t.amount}</label>
            <input id="amount" name="amount" inputMode="decimal" required defaultValue={defaultPlan ? String(defaultPlan.price_cents / 100) : ""} className={field} />
          </div>
          <div>
            <label htmlFor="paid_on" className={label}>{t.paidOn}</label>
            <input id="paid_on" name="paid_on" type="date" required defaultValue={today()} className={field} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="method" className={label}>{t.method}</label>
            <input id="method" name="method" placeholder={t.methodHint} className={field} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="note" className={label}>{t.note}</label>
            <input id="note" name="note" className={field} />
          </div>
          <p className="text-sm text-mute sm:col-span-2">{t.recordHint}</p>
          <div className="sm:col-span-2"><SaveButton saved={d.admin.saved} label={t.record} /></div>
        </form>
      </Panel>

      <Panel title={t.history} count={payments?.length ?? 0}>
        {!payments?.length ? (
          <p className="text-mute">{t.noPayments}</p>
        ) : (
          <ul className="divide-y divide-line border-t border-line">
            {payments.map((x) => (
              <li key={x.id} className="flex items-start justify-between gap-4 py-3.5">
                <div>
                  <p className="font-medium">{planName(x.plan_id)}</p>
                  <p className="text-sm text-mute">{[fmtDate(lang, x.paid_on), x.method, x.note].filter(Boolean).join(" · ")}</p>
                </div>
                <p className="tabular-nums">{fmtMoney(lang, x.amount_cents)}</p>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

async function ProgramTab({ lang, d, id, supabase }: { lang: Locale; d: Dictionary; id: string; supabase: SB }) {
  const b = d.builder;
  const [{ data }, { data: others }] = await Promise.all([
    supabase.from("programs").select("training, nutrition, supplements, published, updated_at").eq("user_id", id).maybeSingle(),
    supabase.from("programs").select("user_id, profiles!inner(full_name)").neq("user_id", id),
  ]);
  const sources = (others ?? [])
    .map((o) => ({ id: o.user_id as string, name: (o.profiles as unknown as { full_name: string }).full_name }))
    .sort((x, y) => x.name.localeCompare(y.name));
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-5">
        {sources.length > 0 ? (
          <form action={copyProgram} className="flex flex-wrap items-end gap-3">
            <input type="hidden" name="user_id" value={id} />
            <div>
              <label htmlFor="from_user" className={label}>{b.copyFrom}</label>
              <select id="from_user" name="from_user" required defaultValue="" className={`${field} min-w-[15rem]`}>
                <option value="" disabled>{b.copyChoose}</option>
                {sources.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </div>
            <SaveButton saved={d.admin.saved} label={b.copy} variant="outline" />
            <p className="basis-full text-sm text-mute">{b.copyHint}</p>
          </form>
        ) : <span />}
        {data && (
          <a href={`/api/program-pdf?lang=${lang}&user=${id}`} className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-[0.95rem] transition-colors hover:border-pine hover:text-pine">
            {b.downloadPdf}
          </a>
        )}
      </div>
      <ProgramBuilder key={data?.updated_at ?? "new"} b={b} saved={d.admin.saved} userId={id} initial={toProgram(data)} published={data?.published ?? false} />
    </div>
  );
}

async function CheckInsTab({ lang, d, id, supabase }: { lang: Locale; d: Dictionary; id: string; supabase: SB }) {
  const t = d.admin.profile;
  const { data } = await supabase
    .from("check_ins")
    .select("id, checked_on, weight_kg, measurements, notes, photo_paths, coach_reply, replied_at")
    .eq("user_id", id)
    .order("checked_on", { ascending: false });
  if (!data?.length) return <p className="text-mute">{t.noCheckins}</p>;
  const urls = await signedPhotoUrls(supabase, data.flatMap((c) => (c.photo_paths as string[]) ?? []));
  return (
    <ul className="flex flex-col gap-4">
      {data.map((c) => (
        <li key={c.id} className="rounded-3xl border border-line bg-white/60 p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <p className="text-lg font-medium">{fmtDate(lang, c.checked_on)}</p>
            {c.weight_kg != null && <p className="tabular-nums">{t.weight}: {String(c.weight_kg).replace(".", lang === "el" ? "," : ".")} kg</p>}
          </div>
          {Object.keys((c.measurements as Record<string, number>) ?? {}).length > 0 && (
            <p className="mt-2 text-sm text-mute">
              {Object.entries(c.measurements as Record<string, number>).map(([k, v]) => `${(d.checkin.measurements as Record<string, string>)[k] ?? k} ${Number(v).toLocaleString(lang === "el" ? "el-GR" : "en-GB")} cm`).join(" · ")}
            </p>
          )}
          {c.notes && <p className="mt-3 whitespace-pre-line text-mute-deep">{c.notes}</p>}
          {(c.photo_paths as string[])?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-3">
              {(c.photo_paths as string[]).map((ph) =>
                urls.get(ph) ? (
                  <a key={ph} href={urls.get(ph)} target="_blank" rel="noopener noreferrer" className="block h-40 w-30 overflow-hidden rounded-2xl bg-paper-deep">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={urls.get(ph)} alt={d.adminExtra.photos} className="h-full w-full object-cover transition-transform duration-500 hover:scale-105" />
                  </a>
                ) : null,
              )}
            </div>
          )}
          {c.coach_reply ? (
            <div className="mt-5 rounded-2xl bg-paper-deep p-4">
              <p className="text-sm text-mute">{t.replied.replace("{date}", fmtDate(lang, c.replied_at))}</p>
              <p className="mt-1 whitespace-pre-line">{c.coach_reply}</p>
            </div>
          ) : (
            <form action={replyCheckIn} className="mt-5 flex flex-col gap-3 border-t border-line pt-5">
              <input type="hidden" name="check_in_id" value={c.id} />
              <label htmlFor={`r-${c.id}`} className="text-sm font-medium">{t.reply}</label>
              <textarea id={`r-${c.id}`} name="reply" rows={3} required className={`${field} resize-y`} />
              <div><SaveButton saved={d.admin.saved} label={t.sendReply} /></div>
            </form>
          )}
        </li>
      ))}
    </ul>
  );
}

async function NotesTab({ d, id, supabase }: { d: Dictionary; id: string; supabase: SB }) {
  const t = d.admin.profile;
  const { data } = await supabase.from("athlete_admin").select("notes").eq("user_id", id).maybeSingle();
  return (
    <form action={saveNotes} className="flex max-w-3xl flex-col gap-4">
      <input type="hidden" name="user_id" value={id} />
      <p className="text-mute">{t.notesHint}</p>
      <textarea name="notes" aria-label={t.tabs.notes} rows={14} defaultValue={data?.notes ?? ""} className={`${field} resize-y leading-relaxed`} />
      <div><SaveButton saved={d.admin.saved} label={t.saveNotes} /></div>
    </form>
  );
}
