import { Suspense } from "react";
import { Skeleton } from "@/components/skeleton";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/content/locales";
import { getDictionary, type Dictionary } from "../../dictionaries";
import { pageMeta } from "../../meta";
import { requireAthlete } from "@/lib/athlete";
import { setDeletionRequest } from "@/lib/athlete-actions";
import { AthleteShell } from "@/components/athlete/athlete-shell";
import { AccountForms } from "@/components/athlete/account-forms";
import { SaveButton } from "@/components/admin/save-button";

export const generateMetadata = ({ params }: PageProps<"/[lang]/app/account">) =>
  pageMeta(params, (d) => d.account.meta, "/app/account");

export default async function AccountPage({ params }: PageProps<"/[lang]/app/account">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = await getDictionary(lang);
  return (
    <section className="mx-auto min-h-[70dvh] max-w-[880px] px-6 pt-28 pb-24 md:px-8 md:pt-32">
      <Suspense fallback={<Skeleton label={d.app.loading} variant="form" />}>
        <Account lang={lang} d={d} />
      </Suspense>
    </section>
  );
}

async function Account({ lang, d }: { lang: Locale; d: Dictionary }) {
  const { supabase, profile } = await requireAthlete(lang);
  const t = d.account;
  const { data } = await supabase.from("profiles").select("deletion_requested_at").eq("id", profile.id).single();
  const requested = data?.deletion_requested_at as string | null;
  const fmt = (iso: string) => new Intl.DateTimeFormat(lang === "el" ? "el-GR" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));

  return (
    <AthleteShell lang={lang} hello={d.app.hello.replace("{name}", profile.full_name.split(" ")[0] ?? "")} signOut={d.app.signOut} labels={d.appNav}>
      <div className="hero">
        <h1 className="text-[clamp(2.2rem,4.6vw,3.25rem)] leading-[1.05] font-light tracking-[-0.035em]">
          <span className="mask"><span style={{ animationDelay: "80ms" }}>{t.title}</span></span>
        </h1>
        <div className="fade mt-10" style={{ animationDelay: "220ms" }}>
          <AccountForms
            name={profile.full_name}
            locale={profile.locale}
            t={t}
            errors={{ generic: d.auth.results.generic, weakPassword: d.auth.results.weakPassword, samePassword: d.auth.results.weakPassword, name: d.auth.required }}
          />
          <form action={setDeletionRequest} className="mt-6 rounded-3xl border border-line p-6 md:p-8">
            <h2 className="text-lg font-medium">{t.privacy}</h2>
            <p className="mt-3 max-w-[60ch] text-mute">{t.privacyText}</p>
            {requested ? (
              <>
                <p className="mt-5 rounded-2xl bg-[#f6ecdf] px-4 py-3 text-[0.95rem] text-[#6b4a26]">{t.deletionRequested.replace("{date}", fmt(requested))}</p>
                <input type="hidden" name="request" value="off" />
                <div className="mt-5"><SaveButton label={t.cancelDeletion} variant="outline" saved={t.saved} /></div>
              </>
            ) : (
              <>
                <input type="hidden" name="request" value="on" />
                <div className="mt-5"><SaveButton label={t.requestDeletion} variant="outline" saved={t.saved} /></div>
              </>
            )}
          </form>
        </div>
      </div>
    </AthleteShell>
  );
}
