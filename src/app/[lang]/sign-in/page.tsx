import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale } from "@/content/locales";
import { getDictionary } from "../dictionaries";
import { pageMeta } from "../meta";
import { AuthShell } from "@/components/auth-shell";
import { StubForm } from "@/components/stub-form";

export const generateMetadata = ({ params }: PageProps<"/[lang]/sign-in">) =>
  pageMeta(params, (d) => d.auth.signInMeta, "/sign-in");

export default async function SignIn({ params }: PageProps<"/[lang]/sign-in">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = (await getDictionary(lang)).auth;

  return (
    <AuthShell title={t.signInTitle} lead={t.signInLead} panelTitle={t.panelTitle} steps={t.panelSteps}>
      <StubForm
        fields={[
          { name: "email", type: "email", label: t.email, autoComplete: "email" },
          { name: "password", type: "password", label: t.password, autoComplete: "current-password" },
        ]}
        submit={t.signInButton}
        messages={{
          required: t.required,
          invalidEmail: t.invalidEmail,
          shortPassword: t.shortPassword,
          mustAgree: t.mustAgree,
          showPassword: t.showPassword,
          hidePassword: t.hidePassword,
          notice: t.notYet,
        }}
        footer={
          <div className="mt-4 flex flex-col items-center gap-3 text-[0.95rem] text-mute">
            <Link href={`/${lang}/reset-password`} className="link">{t.forgot}</Link>
            <p>
              {t.noAccount}{" "}
              <Link href={`/${lang}/sign-up`} className="font-medium text-ink underline underline-offset-4">
                {t.signUpLink}
              </Link>
            </p>
          </div>
        }
      />
    </AuthShell>
  );
}
