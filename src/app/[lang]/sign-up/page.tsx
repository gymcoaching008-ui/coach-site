import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { hasLocale } from "@/content/locales";
import { getDictionary } from "../dictionaries";
import { pageMeta } from "../meta";
import { AuthShell } from "@/components/auth-shell";
import { getPlanNames } from "@/lib/site-content";
import { GoogleButton } from "@/components/google-button";
import { StubForm } from "@/components/stub-form";
import { ChosenPlan } from "@/components/chosen-plan";
import { signUp } from "@/lib/auth-actions";

export const generateMetadata = ({ params }: PageProps<"/[lang]/sign-up">) =>
  pageMeta(params, (d) => d.auth.signUpMeta, "/sign-up");

export default async function SignUp({ params }: PageProps<"/[lang]/sign-up">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = await getDictionary(lang);
  const t = d.auth;
  const [before, after] = t.agree.split("{privacy}");
  const planNames = await getPlanNames(lang);

  return (
    <AuthShell title={t.signUpTitle} lead={t.signUpLead} panelTitle={t.panelTitle} steps={t.panelSteps} activeStep={0}>
      <Suspense fallback={null}>
        <GoogleButton lang={lang} label={t.google} or={t.orEmail} />
      </Suspense>
      <StubForm
        action={signUp}
        hidden={{ lang }}
        inside={
          <Suspense fallback={null}>
            <ChosenPlan prefix={t.chosenPlan} names={planNames} />
          </Suspense>
        }
        fields={[
          { name: "name", type: "text", label: t.name, autoComplete: "name" },
          { name: "email", type: "email", label: t.email, autoComplete: "email" },
          { name: "password", type: "password", label: t.password, hint: t.passwordHint, autoComplete: "new-password" },
          {
            name: "agree",
            type: "checkbox",
            label: (
              <>
                {before}
                <Link href={`/${lang}/privacy`} className="text-ink underline underline-offset-4" target="_blank">
                  {t.privacyLink}
                </Link>
                {after}
              </>
            ),
          },
        ]}
        submit={t.signUpButton}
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
          <p className="mt-4 text-center text-[0.95rem] text-mute">
            {t.haveAccount}{" "}
            <Link href={`/${lang}/sign-in`} className="font-medium text-ink underline underline-offset-4">
              {t.signInLink}
            </Link>
          </p>
        }
      />
    </AuthShell>
  );
}
