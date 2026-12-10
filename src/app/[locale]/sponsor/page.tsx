import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SponsorForm } from "@/components/SponsorForm";
import { getRankingOptions } from "@/lib/data";
import { getPricing, isPhase2, offers } from "@/lib/pricing";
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
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-black">🤝 {t.sponsorTitle}</h1>
      <p className="mt-2 text-zinc-600">{t.sponsorIntro}</p>
      <ul className="mt-5 grid gap-2 sm:grid-cols-2">
        {perks.map((p) => (
          <li key={p} className="card p-3 text-sm font-semibold">✅ {p}</li>
        ))}
      </ul>
      <Suspense fallback={<div className="mt-8 text-zinc-400">{t.loading}</div>}>
        <PricingAndForm locale={locale} />
      </Suspense>
      <p className="mt-8 text-xs leading-relaxed text-zinc-500">{t.sponsorLegal}</p>
    </div>
  );
}

async function PricingAndForm({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  const [options, pricing] = await Promise.all([getRankingOptions(), getPricing()]);
  const list = offers(pricing);
  const phase2 = isPhase2(pricing);
  const fmt = (n: number) => `${n.toLocaleString(locale === "en" ? "en-GB" : "fr-FR")} €`;
  const groups = [
    { key: "ranking", title: t.pricingRanking, items: list.filter((o) => o.target === "ranking") },
    { key: "category", title: t.pricingCategory, items: list.filter((o) => o.target === "category") },
  ];
  return (
    <>
      <h2 className="mt-10 text-2xl font-black">{t.pricingTitle}</h2>
      {pricing.launch_offer_enabled && pricing.launch_slots_left > 0 && (
        <div className="mt-4 rounded-2xl bg-yellow-100 p-4 text-sm font-bold text-yellow-900">🎁 {t.launchOffer(pricing.launch_slots_left)}</div>
      )}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {groups.map((g) => (
          <div key={g.key} className="card p-5">
            <h3 className="mb-3 font-black">{g.title}</h3>
            <ul className="flex flex-col gap-2 text-sm">
              {g.items.map((o) => (
                <li key={o.id} className="flex items-baseline justify-between gap-3 border-b border-zinc-100 pb-2 last:border-0">
                  <span>{locale === "en" ? o.short_en : o.short_fr}</span>
                  <span className="whitespace-nowrap font-black text-brand-700">
                    {o.price === null ? t.onQuote : `${phase2 ? t.fromPrice + " " : ""}${fmt(o.price)}`}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-zinc-500">{t.pricesExclTax}{phase2 ? ` ${t.phase2Note(pricing.cpm_eur)}` : ""}</p>
      <SponsorForm
        locale={locale}
        rankings={options.map((o) => ({ id: o.id, label: `${locale === "en" ? o.category.name_en : o.category.name_fr} · ${locale === "en" ? o.title_en : o.title_fr}` }))}
        offers={list.map((o) => ({ id: o.id, label: `${locale === "en" ? o.en : o.fr}${o.price === null ? "" : ` · ${fmt(o.price)}`}` }))}
      />
    </>
  );
}
