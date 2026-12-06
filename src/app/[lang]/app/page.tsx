import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { hasLocale, type Locale } from "@/content/locales";
import { getDictionary, type Dictionary } from "../dictionaries";
import { pageMeta } from "../meta";
import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { quizSteps, answerLabel } from "@/content/quiz";
import { SignOutButton } from "@/components/sign-out-button";
import { AthleteShell } from "@/components/athlete/athlete-shell";

export const generateMetadata = ({ params }: PageProps<"/[lang]/app">) =>
  pageMeta(params, (d) => d.app.meta, "/app");

export default async function AccountPage({ params }: PageProps<"/[lang]/app">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = await getDictionary(lang);

  return (
    <section className="mx-auto min-h-[70dvh] max-w-[880px] px-6 pt-32 pb-24 md:px-8 md:pt-40">
      <Suspense fallback={<p className="text-mute">{d.app.loading}</p>}>
        <AccountHome lang={lang} d={d} />
      </Suspense>
    </section>
  );
}

async function AccountHome({ lang, d }: { lang: Locale; d: Dictionary }) {
  const profile = await getCurrentProfile(lang);
  if (profile.role === "admin") redirect(`/${lang}/admin`);
  if (profile.status === "registered") redirect(`/${lang}/app/quiz`);

  const t = d.app;
  const firstName = profile.full_name.split(" ")[0] || "";
  const fmt = (iso: string) =>
    new Intl.DateTimeFormat(lang === "el" ? "el-GR" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
  const planName = profile.plan_id ? (d.plans.items as Record<string, { name: string }>)[profile.plan_id]?.name ?? profile.plan_id : "";

  if (profile.status === "active" || profile.status === "expired") {
    return (
      <AthleteShell lang={lang} hello={t.hello.replace("{name}", firstName)} signOut={t.signOut} labels={d.appNav}>
        <div className="hero">
          {profile.status === "active" && <CheckInDue lang={lang} d={d} userId={profile.id} />}
          {profile.status === "expired" && (
            <StatusCard title={t.expiredTitle} text={t.expiredText}>
              <Link href={`/${lang}/contact`} className="btn mt-8 inline-flex min-h-12 items-center rounded-full bg-pine px-6 font-medium text-paper">
                {t.contact}
              </Link>
            </StatusCard>
          )}
          <ActiveHome lang={lang} d={d} userId={profile.id} planLine={profile.ends_on ? t.activeDates.replace("{plan}", planName).replace("{end}", fmt(profile.ends_on)) : ""} />
        </div>
      </AthleteShell>
    );
  }

  return (
    <div className="hero">
      <div className="fade flex flex-wrap items-center justify-between gap-4">
        <p className="text-mute">{t.hello.replace("{name}", firstName)}</p>
        <SignOutButton lang={lang} label={t.signOut} />
      </div>

      {profile.status === "pending" && <Waiting lang={lang} d={d} userId={profile.id} />}






    </div>
  );
}

function StatusCard({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="mt-10">
      <h1 className="text-[clamp(2.4rem,5vw,3.75rem)] leading-[1.05] font-light tracking-[-0.035em]">
        <span className="mask"><span style={{ animationDelay: "120ms" }}>{title}</span></span>
      </h1>
      <p className="fade mt-6 max-w-[56ch] text-lg leading-relaxed text-mute" style={{ animationDelay: "300ms" }}>{text}</p>
      <div className="fade" style={{ animationDelay: "400ms" }}>{children}</div>
    </div>
  );
}

async function Waiting({ lang, d, userId }: { lang: Locale; d: Dictionary; userId: string }) {
  const supabase = await createClient();
  const { data } = await supabase.from("quiz_submissions").select("answers").eq("user_id", userId).maybeSingle();
  const answers = (data?.answers ?? {}) as Record<string, string>;
  const yesNo = { yes: d.quiz.yes, no: d.quiz.no };

  return (
    <StatusCard title={d.app.waitingTitle} text={d.app.waitingText}>
      <NextSteps title={d.app.nextTitle} steps={d.app.nextSteps} current={1} />
      <div className="mt-14">
        <h2 className="text-xl font-medium">{d.app.answersTitle}</h2>
        <div className="mt-6 flex flex-col gap-8">
          {quizSteps.map((step) => {
            const rows = step.questions.filter((q) => answers[q.id]);
            if (!rows.length) return null;
            return (
              <section key={step.id}>
                <h3 className="text-sm text-mute">{step.title[lang]}</h3>
                <dl className="mt-2 border-t border-line">
                  {rows.map((q) => (
                    <div key={q.id} className="grid gap-1 border-b border-line py-3.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] sm:gap-6">
                      <dt className="text-mute-deep">{q.label[lang]}</dt>
                      <dd className="whitespace-pre-line">{answerLabel(q, answers[q.id], lang, yesNo)}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            );
          })}
        </div>
      </div>
    </StatusCard>
  );
}

function NextSteps({ title, steps, current }: { title: string; steps: string[]; current: number }) {
  return (
    <div className="mt-10 rounded-3xl border border-line bg-white/60 p-6">
      <h2 className="text-sm text-mute">{title}</h2>
      <ol className="mt-4 grid gap-3 sm:grid-cols-4 sm:gap-4">
        {steps.map((s, i) => {
          const done = i < current;
          const now = i === current;
          return (
            <li key={s} className="flex items-center gap-3 sm:flex-col sm:items-start" aria-current={now ? "step" : undefined}>
              <span
                className={`flex h-7 w-7 flex-none items-center justify-center rounded-full border text-xs tabular-nums ${
                  done ? "border-pine bg-pine text-paper" : now ? "border-pine text-pine" : "border-line text-mute"
                }`}
              >
                {done ? (
                  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 5.2l2 2L8 3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                ) : (
                  i + 1
                )}
              </span>
              <span className={`text-[0.95rem] ${now ? "font-medium" : done ? "text-ink" : "text-mute"}`}>{s}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

async function ActiveHome({ lang, d, userId, planLine }: { lang: Locale; d: Dictionary; userId: string; planLine: string }) {
  const t = d.app;
  const supabase = await createClient();
  // Row-level security only returns the athlete's own program, and only once published.
  const { data: program } = await supabase
    .from("programs")
    .select("training, nutrition, supplements, updated_at")
    .eq("user_id", userId)
    .maybeSingle();
  const text = (v: unknown) => ((v as { text?: string } | null)?.text ?? "").trim();

  if (!program) {
    return (
      <StatusCard title={t.activeTitle} text={t.activeText}>
        {planLine && <p className="mt-6 inline-flex rounded-full border border-line bg-white/70 px-4 py-2 text-sm">{planLine}</p>}
      </StatusCard>
    );
  }

  const sections = [
    { key: "training", title: t.training, body: text(program.training) },
    { key: "nutrition", title: t.nutrition, body: text(program.nutrition) },
    { key: "supplements", title: t.supplements, body: text(program.supplements) },
  ].filter((s) => s.body);
  const updated = new Intl.DateTimeFormat(lang === "el" ? "el-GR" : "en-GB", { day: "numeric", month: "long" }).format(new Date(program.updated_at));

  return (
    <div className="mt-10">
      <h1 className="text-[clamp(2.4rem,5vw,3.75rem)] leading-[1.05] font-light tracking-[-0.035em]">
        <span className="mask"><span style={{ animationDelay: "120ms" }}>{t.programTitle}</span></span>
      </h1>
      <div className="fade mt-5 flex flex-wrap items-center gap-3 text-sm" style={{ animationDelay: "280ms" }}>
        {planLine && <span className="rounded-full border border-line bg-white/70 px-4 py-2">{planLine}</span>}
        <span className="text-mute">{t.programUpdated.replace("{date}", updated)}</span>
      </div>
      <div className="fade mt-10 flex flex-col gap-5" style={{ animationDelay: "380ms" }}>
        {sections.map((s) => (
          <section key={s.key} className="rounded-3xl border border-line bg-white/70 p-6 md:p-8">
            <h2 className="text-xl font-medium">{s.title}</h2>
            <p className="mt-4 text-[1.0625rem] leading-relaxed whitespace-pre-line">{s.body}</p>
          </section>
        ))}
      </div>
      <p className="fade mt-8 text-mute" style={{ animationDelay: "440ms" }}>
        {t.questions}{" "}
        <Link href={`/${lang}/contact`} className="link text-ink">{d.app.contact}</Link>
      </p>
    </div>
  );
}

async function CheckInDue({ lang, d, userId }: { lang: Locale; d: Dictionary; userId: string }) {
  const t = d.checkin;
  const supabase = await createClient();
  const { data } = await supabase
    .from("check_ins")
    .select("checked_on, coach_reply, replied_at")
    .eq("user_id", userId)
    .order("checked_on", { ascending: false })
    .limit(1)
    .maybeSingle();
  const days = data ? Math.floor((Date.now() - new Date(`${data.checked_on}T12:00:00Z`).getTime()) / 86400000) : null;
  const due = days === null || days >= 6;
  const fmt = (iso: string) => new Intl.DateTimeFormat(lang === "el" ? "el-GR" : "en-GB", { day: "numeric", month: "long" }).format(new Date(`${iso}T12:00:00Z`));

  return (
    <div className="fade flex flex-col gap-4" style={{ animationDelay: "100ms" }}>
      {due ? (
        <div className="flex flex-col gap-4 rounded-3xl bg-pine p-6 text-paper sm:flex-row sm:items-center sm:justify-between md:p-7">
          <div>
            <p className="text-xl font-light tracking-[-0.01em]">{t.dueTitle}</p>
            <p className="mt-1 text-paper/80">{days === null ? t.dueFirst : t.dueText.replace("{days}", String(days))}</p>
          </div>
          <Link href={`/${lang}/app/check-ins`} className="btn btn-light inline-flex min-h-12 shrink-0 items-center self-start rounded-full bg-paper px-6 font-medium text-ink sm:self-auto">
            {t.dueButton}
          </Link>
        </div>
      ) : (
        <p className="rounded-2xl bg-[#e3eee6] px-5 py-3.5 text-pine">{t.doneThisWeek.replace("{date}", fmt(data!.checked_on))}</p>
      )}
      {data?.coach_reply && (
        <Link href={`/${lang}/app/check-ins`} className="group block rounded-3xl border border-line bg-white/60 p-6 transition-colors hover:border-pine">
          <p className="text-sm font-medium text-pine">{t.coachReply}</p>
          <p className="mt-1 line-clamp-3 whitespace-pre-line">{data.coach_reply}</p>
        </Link>
      )}
    </div>
  );
}
