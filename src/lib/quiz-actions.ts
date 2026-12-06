"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { cleanAnswers } from "@/content/quiz";

export async function submitQuiz(lang: "en" | "el", answers: unknown, consent: boolean): Promise<{ error: string }> {
  const clean = cleanAnswers(answers);
  if (!clean || consent !== true) return { error: "invalid" };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect(`/${lang}/sign-in`);

  // Row-level security makes sure a client can only insert their own row,
  // and only once; the database then moves their status to "pending".
  const { error } = await supabase
    .from("quiz_submissions")
    .insert({ user_id: userId, answers: clean, consent_health: true });

  // 23505 = already submitted: treat as done.
  if (error && error.code !== "23505") return { error: "failed" };

  // TODO(phase 3b): email the coach once a Resend API key is configured.
  redirect(`/${lang}/app`);
}
