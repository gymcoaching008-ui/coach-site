"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Locale } from "@/content/locales";
import { brand } from "@/content/site";

type Nav = {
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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const other: Locale = lang === "el" ? "en" : "el";
  const otherPath = pathname.replace(/^\/(el|en)(?=\/|$)/, `/${other}`);

  const links = [
    { href: `/${lang}#approach`, label: nav.approach },
    { href: `/${lang}#plans`, label: nav.plans },
    { href: `/${lang}#about`, label: nav.about },
    { href: `/${lang}#faq`, label: nav.faq },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? "border-b border-line bg-paper/90 backdrop-blur-md" : "border-b border-transparent"
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:bg-ink focus:px-3 focus:py-2 focus:text-paper"
      >
        {nav.skip}
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-10 px-6 md:h-20 md:px-10">
        <Link href={`/${lang}`} className="text-xl font-semibold tracking-[-0.02em]">
          {brand.name}
        </Link>

        <nav aria-label="Main" className="hidden flex-1 md:block">
          <ul className="flex gap-8 text-[0.95rem] text-mute">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-ink">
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
            className="hidden text-mute hover:text-ink sm:block"
          >
            {nav.switchLanguage}
          </Link>
          <Link href={`/${lang}/sign-in`} className="hidden text-mute hover:text-ink sm:block">
            {nav.signIn}
          </Link>
          <Link
            href={`/${lang}/sign-up`}
            className="rounded-full bg-pine px-5 py-2 font-medium text-paper transition-colors hover:bg-pine-deep"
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
