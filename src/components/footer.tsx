import Link from "next/link";
import type { Locale } from "@/content/locales";
import { brand } from "@/content/site";

type Props = {
  lang: Locale;
  footer: { contact: string; privacy: string; terms: string; rights: string };
  nav: { plans: string; results: string; about: string; contact: string };
};

const tap = "inline-flex min-h-11 items-center hover:text-ink";

export async function Footer({ lang, footer, nav }: Props) {
  const year = await currentYear();

  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 text-[0.95rem] text-mute md:grid-cols-12 md:px-10">
        <div className="md:col-span-4">
          <p className="text-lg font-semibold tracking-[-0.02em] text-ink">{brand.name}</p>
          <ul className="mt-2 flex flex-wrap gap-x-6">
            <li><Link className={tap} href={`/${lang}#plans`}>{nav.plans}</Link></li>
            <li><Link className={tap} href={`/${lang}/results`}>{nav.results}</Link></li>
            <li><Link className={tap} href={`/${lang}/about`}>{nav.about}</Link></li>
            <li><Link className={tap} href={`/${lang}/contact`}>{nav.contact}</Link></li>
          </ul>
        </div>
        <div className="md:col-span-4">
          <p className="text-ink">{footer.contact}</p>
          <a href={`mailto:${brand.email}`} className={tap}>{brand.email}</a>
        </div>
        <ul className="flex gap-6 md:col-span-4 md:justify-end" hidden={brand.social.length === 0}>
          {brand.social.map((s) => (
            <li key={s.name}>
              <a href={s.href} className={tap} rel="noopener noreferrer" target="_blank">{s.name}</a>
            </li>
          ))}
        </ul>
        <div className="flex flex-col border-t border-line pt-4 text-sm sm:flex-row sm:items-center sm:justify-between md:col-span-12">
          <p>© {year} {brand.fullName}. {footer.rights}</p>
          <span className="flex gap-6">
            <Link href={`/${lang}/terms`} className={tap}>{footer.terms}</Link>
            <Link href={`/${lang}/privacy`} className={tap}>{footer.privacy}</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}

async function currentYear() {
  "use cache";
  return new Date().getFullYear();
}
