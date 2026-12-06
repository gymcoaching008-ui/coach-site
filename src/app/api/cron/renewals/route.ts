import { createClient as createPlainClient } from "@supabase/supabase-js";
import { getDictionary } from "@/app/[lang]/dictionaries";
import { emailEnabled, sendEmail, siteUrl } from "@/lib/email";

// Runs once a day (see vercel.json). Vercel sends "Authorization: Bearer <CRON_SECRET>".
// The same secret unlocks the two database functions, so no master key is needed.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Not allowed.", { status: 401 });
  }
  if (!emailEnabled()) return Response.json({ skipped: "email is not set up yet" });

  const db = createPlainClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: due, error } = await db.rpc("renewal_reminders_due", { p_secret: secret });
  if (error) return Response.json({ error: error.message }, { status: 500 });

  let sent = 0;
  for (const r of due ?? []) {
    const lang = r.locale === "el" ? "el" : "en";
    const t = (await getDictionary(lang)).emails;
    const plan = (lang === "el" ? r.plan_el : r.plan_en) ?? "";
    const date = new Intl.DateTimeFormat(lang === "el" ? "el-GR" : "en-GB", { day: "numeric", month: "long" }).format(new Date(`${r.ends_on}T12:00:00`));
    const week = r.days_before === 7;
    const { sent: ok } = await sendEmail({
      to: r.email,
      subject: week ? t.renewSubject7 : t.renewSubject1,
      heading: t.renewHeading.replace("{name}", (r.full_name || "").split(" ")[0] || ""),
      paragraphs: [(week ? t.renewText7 : t.renewText1).replace("{plan}", plan).replace("{date}", date)],
      button: siteUrl() ? { label: t.renewButton, href: `${siteUrl()}/${lang}/contact` } : undefined,
    });
    if (ok) {
      await db.rpc("renewal_reminder_sent", { p_secret: secret, p_user: r.user_id, p_ends_on: r.ends_on, p_days: r.days_before });
      sent++;
    }
  }
  return Response.json({ due: due?.length ?? 0, sent });
}
