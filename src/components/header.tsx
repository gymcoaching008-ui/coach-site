"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Locale } from "@/content/locales";
import { brand } from "@/content/site";

type Nav = {
  coaching: string;
  results: string;
  story: string;
  contact: string;
  signIn: string;
  start: string;
  menu: string;
  close: string;
  switchLanguage: string;
  switchLanguageLabel: string;
};

export function Header({ lang, nav }: { lang: Locale; nav: Nav }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const other: Locale = lang === "el" ? "en" : "el";
  const otherPath = pathname.replace(/^\/(el|en)(?=\/|$)/, `/${other}`);

  const links = [
    { href: `/${lang}#packages`, label: nav.coaching },
    { href: `/${lang}/results`, label: nav.results },
    { href: `/${lang}/story`, label: nav.story },
    { href: `/${lang}/contact`, label: nav.contact },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-stage-line/70 bg-stage/85 backdrop-blur-md">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:bg-bronze focus:px-3 focus:py-2 focus:text-ink"
      >
        {lang === "el" ? "Μετάβαση στο περιεχόμενο" : "Skip to content"}
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-5 md:px-8">
        <Link href={`/${lang}`} className="font-display text-[1.75rem] font-extrabold leading-none tracking-tight">
          {brand.name}
        </Link>

        <nav aria-label="Main" className="hidden flex-1 lg:block">
          <ul className="flex gap-7 text-[0.95rem] text-dust">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-chalk">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-5 lg:ml-0">
          <Link
            href={otherPath}
            hrefLang={other}
            aria-label={nav.switchLanguageLabel}
            className="hidden text-[0.95rem] text-dust hover:text-chalk sm:block"
          >
            {nav.switchLanguage}
          </Link>
          <Link href={`/${lang}/sign-in`} className="hidden text-[0.95rem] text-dust hover:text-chalk sm:block">
            {nav.signIn}
          </Link>
          <Link
            href={`/${lang}/sign-up`}
            className="rounded-sm bg-bronze px-4 py-2 text-[0.95rem] font-semibold text-ink transition-colors hover:bg-bronze-bright"
          >
            {nav.start}
          </Link>
          <button
            type="button"
            className="-mr-2 p-2 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? nav.close : nav.menu}</span>
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              ) : (
                <path d="M4 8h16M4 16h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="border-t border-stage-line bg-stage px-5 pb-8 pt-4 lg:hidden">
          <ul className="space-y-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="block py-3 font-display text-3xl font-semibold" onClick={() => setOpen(false)}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex gap-6 border-t border-stage-line pt-6 text-dust">
            <Link href={`/${lang}/sign-in`}>{nav.signIn}</Link>
            <Link href={otherPath} hrefLang={other} aria-label={nav.switchLanguageLabel}>
              {nav.switchLanguage}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
