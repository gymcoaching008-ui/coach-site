import { NextResponse, type NextRequest } from "next/server";
import { locales, defaultLocale } from "@/content/locales";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Any page address without a language goes to the default (English).
  //    /auth/* are email-link and sign-out endpoints with no language.
  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (!hasLocale && !pathname.startsWith("/auth/")) {
    request.nextUrl.pathname = `/${defaultLocale}${pathname}`;
    return NextResponse.redirect(request.nextUrl);
  }

  // 2. Keep a signed-in visitor's session fresh. Visitors who never signed in
  //    have no Supabase cookie, so public pages skip this work.
  if (request.cookies.getAll().some((c) => c.name.startsWith("sb-"))) {
    return updateSession(request);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|api|favicon.ico|.*\\..*).*)"],
};
