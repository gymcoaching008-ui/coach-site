"use server";
import { pruneProgram, toProgram } from "@/content/program";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// Every action re-checks that the caller is the coach; the database's
// row-level security would refuse a non-coach anyway.
async function coach() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const uid = data?.claims?.sub;
  if (!uid) throw new Error("Not signed in");
  const { data: me } = await supabase.from("profiles").select("role").eq("id", uid).single();
  if (me?.role !== "admin") throw new Error("Coach only");
  return supabase;
}

const s = (fd: FormData, k: string, max = 5000) => String(fd.get(k) ?? "").trim().slice(0, max);
const uuidOk = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

export async function updateLead(fd: FormData) {
  const supabase = await coach();
  const id = s(fd, "submission_id");
  const status = s(fd, "lead_status");
  if (!uuidOk(id) || !["new", "contacted", "client", "declined"].includes(status)) return;
  await supabase.from("lead_notes").update({ lead_status: status, notes: s(fd, "notes") }).eq("submission_id", id);
  // A call logged on the lead also ticks the athlete's checklist.
  if (status !== "new") {
    const { data: q } = await supabase.from("quiz_submissions").select("user_id").eq("id", id).single();
    if (q) await mergeChecklist(supabase, q.user_id, { call_done: true });
  }
  refresh();
}

export async function setStatus(fd: FormData) {
  const supabase = await coach();
  const userId = s(fd, "user_id");
  const status = s(fd, "status");
  if (!uuidOk(userId) || !["registered", "pending", "active", "expired"].includes(status)) return;
  await supabase.from("profiles").update({ status }).eq("id", userId);
  refresh();
}

export async function toggleChecklist(fd: FormData) {
  const supabase = await coach();
  const userId = s(fd, "user_id");
  const key = s(fd, "key");
  const allowed = ["call_done", "plan_agreed", "payment_received", "program_published", "first_checkin_reviewed", "reminder_sent", "renewed"];
  if (!uuidOk(userId) || !allowed.includes(key)) return;
  await mergeChecklist(supabase, userId, { [key]: fd.get("value") === "true" });
  refresh();
}

async function mergeChecklist(supabase: Awaited<ReturnType<typeof createClient>>, userId: string, patch: Record<string, boolean>) {
  const { data } = await supabase.from("athlete_admin").select("checklist").eq("user_id", userId).maybeSingle();
  const checklist = { ...((data?.checklist as Record<string, boolean>) ?? {}), ...patch };
  await supabase.from("athlete_admin").upsert({ user_id: userId, checklist });
}

export async function recordPayment(fd: FormData) {
  const supabase = await coach();
  const userId = s(fd, "user_id");
  const planId = s(fd, "plan_id");
  const amount = Math.round(Number(String(fd.get("amount") ?? "").replace(",", ".")) * 100);
  const paidOn = s(fd, "paid_on") || new Date().toISOString().slice(0, 10);
  if (!uuidOk(userId) || !planId || !Number.isFinite(amount) || amount < 0 || !/^\d{4}-\d{2}-\d{2}$/.test(paidOn)) return;
  await supabase.from("payments").insert({
    user_id: userId,
    plan_id: planId,
    amount_cents: amount,
    paid_on: paidOn,
    method: s(fd, "method", 100),
    note: s(fd, "note", 500),
  });
  refresh();
}

export async function saveProgram(fd: FormData) {
  const supabase = await coach();
  const userId = s(fd, "user_id");
  if (!uuidOk(userId)) return;
  let raw: unknown = null;
  try {
    raw = JSON.parse(String(fd.get("program") ?? "null"));
  } catch {
    return;
  }
  const p = pruneProgram(toProgram(raw as Parameters<typeof toProgram>[0]));
  await supabase.from("programs").upsert(
    { user_id: userId, training: p.training, nutrition: p.nutrition, supplements: p.supplements, published: fd.get("published") === "on" },
    { onConflict: "user_id" },
  );
  refresh();
}

// Copies another athlete's program into this one as a starting point. Keeps the
// target's published flag (a brand-new program starts unpublished).
export async function copyProgram(fd: FormData) {
  const supabase = await coach();
  const to = s(fd, "user_id");
  const from = s(fd, "from_user");
  if (!uuidOk(to) || !uuidOk(from) || to === from) return;
  const { data: src } = await supabase.from("programs").select("training, nutrition, supplements").eq("user_id", from).maybeSingle();
  if (!src) return;
  const { data: existing } = await supabase.from("programs").select("published").eq("user_id", to).maybeSingle();
  const p = pruneProgram(toProgram(src));
  await supabase.from("programs").upsert(
    { user_id: to, training: p.training, nutrition: p.nutrition, supplements: p.supplements, published: existing?.published ?? false },
    { onConflict: "user_id" },
  );
  refresh();
}

export async function replyCheckIn(fd: FormData) {
  const supabase = await coach();
  const id = s(fd, "check_in_id");
  const reply = s(fd, "reply", 5000);
  if (!uuidOk(id) || !reply) return;
  const { data } = await supabase
    .from("check_ins")
    .update({ coach_reply: reply, replied_at: new Date().toISOString() })
    .eq("id", id)
    .select("user_id")
    .single();
  if (data) {
    // First reply ever for this athlete ticks "first check-in reviewed".
    await mergeChecklist(supabase, data.user_id, { first_checkin_reviewed: true });
  }
  refresh();
}

export async function saveNotes(fd: FormData) {
  const supabase = await coach();
  const userId = s(fd, "user_id");
  if (!uuidOk(userId)) return;
  await supabase.from("athlete_admin").upsert({ user_id: userId, notes: s(fd, "notes", 20000) });
  refresh();
}
