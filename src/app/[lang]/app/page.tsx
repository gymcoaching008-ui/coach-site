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
  if (profile.status === "registered" && profile.role !== "admin") redirect(`/${lang}/app/quiz`);

  const t = d.app;
  const firstName = profile.full_name.split(" ")[0] || "";
  const fmt = (iso: string) =>
    new Intl.DateTimeFormat(lang === "el" ? "el-GR" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
  const planName = profile.plan_id ? (d.plans.items as Record<string, { name: string }>)[profile.plan_id]?.name ?? profile.plan_id : "";

  return (
    <div className="hero">
      <div className="fade flex flex-wrap items-center justify-between gap-4">
        <p className="text-mute">{t.hello.replace("{name}", firstName)}</p>
        <SignOutButton lang={lang} label={t.signOut} />
      </div>

      {profile.status === "pending" && <Waiting lang={lang} d={d} userId={profile.id} />}

      {profile.status === "active" && (
        <StatusCard title={t.activeTitle} text={t.activeText}>
          {profile.ends_on && (
            <p className="mt-6 inline-flex rounded-full border border-line bg-white/70 px-4 py-2 text-sm">
              {t.activeDates.replace("{plan}", planName).replace("{end}", fmt(profile.ends_on))}
            </p>
          )}
        </StatusCard>
      )}

      {profile.status === "expired" && (
        <StatusCard title={t.expiredTitle} text={t.expiredText}>
          <Link href={`/${lang}/contact`} className="btn mt-8 inline-flex min-h-12 items-center rounded-full bg-pine px-6 font-medium text-paper">
            {t.contact}
          </Link>
        </StatusCard>
      )}

      {profile.role === "admin" && profile.status === "registered" && (
        <StatusCard title="Coach account" text="The coach dashboard arrives in phase 4." />
      )}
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
