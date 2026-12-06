import { Suspense } from "react";
import { Skeleton } from "@/components/skeleton";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/content/locales";
import { getDictionary, type Dictionary } from "../../dictionaries";
import { pageMeta } from "../../meta";
import { requireAthlete, signedPhotoUrls, type CheckIn } from "@/lib/athlete";
import { AthleteShell } from "@/components/athlete/athlete-shell";
import { ProgressView } from "@/components/athlete/progress-view";

export const generateMetadata = ({ params }: PageProps<"/[lang]/app/progress">) =>
  pageMeta(params, (d) => d.progress.meta, "/app/progress");

export default async function ProgressPage({ params }: PageProps<"/[lang]/app/progress">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = await getDictionary(lang);
  return (
    <section className="mx-auto min-h-[70dvh] max-w-[880px] px-6 pt-28 pb-24 md:px-8 md:pt-32">
      <Suspense fallback={<Skeleton label={d.app.loading} variant="cards" />}>
        <Progress lang={lang} d={d} />
      </Suspense>
    </section>
  );
}

async function Progress({ lang, d }: { lang: Locale; d: Dictionary }) {
  const { supabase, profile } = await requireAthlete(lang);
  const { data } = await supabase
    .from("check_ins")
    .select("id, checked_on, weight_kg, measurements, notes, photo_paths, coach_reply, replied_at")
    .eq("user_id", profile.id)
    .order("checked_on");
  const items = (data ?? []) as CheckIn[];
  const withPhotos = items.filter((c) => c.photo_paths.length);
  const pair = withPhotos.length === 0 ? [] : withPhotos.length === 1 ? [withPhotos[0]] : [withPhotos[0], withPhotos[withPhotos.length - 1]];
  const urls = await signedPhotoUrls(supabase, pair.flatMap((c) => c.photo_paths.slice(0, 1)));

  return (
    <AthleteShell lang={lang} hello={d.app.hello.replace("{name}", profile.full_name.split(" ")[0] ?? "")} signOut={d.app.signOut} labels={d.appNav}>
      <ProgressView lang={lang} d={d} items={items} pair={pair.map((c) => ({ date: c.checked_on, url: urls.get(c.photo_paths[0]) ?? "" }))} />
    </AthleteShell>
  );
}
