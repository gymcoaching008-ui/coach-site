import { notFound } from "next/navigation";
import { hasLocale } from "@/content/locales";
import { getDictionary } from "../dictionaries";
import { Suspense } from "react";
import { AdminNav, AdminNavLinks } from "@/components/admin/admin-nav";
import { SignOutButton } from "@/components/sign-out-button";

export default async function AdminLayout({ children, params }: LayoutProps<"/[lang]/admin">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = (await getDictionary(lang)).admin;
  return (
    <div className="mx-auto max-w-[1200px] px-6 pt-24 pb-24 md:px-8 md:pt-28">
      <div className="flex flex-col-reverse gap-2 md:flex-row md:items-end md:justify-between md:gap-4">
        <div className="min-w-0 md:flex-1">
          <Suspense fallback={<AdminNavLinks lang={lang} labels={t.nav} active={null} />}>
            <AdminNav lang={lang} labels={t.nav} />
          </Suspense>
        </div>
        <div className="self-end md:pb-1.5"><SignOutButton lang={lang} label={(await getDictionary(lang)).app.signOut} /></div>
      </div>
      <div className="pt-10">{children}</div>
    </div>
  );
}
