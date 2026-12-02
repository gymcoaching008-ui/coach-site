"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Locale } from "@/content/locales";
import { brand } from "@/content/site";

type Nav = {
  results: string;
  contact: string;
  approach: string;
  plans: string;
  about: string;
  faq: string;
  signIn: string;
  start: string;
  menu: string;
  close: string;
  skip: string;
  switchLanguage: string;
  switchLanguageLabel: string;
};

export function Header({ lang, nav }: { lang: Locale; nav: Nav }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? h.scrollTop / max : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const other: Locale = lang === "el" ? "en" : "el";
  const otherPath = pathname.replace(/^\/(el|en)(?=\/|$)/, `/${other}`);

  const links = [
    { href: `/${lang}#plans`, label: nav.plans },
    { href: `/${lang}/results`, label: nav.results },
    { href: `/${lang}/about`, label: nav.about },
    { href: `/${lang}/contact`, label: nav.contact },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line/70 bg-paper/80 backdrop-blur-xl">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:bg-ink focus:px-3 focus:py-2 focus:text-paper"
      >
        {nav.skip}
      </a>
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-10 px-6 md:h-[76px] md:px-8">
        <Link href={`/${lang}`} className="text-[21px] font-semibold tracking-[-0.03em]">
          {brand.name}
        </Link>

        <nav aria-label="Main" className="hidden flex-1 md:block">
          <ul className="flex gap-8 text-[0.95rem] text-mute">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="link hover:text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-6 text-[0.95rem] md:ml-0">
          <Link
            href={otherPath}
            hrefLang={other}
            aria-label={nav.switchLanguageLabel}
            className="link hidden text-mute hover:text-ink sm:block"
          >
            {nav.switchLanguage}
          </Link>
          <Link href={`/${lang}/sign-in`} className="link hidden text-mute hover:text-ink sm:block">
            {nav.signIn}
          </Link>
          <Link
            href={`/${lang}/sign-up`}
            className="btn inline-flex min-h-11 items-center rounded-full bg-pine px-5 font-medium text-paper"
          >
            {nav.start}
          </Link>
          <button
            type="button"
            className="-mr-2 p-2 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? nav.close : nav.menu}</span>
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
              {open ? (
                <path d="M5 5l12 12M17 5L5 17" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              ) : (
                <path d="M3 8h16M3 14h16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="-mb-px h-px origin-left bg-pine"
        style={{ transform: `scaleX(${progress})` }}
      />

      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="px-6 pb-8 pt-2 md:hidden">
          <ul>
            {links.map((l) => (
              <li key={l.href} className="border-b border-line">
                <Link href={l.href} className="block py-4 text-2xl font-light" onClick={() => setOpen(false)}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex gap-8 text-mute">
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
