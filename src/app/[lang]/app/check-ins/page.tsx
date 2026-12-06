import { Suspense } from "react";
import { Skeleton } from "@/components/skeleton";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/content/locales";
import { getDictionary, type Dictionary } from "../../dictionaries";
import { pageMeta } from "../../meta";
import { requireAthlete, signedPhotoUrls, type CheckIn } from "@/lib/athlete";
import { AthleteShell } from "@/components/athlete/athlete-shell";
import { CheckInForm } from "@/components/athlete/check-in-form";

export const generateMetadata = ({ params }: PageProps<"/[lang]/app/check-ins">) =>
  pageMeta(params, (d) => d.checkin.meta, "/app/check-ins");

export default async function CheckInsPage({ params }: PageProps<"/[lang]/app/check-ins">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = await getDictionary(lang);
  return (
    <section className="mx-auto min-h-[70dvh] max-w-[880px] px-6 pt-28 pb-24 md:px-8 md:pt-32">
      <Suspense fallback={<Skeleton label={d.app.loading} variant="form" />}>
        <CheckIns lang={lang} d={d} />
      </Suspense>
    </section>
  );
}

async function CheckIns({ lang, d }: { lang: Locale; d: Dictionary }) {
  const { supabase, profile } = await requireAthlete(lang);
  const t = d.checkin;
  const { data } = await supabase
    .from("check_ins")
    .select("id, checked_on, weight_kg, measurements, notes, photo_paths, coach_reply, replied_at")
    .eq("user_id", profile.id)
    .order("checked_on", { ascending: false })
    .order("created_at", { ascending: false });
  const items = (data ?? []) as CheckIn[];
  const urls = await signedPhotoUrls(supabase, items.flatMap((c) => c.photo_paths));
  const fmt = (iso: string) => new Intl.DateTimeFormat(lang === "el" ? "el-GR" : "en-GB", { weekday: "long", day: "numeric", month: "long" }).format(new Date(`${iso.slice(0, 10)}T12:00:00Z`));
  const today = new Date().toISOString().slice(0, 10);
  const active = profile.status === "active";

  return (
    <AthleteShell lang={lang} hello={d.app.hello.replace("{name}", profile.full_name.split(" ")[0] ?? "")} signOut={d.app.signOut} labels={d.appNav}>
      <div className="hero">
        <h1 className="text-[clamp(2.2rem,4.6vw,3.25rem)] leading-[1.05] font-light tracking-[-0.035em]">
          <span className="mask"><span style={{ animationDelay: "80ms" }}>{t.title}</span></span>
        </h1>
        {active ? (
          <>
            <p className="fade mt-4 max-w-[56ch] text-mute" style={{ animationDelay: "200ms" }}>{t.lead}</p>
            <div className="fade mt-10 rounded-3xl border border-line bg-white/60 p-6 md:p-8" style={{ animationDelay: "300ms" }}>
              <CheckInForm userId={profile.id} today={today} t={t} />
            </div>
          </>
        ) : (
          <p className="fade mt-6 rounded-2xl bg-paper-deep px-5 py-4 text-mute-deep" style={{ animationDelay: "200ms" }}>{t.expired}</p>
        )}

        <h2 className="mt-16 text-xl font-medium">{t.history}</h2>
        {items.length === 0 ? (
          <p className="mt-4 text-mute">{t.none}</p>
        ) : (
          <ol className="mt-6 flex flex-col gap-4">
            {items.map((c) => (
              <li key={c.id} className="rounded-3xl border border-line bg-white/60 p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <p className="font-medium first-letter:uppercase">{fmt(c.checked_on)}</p>
                  {c.weight_kg != null && <p className="text-lg tabular-nums">{String(c.weight_kg).replace(".", lang === "el" ? "," : ".")} kg</p>}
                </div>
                {Object.keys(c.measurements ?? {}).length > 0 && (
                  <p className="mt-2 text-sm text-mute">
                    {Object.entries(c.measurements).map(([k, v]) => `${t.measurements[k as keyof typeof t.measurements] ?? k} ${Number(v).toLocaleString(lang === "el" ? "el-GR" : "en-GB")} cm`).join(" · ")}
                  </p>
                )}
                {c.notes && <p className="mt-3 whitespace-pre-line text-mute-deep">{c.notes}</p>}
                {c.photo_paths.length > 0 && (
                  <div className="mt-4 flex gap-2">
                    {c.photo_paths.map((p) =>
                      urls.get(p) ? (
                        <a key={p} href={urls.get(p)} target="_blank" rel="noopener noreferrer" className="block h-24 w-18 overflow-hidden rounded-xl bg-paper-deep">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={urls.get(p)} alt="" className="h-full w-full object-cover" />
                        </a>
                      ) : null,
                    )}
                  </div>
                )}
                {c.coach_reply ? (
                  <div className="mt-5 rounded-2xl bg-[#e3eee6] p-4">
                    <p className="text-sm font-medium text-pine">{t.coachReply}</p>
                    <p className="mt-1 whitespace-pre-line">{c.coach_reply}</p>
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-mute">{t.awaiting}</p>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
    </AthleteShell>
  );
}
