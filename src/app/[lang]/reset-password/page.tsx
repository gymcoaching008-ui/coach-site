import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale } from "@/content/locales";
import { getDictionary } from "../dictionaries";
import { pageMeta } from "../meta";
import { AuthShell } from "@/components/auth-shell";
import { StubForm } from "@/components/stub-form";
import { requestPasswordReset } from "@/lib/auth-actions";

export const generateMetadata = ({ params }: PageProps<"/[lang]/reset-password">) =>
  pageMeta(params, (d) => d.auth.resetMeta, "/reset-password");

export default async function ResetPassword({ params }: PageProps<"/[lang]/reset-password">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = (await getDictionary(lang)).auth;

  return (
    <AuthShell title={t.resetTitle} lead={t.resetLead} panelTitle={t.panelTitle} steps={t.panelSteps}>
      <StubForm
        action={requestPasswordReset}
        hidden={{ lang }}
        fields={[{ name: "email", type: "email", label: t.email, autoComplete: "email" }]}
        submit={t.resetButton}
        pending={t.pendingLabel}
        messages={{
          required: t.required,
          invalidEmail: t.invalidEmail,
          shortPassword: t.shortPassword,
          mustAgree: t.mustAgree,
          results: t.results,
        }}
        footer={
          <p className="mt-4 text-center text-[0.95rem]">
            <Link href={`/${lang}/sign-in`} className="link text-mute hover:text-ink">{t.backToSignIn}</Link>
          </p>
        }
      />
    </AuthShell>
  );
}
