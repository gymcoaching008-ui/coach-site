import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Landing point for links in Supabase emails (confirm sign-up, reset password).
// Handles both link styles: ?code= (default template) and ?token_hash=&type=.
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const next = safeNext(url.searchParams.get("next"));
  const supabase = await createClient();

  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;

  let ok = false;
  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
    // Someone who just signed up with Google from the Greek site gets Greek.
    // (Google gives no language, so their profile would otherwise default to English.)
    const user = data?.user;
    if (ok && user && next.startsWith("/el") && user.app_metadata?.provider === "google" && Date.now() - new Date(user.created_at).getTime() < 5 * 60_000) {
      await supabase.from("profiles").update({ locale: "el" }).eq("id", user.id);
    }
  } else if (tokenHash && type) {
    ok = !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error;
  }

  const target = new URL(ok ? next : `${next.slice(0, 3)}/sign-in?link=expired`, url.origin);
  return NextResponse.redirect(target);
}

// Only allow redirects to our own language-prefixed pages.
function safeNext(value: string | null) {
  return value && /^\/(en|el)(\/[\w\-/]*)?$/.test(value) ? value : "/el/app";
}
