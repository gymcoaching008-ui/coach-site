import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { hasLocale } from "@/content/locales";
import { getDictionary } from "../dictionaries";
import { pageMeta } from "../meta";
import { AuthShell } from "@/components/auth-shell";
import { GoogleButton } from "@/components/google-button";
import { StubForm } from "@/components/stub-form";
import { LinkExpiredNotice } from "@/components/chosen-plan";
import { signIn } from "@/lib/auth-actions";

export const generateMetadata = ({ params }: PageProps<"/[lang]/sign-in">) =>
  pageMeta(params, (d) => d.auth.signInMeta, "/sign-in");

export default async function SignIn({ params }: PageProps<"/[lang]/sign-in">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = (await getDictionary(lang)).auth;

  return (
    <AuthShell title={t.signInTitle} lead={t.signInLead} panelTitle={t.panelTitle} steps={t.panelSteps}>
      <Suspense fallback={null}>
        <LinkExpiredNotice text={t.linkExpiredBanner} />
      </Suspense>
      <Suspense fallback={null}>
        <GoogleButton lang={lang} label={t.google} or={t.orEmail} />
      </Suspense>
      <StubForm
        action={signIn}
        hidden={{ lang }}
        fields={[
          { name: "email", type: "email", label: t.email, autoComplete: "email" },
          { name: "password", type: "password", label: t.password, autoComplete: "current-password" },
        ]}
        submit={t.signInButton}
        pending={t.pendingLabel}
        messages={{
          required: t.required,
          invalidEmail: t.invalidEmail,
          shortPassword: t.shortPassword,
          mustAgree: t.mustAgree,
          showPassword: t.showPassword,
          hidePassword: t.hidePassword,
          results: t.results,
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
