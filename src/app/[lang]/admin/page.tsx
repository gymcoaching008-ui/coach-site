import Link from "next/link";
import { Skeleton } from "@/components/skeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/content/locales";
import { getDictionary, type Dictionary } from "../dictionaries";
import { pageMeta } from "../meta";
import { requireAdmin, today, addDays, fmtDate } from "@/lib/admin";
import { Panel } from "@/components/admin/ui";
import { quizSteps, answerLabel } from "@/content/quiz";

export const generateMetadata = ({ params }: PageProps<"/[lang]/admin">) =>
  pageMeta(params, (d) => d.admin.meta, "/admin");

export default async function AdminHome({ params }: PageProps<"/[lang]/admin">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = await getDictionary(lang);
  return (
    <Suspense fallback={<Skeleton label={d.admin.loading} variant="cards" />}>
      <Overview lang={lang} d={d} />
    </Suspense>
  );
}

const goalQ = quizSteps.flatMap((s) => s.questions).find((q) => q.id === "goal")!;

async function Overview({ lang, d }: { lang: Locale; d: Dictionary }) {
  const { supabase } = await requireAdmin(lang);
  const t = d.admin.overview;
  const now = today();
  const soon = addDays(now, 7);
  const recent = addDays(now, -14); // ended in the last two weeks still shows, in red

  const [{ data: profiles }, { data: leads }, { data: checkIns }, { data: programs }] = await Promise.all([
    supabase.from("profiles").select("id, full_name, status, ends_on").eq("role", "client"),
    supabase
      .from("quiz_submissions")
      .select("id, user_id, created_at, answers, lead_notes(lead_status), profiles(full_name)")
      .order("created_at", { ascending: false }),
    supabase.from("check_ins").select("id, user_id, created_at, profiles(full_name)").is("coach_reply", null).order("created_at"),
    supabase.from("programs").select("user_id, published"),
  ]);

  const people = profiles ?? [];
  const activeNow = people.filter((p) => p.status === "active" && (!p.ends_on || p.ends_on >= now));
  const newLeads = (leads ?? []).filter((l) => one(l.lead_notes)?.lead_status === "new");
  const ending = people
    .filter((p) => p.status === "active" && p.ends_on && p.ends_on <= soon && p.ends_on >= recent)
    .sort((a, b) => (a.ends_on! < b.ends_on! ? -1 : 1));
  const published = new Set((programs ?? []).filter((p) => p.published).map((p) => p.user_id));
  const noProgram = activeNow.filter((p) => !published.has(p.id));
  const waiting = checkIns ?? [];

  const stats = [
    { label: t.stats.active, value: activeNow.length },
    { label: t.stats.pending, value: people.filter((p) => p.status === "pending").length },
    { label: t.stats.newLeads, value: newLeads.length },
    { label: t.stats.unreplied, value: waiting.length },
  ];
  const profileHref = (id: string, tab?: string) => `/${lang}/admin/athletes/${id}${tab ? `?tab=${tab}` : ""}`;
  const yesNo = { yes: d.quiz.yes, no: d.quiz.no };

  return (
    <div className="hero">
      <h1 className="text-[clamp(2.4rem,4.6vw,3.5rem)] leading-[1.05] font-light tracking-[-0.035em]">
        <span className="mask"><span style={{ animationDelay: "80ms" }}>{t.title}</span></span>
      </h1>

      {people.length === 0 && (
        <div className="fade mt-8 rounded-3xl bg-pine p-8 text-paper" style={{ animationDelay: "150ms" }}>
          <p className="text-2xl font-light tracking-[-0.02em]">{d.admin.welcomeTitle}</p>
          <p className="mt-3 max-w-[56ch] text-paper/80">{d.admin.welcomeText}</p>
          <Link href={`/${lang}`} className="btn btn-light mt-6 inline-flex min-h-11 items-center rounded-full bg-paper px-5 font-medium text-ink">
            {d.admin.viewSite}
          </Link>
        </div>
      )}

      <dl className="fade mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-4" style={{ animationDelay: "200ms" }}>
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col-reverse gap-1 bg-paper p-6">
            <dt className="text-sm text-mute">{s.label}</dt>
            <dd className="text-4xl font-extralight tracking-[-0.04em] tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="fade mt-8 grid gap-5 lg:grid-cols-2" style={{ animationDelay: "320ms" }}>
        <Panel title={t.newLeads} count={newLeads.length}>
          <List empty={t.empty}>
            {newLeads.slice(0, 8).map((l) => (
              <Row key={l.id} href={profileHref(l.user_id, "answers")} name={one(l.profiles)?.full_name ?? ""}
                detail={answerLabel(goalQ, (l.answers as Record<string, string>)?.goal, lang, yesNo)}
                meta={t.sent.replace("{date}", fmtDate(lang, l.created_at))} />
            ))}
          </List>
        </Panel>

        <Panel title={t.endingSoon} count={ending.length}>
          <List empty={t.empty}>
            {ending.slice(0, 8).map((p) => (
              <Row key={p.id} href={profileHref(p.id, "payments")} name={p.full_name}
                meta={(p.ends_on! < now ? t.ended : t.ends).replace("{date}", fmtDate(lang, p.ends_on))}
                urgent={p.ends_on! < now} />
            ))}
          </List>
        </Panel>

        <Panel title={t.unreplied} count={waiting.length}>
          <List empty={t.empty}>
            {waiting.slice(0, 8).map((c) => (
              <Row key={c.id} href={profileHref(c.user_id, "checkins")} name={one(c.profiles)?.full_name ?? ""}
                meta={t.sent.replace("{date}", fmtDate(lang, c.created_at))} />
            ))}
          </List>
        </Panel>

        <Panel title={t.noProgram} count={noProgram.length}>
          <List empty={t.empty}>
            {noProgram.slice(0, 8).map((p) => (
              <Row key={p.id} href={profileHref(p.id, "program")} name={p.full_name} />
            ))}
          </List>
        </Panel>
      </div>
    </div>
  );
}

// Supabase returns an embedded one-to-one row as an object or a one-item array.
function one<T>(v: T | T[] | null | undefined): T | undefined {
  return Array.isArray(v) ? v[0] : v ?? undefined;
}

function List({ empty, children }: { empty: string; children: React.ReactNode }) {
  const items = Array.isArray(children) ? children.filter(Boolean) : children ? [children] : [];
  if (!items.length) return <p className="text-mute">{empty}</p>;
  return <ul className="divide-y divide-line border-t border-line">{children}</ul>;
}

function Row({ href, name, detail, meta, urgent }: { href: string; name: string; detail?: string; meta?: string; urgent?: boolean }) {
  return (
    <li>
      <Link href={href} className="group flex items-center justify-between gap-4 py-3.5">
        <span className="min-w-0">
          <span className="block truncate font-medium group-hover:text-pine">{name}</span>
          {detail && <span className="block truncate text-sm text-mute">{detail}</span>}
        </span>
        {meta && <span className={`shrink-0 text-sm tabular-nums ${urgent ? "text-danger" : "text-mute"}`}>{meta}</span>}
      </Link>
    </li>
  );
}
