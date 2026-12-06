import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/content/locales";

export type Profile = {
  id: string;
  full_name: string;
  role: "client" | "admin";
  status: "registered" | "pending" | "active" | "expired";
  plan_id: string | null;
  starts_on: string | null;
  ends_on: string | null;
  locale: Locale;
};

// Data access layer: the one place that reads who is signed in.
// Verifies the session token, then loads the visitor's own profile
// (row-level security only returns their row).
export async function getCurrentProfile(lang: Locale): Promise<Profile> {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect(`/${lang}/sign-in`);

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, role, status, plan_id, starts_on, ends_on, locale")
    .eq("id", userId)
    .single();
  if (!profile) redirect(`/${lang}/sign-in`);

  // A paid period that has ended counts as expired, without a scheduled job.
  const p = profile as Profile;
  if (p.status === "active" && p.ends_on && p.ends_on < new Date().toISOString().slice(0, 10)) {
    p.status = "expired";
  }
  return p;
}
