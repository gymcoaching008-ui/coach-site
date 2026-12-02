import Link from "next/link";
import type { Locale } from "@/content/locales";
import { brand } from "@/content/site";

type Props = {
  lang: Locale;
  nav: { coaching: string; results: string; story: string; contact: string };
  footer: { tagline: string; pages: string; follow: string; contact: string; privacy: string; rights: string };
};

export async function Footer({ lang, nav, footer }: Props) {
  const year = await currentYear();
  const pages = [
    { href: `/${lang}#packages`, label: nav.coaching },
    { href: `/${lang}/results`, label: nav.results },
    { href: `/${lang}/story`, label: nav.story },
    { href: `/${lang}/contact`, label: nav.contact },
  ];

  return (
    <footer className="border-t border-stage-line bg-stage text-dust">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-12 md:px-8">
        <div className="md:col-span-5">
          <p className="font-display text-4xl font-extrabold text-chalk">{brand.name}</p>
          <p className="mt-3 max-w-[32ch]">{footer.tagline}</p>
        </div>
        <FooterList title={footer.pages} className="md:col-span-2">
          {pages.map((p) => (
            <li key={p.href}>
              <Link href={p.href} className="hover:text-chalk">{p.label}</Link>
            </li>
          ))}
        </FooterList>
        <FooterList title={footer.follow} className="md:col-span-2">
          {brand.social.map((s) => (
            <li key={s.name}>
              <a href={s.href} className="hover:text-chalk" rel="noopener noreferrer" target="_blank">{s.name}</a>
            </li>
          ))}
        </FooterList>
        <FooterList title={footer.contact} className="md:col-span-3">
          <li>
            <a href={`mailto:${brand.email}`} className="hover:text-chalk">{brand.email}</a>
          </li>
        </FooterList>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-2 border-t border-stage-line px-5 py-6 text-sm sm:flex-row sm:justify-between md:px-8">
        <p>
          © {year} {brand.fullName}. {footer.rights}
        </p>
        <Link href={`/${lang}/privacy`} className="hover:text-chalk">{footer.privacy}</Link>
      </div>
    </footer>
  );
}

function FooterList({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <h2 className="font-semibold text-chalk">{title}</h2>
      <ul className="mt-3 space-y-2">{children}</ul>
    </div>
  );
}

async function currentYear() {
  "use cache";
  return new Date().getFullYear();
}
