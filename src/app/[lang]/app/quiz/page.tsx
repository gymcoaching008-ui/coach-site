import { Suspense } from "react";
import { Skeleton } from "@/components/skeleton";
import { notFound, redirect } from "next/navigation";
import { hasLocale, type Locale } from "@/content/locales";
import { getDictionary, type Dictionary } from "../../dictionaries";
import { pageMeta } from "../../meta";
import { getCurrentProfile } from "@/lib/auth";
import { Quiz } from "@/components/quiz";
import { SignOutButton } from "@/components/sign-out-button";

export const generateMetadata = ({ params }: PageProps<"/[lang]/app/quiz">) =>
  pageMeta(params, (d) => d.quiz.meta, "/app/quiz");

export default async function QuizPage({ params }: PageProps<"/[lang]/app/quiz">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = await getDictionary(lang);

  return (
    <section className="hero mx-auto max-w-[760px] px-6 pt-32 pb-24 md:px-8 md:pt-40">
      <h1 className="text-[clamp(2.6rem,5.4vw,4rem)] leading-[1.04] font-light tracking-[-0.04em]">
        <span className="mask"><span style={{ animationDelay: "100ms" }}>{d.quiz.title}</span></span>
      </h1>
      <p className="fade mt-5 max-w-[52ch] text-mute" style={{ animationDelay: "250ms" }}>{d.quiz.lead}</p>
      <div className="fade mt-12" style={{ animationDelay: "380ms" }}>
        <Suspense fallback={<Skeleton label={d.app.loading} variant="form" />}>
          <QuizGate lang={lang} d={d} />
        </Suspense>
      </div>
    </section>
  );
}

async function QuizGate({ lang, d }: { lang: Locale; d: Dictionary }) {
  const profile = await getCurrentProfile(lang);
  if (profile.status !== "registered") redirect(`/${lang}/app`);
  return (
    <>
      <Quiz lang={lang} userId={profile.id} t={d.quiz} />
      <div className="mt-16 flex justify-end">
        <SignOutButton lang={lang} label={d.app.signOut} />
      </div>
    </>
  );
}
