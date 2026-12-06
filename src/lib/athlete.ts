import "server-only";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/content/locales";

// Pages for paying athletes (active, or expired with history to look back on).
export async function requireAthlete(lang: Locale) {
  const profile = await getCurrentProfile(lang);
  if (profile.role === "admin") redirect(`/${lang}/admin`);
  if (profile.status !== "active" && profile.status !== "expired") redirect(`/${lang}/app`);
  const supabase = await createClient();
  return { supabase, profile };
}

export type CheckIn = {
  id: string;
  checked_on: string;
  weight_kg: number | null;
  measurements: Record<string, number>;
  notes: string;
  photo_paths: string[];
  coach_reply: string | null;
  replied_at: string | null;
};

// Short-lived links to private photos. Row-level security decides which
// photos the signed-in person may see; anything else comes back without a URL.
export async function signedPhotoUrls(supabase: Awaited<ReturnType<typeof createClient>>, paths: string[]) {
  const map = new Map<string, string>();
  if (!paths.length) return map;
  const { data } = await supabase.storage.from("check-in-photos").createSignedUrls(paths, 60 * 60);
  data?.forEach((d) => { if (d.signedUrl && d.path) map.set(d.path, d.signedUrl); });
  return map;
}
