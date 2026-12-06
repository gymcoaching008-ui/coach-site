import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import type { Locale } from "@/content/locales";
import { getDictionary } from "@/app/[lang]/dictionaries";
import { plans as fallbackPlans } from "@/content/site";

// Content the coach edits in /admin/site. Read without cookies so public pages
// stay fast and cached; saving in the dashboard calls updateTag("site").

export type PublicPlan = { id: string; name: string; months: number; price: number; features: string[]; featured: boolean };
export type FaqItem = { q: string; a: string };
export type ResultItem = { name: string; detail: string; quote: string; before: string | null; after: string | null };

// Returns null when the Supabase settings are missing (e.g. a Vercel build before
// the environment variables are added), so pages fall back instead of crashing.
const anon = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
};

export const mediaUrl = (path: string | null) =>
  path ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/site-media/${path}` : null;

export async function getPlans(lang: Locale): Promise<PublicPlan[]> {
  "use cache";
  cacheTag("site");
  cacheLife("days");
  const db = anon();
  const { data, error } = db ? await db
    .from("plans")
    .select("id, name_en, name_el, months, price_cents, features_en, features_el, featured")
    .eq("is_public", true)
    .order("sort") : { data: null, error: true };
  if (!error && data?.length) {
    return data.map((p) => ({
      id: p.id,
      name: lang === "el" ? p.name_el || p.name_en : p.name_en || p.name_el,
      months: p.months,
      price: p.price_cents / 100,
      features: ((lang === "el" ? p.features_el : p.features_en) as string[] | null) ?? [],
      featured: Boolean(p.featured),
    }));
  }
  // Database unreachable: fall back to the built-in plans so the page still works.
  const d = await getDictionary(lang);
  return fallbackPlans.map((p) => ({ id: p.id, name: d.plans.items[p.id].name, months: p.months, price: p.price, features: d.plans.items[p.id].features, featured: p.id === "quarter" }));
}

/** Plan names by id (also hidden plans), for labels in accounts and the dashboard. */
export async function getPlanNames(lang: Locale): Promise<Record<string, string>> {
  "use cache";
  cacheTag("site");
  cacheLife("days");
  const db = anon();
  const { data } = db ? await db.rpc("plan_names") : { data: null };
  if (Array.isArray(data) && data.length) {
    return Object.fromEntries(data.map((p: { id: string; name_en: string; name_el: string }) => [p.id, lang === "el" ? p.name_el || p.name_en : p.name_en || p.name_el]));
  }
  const d = await getDictionary(lang);
  return Object.fromEntries(Object.entries(d.plans.items).map(([id, p]) => [id, p.name]));
}

export async function getFaq(lang: Locale): Promise<FaqItem[]> {
  "use cache";
  cacheTag("site");
  cacheLife("days");
  const db = anon();
  const { data, error } = db
    ? await db.from("site_faq").select("q_en, a_en, q_el, a_el").eq("published", true).order("sort")
    : { data: null, error: true };
  if (!error && data) {
    return data
      .map((f) => (lang === "el" ? { q: f.q_el || f.q_en, a: f.a_el || f.a_en } : { q: f.q_en || f.q_el, a: f.a_en || f.a_el }))
      .filter((f) => f.q && f.a);
  }
  return (await getDictionary(lang)).faq.items;
}

/** Published results; empty until the coach adds the first one (the page then shows placeholders). */
export async function getResults(lang: Locale): Promise<ResultItem[]> {
  "use cache";
  cacheTag("site");
  cacheLife("days");
  const db = anon();
  if (!db) return [];
  const { data, error } = await db
    .from("site_results")
    .select("name, detail_en, detail_el, quote_en, quote_el, before_path, after_path")
    .eq("published", true)
    .order("sort");
  if (error || !data) return [];
  return data.map((r) => ({
    name: r.name,
    detail: lang === "el" ? r.detail_el || r.detail_en : r.detail_en || r.detail_el,
    quote: lang === "el" ? r.quote_el || r.quote_en : r.quote_en || r.quote_el,
    before: mediaUrl(r.before_path),
    after: mediaUrl(r.after_path),
  }));
}
