"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Labels = { label: string; overview: string; leads: string; athletes: string; payments: string; site: string };

// Reads the address to highlight the current tab. The layout wraps it in
// <Suspense> with <AdminNavLinks active={null}> as the fallback.
export function AdminNav({ lang, labels }: { lang: string; labels: Labels }) {
  return <AdminNavLinks lang={lang} labels={labels} active={usePathname()} />;
}

export function AdminNavLinks({ lang, labels, active }: { lang: string; labels: Labels; active: string | null }) {
  const items = [
    { href: `/${lang}/admin`, label: labels.overview, exact: true },
    { href: `/${lang}/admin/leads`, label: labels.leads },
    { href: `/${lang}/admin/athletes`, label: labels.athletes },
    { href: `/${lang}/admin/payments`, label: labels.payments },
    { href: `/${lang}/admin/site`, label: labels.site },
  ];
  return (
    <nav aria-label={labels.label} className="-mx-6 overflow-x-auto px-6 md:mx-0 md:px-0">
      <ul className="flex min-w-max gap-1 border-b border-line">
        {items.map((it) => {
          const on = active !== null && (it.exact ? active === it.href : active.startsWith(it.href));
          return (
            <li key={it.href}>
              <Link
                href={it.href}
                aria-current={on ? "page" : undefined}
                className={`-mb-px block border-b-2 px-4 py-3 text-[0.95rem] transition-colors ${
                  on ? "border-pine font-medium text-ink" : "border-transparent text-mute hover:text-ink"
                }`}
              >
                {it.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
