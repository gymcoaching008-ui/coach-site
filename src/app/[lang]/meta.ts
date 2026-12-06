import type { Metadata } from "next";
import { hasLocale } from "@/content/locales";
import { getDictionary, type Dictionary } from "./dictionaries";

// Title for an inner page: "<page> | coach." in the visitor's language.
export async function pageMeta(
  params: Promise<{ lang: string }>,
  pick: (d: Dictionary) => string,
  path: string,
): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const d = await getDictionary(lang);
  return {
    title: `${pick(d)} | coach.`,
    alternates: { languages: { el: `/el${path}`, en: `/en${path}`, "x-default": `/el${path}` } },
  };
}
