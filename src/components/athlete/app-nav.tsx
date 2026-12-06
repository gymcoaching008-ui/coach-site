"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

type Labels = { program: string; checkin: string; progress: string; account: string };

export function AppNav({ lang, labels }: { lang: string; labels: Labels }) {
  return (
    <Suspense fallback={<Links lang={lang} labels={labels} active={null} />}>
      <Live lang={lang} labels={labels} />
    </Suspense>
  );
}

function Live({ lang, labels }: { lang: string; labels: Labels }) {
  return <Links lang={lang} labels={labels} active={usePathname()} />;
}

function Links({ lang, labels, active }: { lang: string; labels: Labels; active: string | null }) {
  const items = [
    { href: `/${lang}/app`, label: labels.program, exact: true },
    { href: `/${lang}/app/check-ins`, label: labels.checkin },
    { href: `/${lang}/app/progress`, label: labels.progress },
    { href: `/${lang}/app/account`, label: labels.account },
  ];
  return (
    <nav aria-label={labels.program} className="-mx-6 overflow-x-auto px-6 md:mx-0 md:px-0">
      <ul className="flex min-w-max gap-1 border-b border-line">
        {items.map((it) => {
          const on = active !== null && (it.exact ? active === it.href : active.startsWith(it.href));
          return (
            <li key={it.href}>
              <Link
                href={it.href}
                aria-current={on ? "page" : undefined}
                className={`-mb-px block border-b-2 px-4 py-3 text-[0.95rem] transition-colors ${on ? "border-pine font-medium text-ink" : "border-transparent text-mute hover:text-ink"}`}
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
