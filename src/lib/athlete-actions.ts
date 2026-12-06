"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const MEASURES = ["waist", "chest", "hips", "arm", "thigh"] as const;

async function me() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const uid = data?.claims?.sub;
  if (!uid) throw new Error("Not signed in");
  return { supabase, uid };
}

export type CheckInInput = {
  checked_on: string;
  weight: string;
  measurements: Record<string, string>;
  notes: string;
  photo_paths: string[];
};

export async function createCheckIn(input: CheckInInput): Promise<{ ok: boolean }> {
  const { supabase, uid } = await me();
  const num = (v: string, min: number, max: number) => {
    const n = Number(String(v ?? "").replace(",", "."));
    return v && Number.isFinite(n) && n >= min && n <= max ? Math.round(n * 10) / 10 : null;
  };
  const weight = num(input.weight, 20, 400);
  const measurements: Record<string, number> = {};
  for (const k of MEASURES) {
    const n = num(input.measurements?.[k] ?? "", 10, 300);
    if (n !== null) measurements[k] = n;
  }
  const notes = String(input.notes ?? "").trim().slice(0, 4000);
  const photos = (input.photo_paths ?? []).filter((p) => typeof p === "string" && p.startsWith(`${uid}/`)).slice(0, 3);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(input.checked_on) ? input.checked_on : new Date().toISOString().slice(0, 10);
  if (weight === null && !notes && !photos.length && !Object.keys(measurements).length) return { ok: false };

  // Row-level security checks the athlete is active and the photos are theirs.
  const { error } = await supabase.from("check_ins").insert({
    user_id: uid,
    checked_on: date,
    weight_kg: weight,
    measurements,
    notes,
    photo_paths: photos,
  });
  if (error) return { ok: false };
  refresh();
  return { ok: true };
}

export type AccountResult = { ok?: string; error?: string } | null;

export async function updateAccount(_prev: AccountResult, fd: FormData): Promise<AccountResult> {
  const { supabase, uid } = await me();
  const name = String(fd.get("name") ?? "").trim().slice(0, 120);
  const locale = fd.get("locale") === "el" ? "el" : "en";
  if (!name) return { error: "name" };
  const { error } = await supabase.from("profiles").update({ full_name: name, locale }).eq("id", uid);
  if (error) return { error: "generic" };
  refresh();
  return { ok: "saved" };
}

export async function changePassword(_prev: AccountResult, fd: FormData): Promise<AccountResult> {
  const { supabase } = await me();
  const password = String(fd.get("password") ?? "");
  if (password.length < 8) return { error: "weakPassword" };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.code === "same_password" ? "samePassword" : "weakPassword" };
  return { ok: "passwordChanged" };
}

export async function setDeletionRequest(fd: FormData) {
  const { supabase, uid } = await me();
  const on = fd.get("request") === "on";
  await supabase.from("profiles").update({ deletion_requested_at: on ? new Date().toISOString() : null }).eq("id", uid);
  refresh();
}
