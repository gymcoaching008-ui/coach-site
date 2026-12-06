import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { locales, hasLocale } from "@/content/locales";
import { getDictionary } from "./dictionaries";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://statharas.com"),
    title: dict.meta.title,
    description: dict.meta.description,
    alternates: { languages: { el: "/el", en: "/en", "x-default": "/el" } },
    openGraph: { siteName: "Stathis Statharas", locale: lang === "el" ? "el_GR" : "en_GB", type: "website" },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <html lang={lang}>
      <body className="min-h-dvh">
        <Header lang={lang} nav={dict.nav} />
        <main id="main">{children}</main>
        <Footer lang={lang} footer={dict.footer} nav={dict.nav} />
      </body>
    </html>
  );
}
