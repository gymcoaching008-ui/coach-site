"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin";

// Saving anything here refreshes the public pages (they are cached with the "site" tag).

async function coach() {
  const { supabase } = await requireAdmin("el");
  return supabase;
}
const s = (fd: FormData, k: string, max = 3000) => String(fd.get(k) ?? "").trim().slice(0, max);
const on = (fd: FormData, k: string) => fd.get(k) === "on";
const int = (fd: FormData, k: string, min: number, max: number) => {
  const n = Math.round(Number(s(fd, k).replace(",", ".")));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
};
const lines = (fd: FormData, k: string) => s(fd, k, 2000).split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 12);
const uuidOk = (v: string) => /^[0-9a-f-]{36}$/i.test(v);
const pathOk = (v: string) => (/^results\/[A-Za-z0-9._-]+$/.test(v) ? v : null);
const done = () => updateTag("site");

// Plans -----------------------------------------------------------------------
export async function savePlan(fd: FormData) {
  const supabase = await coach();
  const id = s(fd, "id", 40);
  const price = Number(s(fd, "price").replace(",", "."));
  if (!id || !Number.isFinite(price) || price < 0) return;
  const featured = on(fd, "featured");
  if (featured) await supabase.from("plans").update({ featured: false }).neq("id", id);
  await supabase
    .from("plans")
    .update({
      name_en: s(fd, "name_en", 60),
      name_el: s(fd, "name_el", 60),
      months: int(fd, "months", 1, 24),
      price_cents: Math.round(price * 100),
      features_en: lines(fd, "features_en"),
      features_el: lines(fd, "features_el"),
      is_public: on(fd, "is_public"),
      featured,
      sort: int(fd, "sort", 0, 99),
    })
    .eq("id", id);
  done();
}

export async function addPlan(fd: FormData) {
  const supabase = await coach();
  const name = s(fd, "name_en", 60) || "New plan";
  const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "plan"}-${Date.now().toString(36).slice(-4)}`;
  const { data: last } = await supabase.from("plans").select("sort").order("sort", { ascending: false }).limit(1).maybeSingle();
  await supabase.from("plans").insert({
    id, name_en: name, name_el: s(fd, "name_el", 60) || name, months: 1, price_cents: 0,
    features_en: [], features_el: [], is_public: false, sort: (last?.sort ?? 0) + 1,
  });
  done();
}

// FAQ -------------------------------------------------------------------------
export async function saveFaq(fd: FormData) {
  const supabase = await coach();
  const id = s(fd, "id");
  if (!uuidOk(id)) return;
  await supabase.from("site_faq").update({
    q_en: s(fd, "q_en", 300), a_en: s(fd, "a_en"), q_el: s(fd, "q_el", 300), a_el: s(fd, "a_el"),
    published: on(fd, "published"), sort: int(fd, "sort", 0, 999), updated_at: new Date().toISOString(),
  }).eq("id", id);
  done();
}

export async function addFaq() {
  const supabase = await coach();
  const { data: last } = await supabase.from("site_faq").select("sort").order("sort", { ascending: false }).limit(1).maybeSingle();
  await supabase.from("site_faq").insert({ sort: (last?.sort ?? 0) + 1, published: false });
  done();
}

export async function deleteFaq(fd: FormData) {
  const supabase = await coach();
  const id = s(fd, "id");
  if (!uuidOk(id)) return;
  await supabase.from("site_faq").delete().eq("id", id);
  done();
}

// Results ---------------------------------------------------------------------
export async function saveResult(fd: FormData) {
  const supabase = await coach();
  const id = s(fd, "id");
  if (!uuidOk(id)) return;
  const consent = on(fd, "consent");
  const { data: old } = await supabase.from("site_results").select("before_path, after_path").eq("id", id).maybeSingle();
  const before = pathOk(s(fd, "before_path", 200));
  const after = pathOk(s(fd, "after_path", 200));
  await supabase.from("site_results").update({
    name: s(fd, "name", 80),
    detail_en: s(fd, "detail_en", 200), detail_el: s(fd, "detail_el", 200),
    quote_en: s(fd, "quote_en", 1000), quote_el: s(fd, "quote_el", 1000),
    before_path: before, after_path: after,
    consent,
    published: consent && on(fd, "published"),
    sort: int(fd, "sort", 0, 999),
    updated_at: new Date().toISOString(),
  }).eq("id", id);
  // Remove photos that were replaced or cleared.
  const gone = [old?.before_path, old?.after_path].filter((p): p is string => Boolean(p) && p !== before && p !== after);
  if (gone.length) await supabase.storage.from("site-media").remove(gone);
  done();
}

export async function addResult() {
  const supabase = await coach();
  const { data: last } = await supabase.from("site_results").select("sort").order("sort", { ascending: false }).limit(1).maybeSingle();
  await supabase.from("site_results").insert({ sort: (last?.sort ?? 0) + 1 });
  done();
}

export async function deleteResult(fd: FormData) {
  const supabase = await coach();
  const id = s(fd, "id");
  if (!uuidOk(id)) return;
  const { data: old } = await supabase.from("site_results").select("before_path, after_path").eq("id", id).maybeSingle();
  await supabase.from("site_results").delete().eq("id", id);
  const files = [old?.before_path, old?.after_path].filter((p): p is string => Boolean(p));
  if (files.length) await supabase.storage.from("site-media").remove(files);
  done();
}
