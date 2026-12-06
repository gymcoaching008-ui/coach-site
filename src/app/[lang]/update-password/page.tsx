import { notFound } from "next/navigation";
import { hasLocale } from "@/content/locales";
import { getDictionary } from "../dictionaries";
import { pageMeta } from "../meta";
import { AuthShell } from "@/components/auth-shell";
import { StubForm } from "@/components/stub-form";
import { updatePassword } from "@/lib/auth-actions";

export const generateMetadata = ({ params }: PageProps<"/[lang]/update-password">) =>
  pageMeta(params, (d) => d.auth.updateMeta, "/update-password");

// Reached from the reset-password email: /auth/confirm signs the visitor in,
// then sends them here to choose a new password.
export default async function UpdatePassword({ params }: PageProps<"/[lang]/update-password">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = (await getDictionary(lang)).auth;

  return (
    <AuthShell title={t.updateTitle} lead={t.updateLead} panelTitle={t.panelTitle} steps={t.panelSteps}>
      <StubForm
        action={updatePassword}
        hidden={{ lang }}
        fields={[{ name: "password", type: "password", label: t.newPassword, hint: t.passwordHint, autoComplete: "new-password" }]}
        submit={t.updateButton}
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
      />
    </AuthShell>
  );
}
