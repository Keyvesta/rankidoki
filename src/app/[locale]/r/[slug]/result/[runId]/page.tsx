import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { ItemAvatar } from "@/components/ItemAvatar";
import { ShareButtons } from "@/components/ShareButtons";
import { computeRanks, getCategoryBySlug, getRankingBySlug, getRunResult } from "@/lib/data";
import { getDict, isLocale, itemName, tr, type Locale } from "@/lib/i18n";
import { siteUrl } from "@/lib/utils";

type Params = Promise<{ locale: string; slug: string; runId: string }>;

async function load(params: Params) {
  const { locale, slug, runId } = await params;
  if (!isLocale(locale)) return null;
  const [run, ranking] = await Promise.all([getRunResult(runId), getRankingBySlug(slug)]);
  if (!run || !ranking || run.ranking_id !== ranking.id) return null;
  const champion = ranking.items.find((i) => i.id === run.champion_id);
  if (!champion) return null;
  return { locale: locale as Locale, ranking, champion, runId };
}

export async function generateMetadata({ params }: PageProps<"/[locale]/r/[slug]/result/[runId]">): Promise<Metadata> {
  const d = await load(params);
  if (!d) return {};
  const t = getDict(d.locale);
  const title = t.resultTitle(itemName(d.champion, d.locale));
  return {
    title,
    description: t.shareText(itemName(d.champion, d.locale), tr(d.ranking, "title", d.locale)),
    robots: { index: false },
    openGraph: { title, images: [`/api/og?run=${d.runId}&locale=${d.locale}`] },
    twitter: { card: "summary_large_image", images: [`/api/og?run=${d.runId}&locale=${d.locale}`] },
  };
}

export default function ResultPage({ params }: PageProps<"/[locale]/r/[slug]/result/[runId]">) {
  return (
    <Suspense fallback={<div className="min-h-[70vh]" />}>
      <ResultContent params={params} />
    </Suspense>
  );
}

async function ResultContent({ params }: { params: Params }) {
  const d = await load(params);
  if (!d) notFound();
  const { locale, ranking, champion, runId } = d;
  const t = getDict(locale);
  const { aiRank, peopleRank } = computeRanks(ranking.items);
  const name = itemName(champion, locale);
  const title = tr(ranking, "sponsored_title", locale) || tr(ranking, "title", locale);
  const localSlug = locale === "en" ? ranking.slug_en : ranking.slug;
  const cat = await getCategoryBySlug(ranking.category.slug);
  const others = (cat?.rankings ?? []).filter((r) => r.id !== ranking.id).slice(0, 4);
  const url = `${siteUrl()}/${locale}/r/${localSlug}/result/${runId}`;

  return (
    <div className="text-white" style={{ background: `linear-gradient(160deg, ${ranking.category.color ?? "#7c3aed"}, #1e0b45 70%)` }}>
      <div className="mx-auto max-w-3xl px-4 py-10 text-center">
        <div className="text-sm font-semibold text-white/70">{title}</div>
        <div className="mt-2 text-xs font-bold uppercase tracking-widest text-yellow-300">🏆 {t.yourWinner}</div>
        <div className="animate-pop mx-auto mt-5 flex max-w-sm flex-col items-center gap-3 rounded-3xl bg-white p-6 text-zinc-900 shadow-2xl">
          <ItemAvatar name={name} src={champion.image_url} size={140} />
          <div className="text-3xl font-black">{name}</div>
          {tr(champion, "description", locale) && <div className="text-sm text-zinc-500">{tr(champion, "description", locale)}</div>}
          {champion.affiliate_url && (
            <a href={champion.affiliate_url} target="_blank" rel="sponsored nofollow noopener" className="btn mt-1 bg-emerald-600 text-white hover:bg-emerald-700">
              {tr(champion, "affiliate_label", locale) || t.buy} →
            </a>
          )}
        </div>

        <div className="mx-auto mt-6 grid max-w-sm grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/10 p-4">
            <div className="text-xs font-bold uppercase text-orange-300">👥 {t.rankPeople}</div>
            <div className="text-4xl font-black">#{peopleRank.get(champion.id)}</div>
          </div>
          <div className="rounded-2xl bg-white/10 p-4">
            <div className="text-xs font-bold uppercase text-sky-300">🤖 {t.rankAi}</div>
            <div className="text-4xl font-black">{aiRank.get(champion.id) ? `#${aiRank.get(champion.id)}` : "–"}</div>
          </div>
        </div>
        {tr(champion, "ai_comment", locale) && (
          <p className="mx-auto mt-4 max-w-md text-sm text-white/80">
            <strong>{t.aiComment} :</strong> {tr(champion, "ai_comment", locale)}
          </p>
        )}

        <ShareButtons url={url} text={t.shareText(name, title)} locale={locale} />

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={`/${locale}/r/${localSlug}/play`} className="btn bg-yellow-300 text-brand-900 hover:bg-yellow-200">⚔️ {t.playAgain}</Link>
          <Link href={`/${locale}/r/${localSlug}`} className="btn border border-white/40 text-white hover:bg-white/10">{t.seeRankings}</Link>
        </div>
      </div>

      <div className="bg-zinc-50 py-8 text-zinc-900">
        <div className="mx-auto max-w-3xl px-4">
          <AdSlot label={t.adLabel} houseText={t.adHouse} houseHref={`/${locale}/sponsor?ranking=${ranking.id}`} />
          {others.length > 0 && (
            <>
              <h2 className="mt-8 mb-3 text-xl font-black">{t.moreRankings}</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {others.map((r) => (
                  <Link key={r.id} href={`/${locale}/r/${locale === "en" ? r.slug_en : r.slug}/play`} className="card p-4 font-bold hover:border-brand-300">
                    ⚔️ {tr(r, "title", locale)}
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
