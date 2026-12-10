import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SponsorForm } from "@/components/SponsorForm";
import { getRankingOptions } from "@/lib/data";
import { getDict, isLocale, type Locale } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[locale]/sponsor">): Promise<Metadata> {
  const { locale } = await params;
  const t = getDict(isLocale(locale) ? locale : "fr");
  return { title: t.sponsorTitle, description: t.sponsorIntro };
}

export default async function SponsorPage({ params }: PageProps<"/[locale]/sponsor">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);
  const perks =
    locale === "en"
      ? ["Your brand in the ranking title", "Logo + link on the page and results screen", "Visible in every social share", "Affiliate links to your products"]
      : ["Votre marque dans le titre du classement", "Logo + lien sur la page et l'écran de résultats", "Visible dans chaque partage social", "Liens d'affiliation vers vos produits"];
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-black">🤝 {t.sponsorTitle}</h1>
      <p className="mt-2 text-zinc-600">{t.sponsorIntro}</p>
      <ul className="mt-5 grid gap-2 sm:grid-cols-2">
        {perks.map((p) => (
          <li key={p} className="card p-3 text-sm font-semibold">✅ {p}</li>
        ))}
      </ul>
      <Suspense fallback={<div className="mt-8 text-zinc-400">{t.loading}</div>}>
        <Options locale={locale} />
      </Suspense>
    </div>
  );
}

async function Options({ locale }: { locale: Locale }) {
  const options = await getRankingOptions();
  return (
    <SponsorForm
      locale={locale}
      rankings={options.map((o) => ({ id: o.id, label: `${locale === "en" ? o.category.name_en : o.category.name_fr} · ${locale === "en" ? o.title_en : o.title_fr}` }))}
    />
  );
}
