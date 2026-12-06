import { Suspense } from "react";
import { Skeleton } from "@/components/skeleton";
import { getPlanNames } from "@/lib/site-content";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/content/locales";
import { getDictionary, type Dictionary } from "../../dictionaries";
import { pageMeta } from "../../meta";
import { requireAdmin, fmtDate, today, addDays } from "@/lib/admin";
import { AthleteTable, type AthleteRow } from "@/components/admin/athlete-table";

export const generateMetadata = ({ params }: PageProps<"/[lang]/admin/athletes">) =>
  pageMeta(params, (d) => d.admin.athletes.title, "/admin/athletes");

export default async function AthletesPage({ params }: PageProps<"/[lang]/admin/athletes">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = await getDictionary(lang);
  return (
    <Suspense fallback={<Skeleton label={d.admin.loading} variant="list" />}>
      <Athletes lang={lang} d={d} />
    </Suspense>
  );
}

async function Athletes({ lang, d }: { lang: Locale; d: Dictionary }) {
  const { supabase } = await requireAdmin(lang);
  const [{ data: profiles }, { data: checkIns }] = await Promise.all([
    supabase.from("profiles").select("id, full_name, email, status, plan_id, ends_on, deletion_requested_at").eq("role", "client").order("created_at", { ascending: false }),
    supabase.from("check_ins").select("user_id, checked_on").order("checked_on", { ascending: false }),
  ]);

  const last = new Map<string, string>();
  (checkIns ?? []).forEach((c) => { if (!last.has(c.user_id)) last.set(c.user_id, c.checked_on); });
  const planNames = await getPlanNames(lang);
  const now = today();
  const soon = addDays(now, 7);

  const rows: AthleteRow[] = (profiles ?? []).map((p) => {
    const expired = p.status === "active" && p.ends_on && p.ends_on < now;
    return {
      id: p.id,
      name: p.full_name,
      email: p.email,
      status: expired ? "expired" : p.status,
      plan: p.plan_id ? planNames[p.plan_id] ?? p.plan_id : "",
      ends: fmtDate(lang, p.ends_on),
      endsSoon: Boolean(p.status === "active" && p.ends_on && p.ends_on <= soon),
      lastCheckIn: fmtDate(lang, last.get(p.id)),
    };
  });

  return (
    <div className="hero">
      <h1 className="text-[clamp(2.4rem,4.6vw,3.5rem)] leading-[1.05] font-light tracking-[-0.035em]">
        <span className="mask"><span style={{ animationDelay: "80ms" }}>{d.admin.athletes.title}</span></span>
      </h1>
      <div className="fade mt-10" style={{ animationDelay: "220ms" }}>
        <AthleteTable lang={lang} rows={rows} t={d.admin.athletes} statusLabels={d.admin.status} />
      </div>
    </div>
  );
}
