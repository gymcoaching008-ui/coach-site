import { notFound } from "next/navigation";
import { hasLocale } from "@/content/locales";
import { getDictionary } from "../dictionaries";
import { pageMeta } from "../meta";
import { PageHeader } from "@/components/page-header";

export const generateMetadata = ({ params }: PageProps<"/[lang]/privacy">) =>
  pageMeta(params, (d) => d.privacyPage.meta, "/privacy");

export default async function Privacy({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = (await getDictionary(lang)).privacyPage;

  return (
    <>
      <PageHeader title={t.title}>
        <p className="fade mt-8 inline-block rounded-2xl border border-[#d9b38c] bg-[#f6ecdf] px-4 py-3 text-[0.95rem] text-[#6b4a26]" style={{ animationDelay: "350ms" }}>
          {t.draft}
        </p>
        <p className="fade mt-4 text-sm text-mute" style={{ animationDelay: "420ms" }}>{t.updated}</p>
      </PageHeader>

      <article className="mx-auto max-w-[1200px] px-6 pb-24 md:px-8 md:pb-32">
        <div className="max-w-[68ch] border-t border-line">
          {t.sections.map((s) => (
            <section key={s.title} className="grid gap-4 border-b border-line py-10 md:grid-cols-[14rem_1fr] md:gap-10">
              <h2 className="text-lg font-medium">{s.title}</h2>
              <div className="flex flex-col gap-4 text-mute-deep">
                {s.text.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </article>
    </>
  );
}
