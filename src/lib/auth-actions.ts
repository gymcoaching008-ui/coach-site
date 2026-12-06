"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Results are message keys; the form shows them in the visitor's language.
export type FormResult = { error?: string; notice?: string } | null;

const langOf = (fd: FormData) => (fd.get("lang") === "en" ? "en" : "el");
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

async function siteOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return process.env.NEXT_PUBLIC_SITE_URL ?? `${proto}://${host}`;
}

function errorKey(message: string | undefined, code: string | undefined) {
  const m = `${code ?? ""} ${message ?? ""}`.toLowerCase();
  if (m.includes("invalid_credentials") || m.includes("invalid login")) return "invalidCredentials";
  if (m.includes("email_not_confirmed") || m.includes("not confirmed")) return "emailNotConfirmed";
  if (m.includes("weak_password") || m.includes("password should")) return "weakPassword";
  if (m.includes("rate") || m.includes("over_email_send")) return "rateLimit";
  if (m.includes("email_address_not_authorized") || m.includes("not authorized")) return "emailNotAllowed";
  return "generic";
}

export async function signUp(_prev: FormResult, fd: FormData): Promise<FormResult> {
  const lang = langOf(fd);
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const fullName = str(fd, "name").slice(0, 120);
  const plan = str(fd, "plan");
  if (!fullName || !emailOk(email) || password.length < 8 || fd.get("agree") !== "on") return { error: "generic" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, locale: lang, plan: plan || null },
      emailRedirectTo: `${await siteOrigin()}/auth/confirm?next=/${lang}/app`,
    },
  });
  if (error) return { error: errorKey(error.message, error.code) };
  // Same message whether or not the email was already registered,
  // so the form can't be used to find out who has an account.
  return { notice: "checkEmail" };
}

export async function signIn(_prev: FormResult, fd: FormData): Promise<FormResult> {
  const lang = langOf(fd);
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!emailOk(email) || !password) return { error: "invalidCredentials" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: errorKey(error.message, error.code) };
  redirect(`/${lang}/app`);
}

export async function requestPasswordReset(_prev: FormResult, fd: FormData): Promise<FormResult> {
  const lang = langOf(fd);
  const email = str(fd, "email").toLowerCase();
  if (!emailOk(email)) return { error: "generic" };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await siteOrigin()}/auth/confirm?next=/${lang}/update-password`,
  });
  if (error && errorKey(error.message, error.code) === "rateLimit") return { error: "rateLimit" };
  return { notice: "resetSent" };
}

export async function updatePassword(_prev: FormResult, fd: FormData): Promise<FormResult> {
  const lang = langOf(fd);
  const password = String(fd.get("password") ?? "");
  if (password.length < 8) return { error: "weakPassword" };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) return { error: "linkExpired" };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: errorKey(error.message, error.code) };
  redirect(`/${lang}/app`);
}

// "Continue with Google": Supabase sends the visitor to Google and back to
// /auth/confirm, which finishes the sign-in and opens their account.
export async function signInWithGoogle(fd: FormData) {
  const lang = langOf(fd);
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${await siteOrigin()}/auth/confirm?next=/${lang}/app` },
  });
  if (error || !data.url) redirect(`/${lang}/sign-in?link=expired`);
  redirect(data.url);
}
