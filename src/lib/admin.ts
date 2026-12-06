import "server-only";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/content/locales";

// Coach-only pages call this first. The database's row-level security
// refuses non-coaches again, so this is the first of two checks.
export async function requireAdmin(lang: Locale) {
  const profile = await getCurrentProfile(lang);
  if (profile.role !== "admin") redirect(`/${lang}/app`);
  const supabase = await createClient();
  return { supabase, profile };
}

export const today = () => new Date().toISOString().slice(0, 10);
export const addDays = (iso: string, days: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

export function fmtDate(lang: Locale, iso: string | null | undefined) {
  if (!iso) return "";
  return new Intl.DateTimeFormat(lang === "el" ? "el-GR" : "en-GB", { day: "numeric", month: "short", year: "numeric" }).format(
    new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso),
  );
}

export function fmtMoney(lang: Locale, cents: number) {
  return new Intl.NumberFormat(lang === "el" ? "el-GR" : "en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 2 }).format(cents / 100);
}
