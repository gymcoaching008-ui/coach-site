import Link from "next/link";
import { Skeleton } from "@/components/skeleton";
import { getPlanNames } from "@/lib/site-content";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/content/locales";
import { getDictionary, type Dictionary } from "../../dictionaries";
import { pageMeta } from "../../meta";
import { requireAdmin, fmtDate, fmtMoney, today, addDays } from "@/lib/admin";
import { Panel } from "@/components/admin/ui";

export const generateMetadata = ({ params }: PageProps<"/[lang]/admin/payments">) =>
  pageMeta(params, (d) => d.admin.payments.title, "/admin/payments");

export default async function PaymentsPage({ params }: PageProps<"/[lang]/admin/payments">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = await getDictionary(lang);
  return (
    <Suspense fallback={<Skeleton label={d.admin.loading} variant="list" />}>
      <Payments lang={lang} d={d} />
    </Suspense>
  );
}

async function Payments({ lang, d }: { lang: Locale; d: Dictionary }) {
  const { supabase } = await requireAdmin(lang);
  const t = d.admin.payments;
  const now = today();
  const [{ data: payments }, { data: due }] = await Promise.all([
    supabase.from("payments").select("id, user_id, plan_id, amount_cents, paid_on, method, profiles!payments_user_id_fkey(full_name)").order("paid_on", { ascending: false }),
    supabase
      .from("profiles")
      .select("id, full_name, plan_id, ends_on")
      .eq("role", "client")
      .not("ends_on", "is", null)
      .gte("ends_on", addDays(now, -30))
      .lte("ends_on", addDays(now, 14))
      .order("ends_on"),
  ]);
  const planNames = await getPlanNames(lang);
  const total = (payments ?? []).reduce((s, p) => s + p.amount_cents, 0);
  const name = (v: unknown) => (Array.isArray(v) ? v[0]?.full_name : (v as { full_name?: string } | null)?.full_name) ?? "";

  return (
    <div className="hero">
      <h1 className="text-[clamp(2.4rem,4.6vw,3.5rem)] leading-[1.05] font-light tracking-[-0.035em]">
        <span className="mask"><span style={{ animationDelay: "80ms" }}>{t.title}</span></span>
      </h1>

      <div className="fade mt-10 grid gap-5 lg:grid-cols-[1fr_1.4fr]" style={{ animationDelay: "220ms" }}>
        <Panel title={t.due} count={due?.length ?? 0}>
          <p className="-mt-1 mb-4 text-sm text-mute">{t.dueHint}</p>
          {!due?.length ? (
            <p className="text-mute">{d.admin.overview.empty}</p>
          ) : (
            <ul className="divide-y divide-line border-t border-line">
              {due.map((p) => {
                const late = p.ends_on! < now;
                return (
                  <li key={p.id}>
                    <Link href={`/${lang}/admin/athletes/${p.id}?tab=payments`} className="group flex items-center justify-between gap-4 py-3.5">
                      <span>
                        <span className="block font-medium group-hover:text-pine">{p.full_name}</span>
                        <span className="block text-sm text-mute">{p.plan_id ? planNames[p.plan_id] ?? p.plan_id : ""}</span>
                      </span>
                      <span className={`text-sm tabular-nums ${late ? "text-danger" : "text-mute"}`}>
                        {(late ? d.admin.overview.ended : d.admin.overview.ends).replace("{date}", fmtDate(lang, p.ends_on))}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel title={t.ledger} count={payments?.length ?? 0}>
          {!payments?.length ? (
            <p className="text-mute">{t.empty}</p>
          ) : (
            <div className="-mx-2 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-[0.95rem]">
                <thead className="text-sm text-mute">
                  <tr>
                    <th scope="col" className="px-2 py-2 font-normal">{t.date}</th>
                    <th scope="col" className="px-2 py-2 font-normal">{t.athlete}</th>
                    <th scope="col" className="px-2 py-2 font-normal">{t.plan}</th>
                    <th scope="col" className="px-2 py-2 font-normal">{t.method}</th>
                    <th scope="col" className="px-2 py-2 text-right font-normal">{t.amount}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line border-t border-line">
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className="px-2 py-3 tabular-nums">{fmtDate(lang, p.paid_on)}</td>
                      <td className="px-2 py-3"><Link href={`/${lang}/admin/athletes/${p.user_id}?tab=payments`} className="hover:text-pine">{name(p.profiles)}</Link></td>
                      <td className="px-2 py-3">{planNames[p.plan_id] ?? p.plan_id}</td>
                      <td className="px-2 py-3 text-mute">{p.method}</td>
                      <td className="px-2 py-3 text-right tabular-nums">{fmtMoney(lang, p.amount_cents)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t-2 border-ink/20">
                  <tr>
                    <td colSpan={4} className="px-2 py-3 font-medium">{t.total}</td>
                    <td className="px-2 py-3 text-right font-medium tabular-nums">{fmtMoney(lang, total)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
