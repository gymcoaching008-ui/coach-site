"use client";

import { useActionState } from "react";
import { updateAccount, changePassword, type AccountResult } from "@/lib/athlete-actions";

type T = { details: string; name: string; language: string; save: string; saved: string; password: string; newPassword: string; changePassword: string; passwordChanged: string };
type Errors = { generic: string; weakPassword: string; samePassword: string; name: string };

const input = "block w-full rounded-2xl border border-line bg-white/80 px-4 py-3.5 text-[1.0625rem] outline-none transition-colors focus:border-pine focus:bg-white";
const btn = "btn inline-flex min-h-12 items-center rounded-full bg-pine px-6 font-medium text-paper disabled:cursor-wait disabled:opacity-70";

function Result({ r, ok, errors }: { r: AccountResult; ok: Record<string, string>; errors: Errors }) {
  if (!r) return <p role="status" className="sr-only" />;
  if (r.ok) return <p role="status" className="text-sm text-pine">✓ {ok[r.ok]}</p>;
  return <p role="alert" className="text-sm text-[#a3412b]">{errors[r.error as keyof Errors] ?? errors.generic}</p>;
}

export function AccountForms({ name, locale, t, errors }: { name: string; locale: "en" | "el"; t: T; errors: Errors }) {
  const [r1, a1, p1] = useActionState(updateAccount, null);
  const [r2, a2, p2] = useActionState(changePassword, null);
  const ok = { saved: t.saved, passwordChanged: t.passwordChanged };

  return (
    <div className="flex flex-col gap-6">
      <form action={a1} className="rounded-3xl border border-line bg-white/60 p-6 md:p-8">
        <h2 className="text-lg font-medium">{t.details}</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-[1fr_12rem]">
          <div>
            <label htmlFor="acc-name" className="mb-2 block text-[0.95rem] font-medium">{t.name}</label>
            <input id="acc-name" name="name" defaultValue={name} required autoComplete="name" className={input} />
          </div>
          <div>
            <label htmlFor="acc-locale" className="mb-2 block text-[0.95rem] font-medium">{t.language}</label>
            <select id="acc-locale" name="locale" defaultValue={locale} className={input}>
              <option value="el">Ελληνικά</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button type="submit" disabled={p1} className={btn}>{t.save}</button>
          <Result r={r1} ok={ok} errors={errors} />
        </div>
      </form>

      <form action={a2} className="rounded-3xl border border-line bg-white/60 p-6 md:p-8">
        <h2 className="text-lg font-medium">{t.password}</h2>
        <div className="mt-5 max-w-sm">
          <label htmlFor="acc-pw" className="mb-2 block text-[0.95rem] font-medium">{t.newPassword}</label>
          <input id="acc-pw" name="password" type="password" minLength={8} required autoComplete="new-password" className={input} />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button type="submit" disabled={p2} className={btn}>{t.changePassword}</button>
          <Result r={r2} ok={ok} errors={errors} />
        </div>
      </form>
    </div>
  );
}
