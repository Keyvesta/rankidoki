import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { RankingCard } from "@/components/RankingCard";
import { AdSlot } from "@/components/AdSlot";
import { getCategoryBySlug } from "@/lib/data";
import { getDict, isLocale, tr, type Locale } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[locale]/c/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const data = await getCategoryBySlug(slug);
  if (!data) return {};
  const c = data.category;
  return {
    title: `${tr(c, "name", locale)} : ${getDict(locale).allRankings.toLowerCase()}`,
    description: tr(c, "description", locale),
    alternates: { canonical: `/${locale}/c/${locale === "en" ? c.slug_en : c.slug}`, languages: { fr: `/fr/c/${c.slug}`, en: `/en/c/${c.slug_en}` } },
  };
}

export default function CategoryPage({ params }: PageProps<"/[locale]/c/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-12 text-zinc-400">…</div>}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: l, slug } = await params;
  if (!isLocale(l)) notFound();
  const locale: Locale = l;
  const t = getDict(locale);
  const data = await getCategoryBySlug(slug);
  if (!data) notFound();
  const { category: c, rankings } = data;
  return (
    <>
      <section className="text-white" style={{ background: `linear-gradient(135deg, ${c.color ?? "#7c3aed"}, #2e1065)` }}>
        <div className="mx-auto max-w-6xl px-4 py-12">
          <Link href={`/${locale}`} className="text-sm text-white/70 hover:text-white">← Rankidoki</Link>
          <h1 className="mt-3 text-4xl font-black">
            {c.icon} {tr(c, "name", locale)}
          </h1>
          {tr(c, "description", locale) && <p className="mt-3 max-w-2xl text-white/85">{tr(c, "description", locale)}</p>}
          {c.sponsor_name && (
            <a href={c.sponsor_url ?? "#"} target="_blank" rel="sponsored noopener" className="mt-4 inline-block rounded-full bg-white/15 px-3 py-1 text-sm">
              {t.presentedBy} <strong>{c.sponsor_name}</strong>
            </a>
          )}
          {c.sponsor_name && tr(c, "sponsor_disclaimer", locale) && (
            <p className="mt-2 max-w-2xl text-xs text-white/70">{tr(c, "sponsor_disclaimer", locale)}</p>
          )}
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-4 py-10">
        {rankings.length === 0 ? (
          <p className="text-zinc-500">{t.noRankings}</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rankings.map((r) => (
              <RankingCard key={r.id} ranking={r} locale={locale} />
            ))}
          </div>
        )}
        <AdSlot className="mt-10" label={t.adLabel} houseText={t.adHouse} houseHref={`/${locale}/sponsor`} />
      </div>
    </>
  );
}
