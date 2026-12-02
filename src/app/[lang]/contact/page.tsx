import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale } from "@/content/locales";
import { brand } from "@/content/site";
import { getDictionary } from "../dictionaries";
import { pageMeta } from "../meta";
import { PageHeader } from "@/components/page-header";
import { StubForm } from "@/components/stub-form";

export const generateMetadata = ({ params }: PageProps<"/[lang]/contact">) =>
  pageMeta(params, (d) => d.contactPage.meta, "/contact");

export default async function Contact({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = await getDictionary(lang);
  const t = d.contactPage;

  return (
    <>
      <PageHeader title={t.title} lead={t.lead} />

      <section className="hero mx-auto grid max-w-[1200px] items-start gap-16 px-6 pb-24 md:px-8 md:pb-32 lg:grid-cols-[1fr_1.15fr]">
        <div className="fade flex flex-col gap-10" style={{ animationDelay: "450ms" }}>
          <dl className="border-t border-line">
            <div className="flex flex-wrap justify-between gap-4 border-b border-line py-5">
              <dt className="text-mute">{t.emailLabel}</dt>
              <dd><a className="link text-lg" href={`mailto:${brand.email}`}>{brand.email}</a></dd>
            </div>
            <div className="flex flex-wrap justify-between gap-4 border-b border-line py-5">
              <dt className="text-mute">{t.socialLabel}</dt>
              <dd className="flex gap-6 text-lg">
                {brand.social.map((s) => (
                  <a key={s.name} className="link" href={s.href} target="_blank" rel="noopener noreferrer">{s.name}</a>
                ))}
              </dd>
            </div>
          </dl>
          <p className="text-sm text-mute">{t.replyTime}</p>

          <div className="rounded-3xl bg-pine p-8 text-paper">
            <p className="text-2xl font-light tracking-[-0.02em]">{t.quizTitle}</p>
            <Link
              href={`/${lang}/sign-up`}
              className="btn btn-light mt-6 inline-flex min-h-12 items-center gap-3.5 rounded-full bg-paper px-6 font-medium text-ink"
            >
              {t.quizButton}
              <span aria-hidden="true" className="ln block h-px w-4 bg-current" />
            </Link>
          </div>
        </div>

        <div className="fade" style={{ animationDelay: "550ms" }}>
          <StubForm
            fields={[
              { name: "name", type: "text", label: t.form.name, autoComplete: "name" },
              { name: "email", type: "email", label: t.form.email, autoComplete: "email" },
              { name: "message", type: "textarea", label: t.form.message },
            ]}
            submit={t.form.submit}
            messages={{
              required: d.auth.required,
              invalidEmail: d.auth.invalidEmail,
              shortPassword: d.auth.shortPassword,
              mustAgree: d.auth.mustAgree,
              notice: t.form.sent,
            }}
          />
        </div>
      </section>
    </>
  );
}
