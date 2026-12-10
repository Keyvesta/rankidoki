import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { RankingCard } from "@/components/RankingCard";
import { AdSlot } from "@/components/AdSlot";
import { getCategories, getFeaturedRankings } from "@/lib/data";
import { getDict, isLocale, tr, type Locale } from "@/lib/i18n";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);
  return (
    <>
      <section className="relative overflow-hidden bg-brand-900 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(250,204,21,0.25),transparent_40%),radial-gradient(circle_at_80%_60%,rgba(236,72,153,0.3),transparent_45%)]" />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-yellow-300">🤖 {t.aiShort} vs 👥 {t.peopleShort}</p>
          <h1 className="max-w-3xl text-4xl font-black leading-[1.05] sm:text-6xl">{t.heroTitle}</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/80">{t.heroSubtitle}</p>
          <a href="#featured" className="btn mt-8 bg-yellow-300 text-brand-900 hover:bg-yellow-200">
            {t.heroCta} ⚡
          </a>
        </div>
      </section>
      <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-12 text-zinc-400">{t.loading}</div>}>
        <HomeContent locale={locale} />
      </Suspense>
    </>
  );
}

async function HomeContent({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  const [categories, featured] = await Promise.all([getCategories(), getFeaturedRankings(12)]);
  return (
    <div className="mx-auto max-w-6xl px-4">
      <section className="py-10">
        <h2 className="mb-5 text-2xl font-black">{t.categories}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/${locale}/c/${locale === "en" ? c.slug_en : c.slug}`}
              className="card flex flex-col items-start gap-2 p-4 transition hover:-translate-y-0.5 hover:shadow-lg"
              style={{ borderTop: `4px solid ${c.color ?? "#7c3aed"}` }}
            >
              <span className="text-3xl">{c.icon}</span>
              <span className="font-extrabold">{tr(c, "name", locale)}</span>
              <span className="text-xs text-zinc-500">{t.rankingsCount(c.rankingCount)}</span>
            </Link>
          ))}
        </div>
      </section>

      <AdSlot label={t.adLabel} houseText={t.adHouse} houseHref={`/${locale}/sponsor`} />

      <section id="featured" className="scroll-mt-20 py-10">
        <h2 className="mb-5 text-2xl font-black">{t.featured}</h2>
        {featured.length === 0 ? (
          <p className="text-zinc-500">{t.noRankings}</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((r) => (
              <RankingCard key={r.id} ranking={r} category={r.category} locale={locale} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
