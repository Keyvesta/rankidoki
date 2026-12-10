import type { Metadata } from "next";
import Script from "next/script";
import { notFound } from "next/navigation";
import "../globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getDict, isLocale, locales } from "@/lib/i18n";
import { siteUrl } from "@/lib/utils";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = getDict(isLocale(locale) ? locale : "fr");
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `Rankidoki · ${t.siteTagline}`, template: "%s · Rankidoki" },
    description: t.heroSubtitle,
    openGraph: { siteName: "Rankidoki", type: "website", locale: locale === "en" ? "en_US" : "fr_FR" },
    twitter: { card: "summary_large_image" },
    alternates: { languages: { fr: "/fr", en: "/en" } },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const adsClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  return (
    <html lang={locale}>
      <body className="min-h-screen">
        <Header locale={locale} />
        <main>{children}</main>
        <Footer locale={locale} />
        {adsClient && (
          <Script
            async
            strategy="afterInteractive"
            crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsClient}`}
          />
        )}
        {process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN && (
          <Script defer strategy="afterInteractive" data-domain={process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN} src="https://plausible.io/js/script.js" />
        )}
      </body>
    </html>
  );
}
