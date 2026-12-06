import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  const lang = (await request.formData()).get("lang") === "el" ? "el" : "en";
  return NextResponse.redirect(new URL(`/${lang}`, request.nextUrl.origin), { status: 303 });
}
