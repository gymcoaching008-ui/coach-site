import { renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import { createClient } from "@/lib/supabase/server";
import { getDictionary } from "@/app/[lang]/dictionaries";
import { hasLocale } from "@/content/locales";
import { pruneProgram, toProgram } from "@/content/program";
import { ProgramPdf, addPageNumbers } from "@/lib/program-pdf";

// GET /api/program-pdf?lang=en            → the signed-in athlete's own program
// GET /api/program-pdf?lang=el&user=<id>  → the coach downloads an athlete's program
// Row-level security decides what can be read: athletes only see their own
// published program; the coach sees any.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const raw = url.searchParams.get("lang") ?? "";
  const lang = hasLocale(raw) ? raw : "en";
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const me = claims?.claims?.sub;
  if (!me) return new Response("Sign in first.", { status: 401 });

  const asked = url.searchParams.get("user");
  const userId = asked && /^[0-9a-f-]{36}$/i.test(asked) ? asked : me;

  const [{ data: program }, { data: profile }] = await Promise.all([
    supabase.from("programs").select("training, nutrition, supplements, updated_at").eq("user_id", userId).maybeSingle(),
    supabase.from("profiles").select("full_name").eq("id", userId).maybeSingle(),
  ]);
  if (!program || !profile) return new Response("No program yet.", { status: 404 });

  const d = await getDictionary(lang);
  const updated = new Intl.DateTimeFormat(lang === "el" ? "el-GR" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(program.updated_at));
  const rendered = await renderToBuffer(
    createElement(ProgramPdf, { lang, d, program: pruneProgram(toProgram(program)), name: profile.full_name, updated }) as Parameters<typeof renderToBuffer>[0],
  );
  const pdf = await addPageNumbers(new Uint8Array(rendered));
  const slug = profile.full_name.normalize("NFD").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "program";
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="program-${slug}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
