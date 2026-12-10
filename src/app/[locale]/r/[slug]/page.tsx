import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { ItemAvatar } from "@/components/ItemAvatar";
import { computeRanks, getRankingBySlug, MIN_VOTES_FOR_PEOPLE, type Item } from "@/lib/data";
import { getDict, isLocale, itemName, tr, type Dict, type Locale } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[locale]/r/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const r = await getRankingBySlug(slug);
  if (!r) return {};
  const title = tr(r, "sponsored_title", locale) || tr(r, "title", locale);
  const top3 = computeRanks(r.items).ai.slice(0, 3).map((i) => itemName(i, locale)).join(", ");
  const description =
    tr(r, "description", locale) ||
    (locale === "en"
      ? `${title}: the AI ranking vs the people's ranking. Top 3 by AI: ${top3}. Vote in duels!`
      : `${title} : le classement de l'IA contre celui du peuple. Top 3 IA : ${top3}. Vote en duel !`);
  return {
    title,
    description,
    alternates: { canonical: `/${locale}/r/${locale === "en" ? r.slug_en : r.slug}`, languages: { fr: `/fr/r/${r.slug}`, en: `/en/r/${r.slug_en}` } },
    openGraph: { title, description },
  };
}

export default function RankingPage({ params }: PageProps<"/[locale]/r/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-12 text-zinc-400">…</div>}>
      <RankingContent params={params} />
    </Suspense>
  );
}

async function RankingContent({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: l, slug } = await params;
  if (!isLocale(l)) notFound();
  const locale: Locale = l;
  const t = getDict(locale);
  const r = await getRankingBySlug(slug);
  if (!r) notFound();
  const { ai, people, aiRank, peopleRank } = computeRanks(r.items);
  const title = tr(r, "sponsored_title", locale) || tr(r, "title", locale);
  const localSlug = locale === "en" ? r.slug_en : r.slug;
  const catSlug = locale === "en" ? r.category.slug_en : r.category.slug;
  const peopleReady = r.totalVotes >= MIN_VOTES_FOR_PEOPLE;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: title,
    itemListOrder: "https://schema.org/ItemListOrderDescending",
    numberOfItems: ai.length,
    itemListElement: ai.slice(0, 20).map((it, i) => ({ "@type": "ListItem", position: i + 1, name: itemName(it, locale) })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="text-white" style={{ background: `linear-gradient(135deg, ${r.category.color ?? "#7c3aed"}, #2e1065)` }}>
        <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
          <Link href={`/${locale}/c/${catSlug}`} className="text-sm font-semibold text-white/75 hover:text-white">
            ← {r.category.icon} {tr(r.category, "name", locale)}
          </Link>
          <h1 className="mt-3 max-w-3xl text-3xl font-black leading-tight sm:text-5xl">{title}</h1>
          {tr(r, "description", locale) && <p className="mt-3 max-w-2xl text-white/85">{tr(r, "description", locale)}</p>}
          {r.sponsor_name && (
            <a href={r.sponsor_url ?? "#"} target="_blank" rel="sponsored noopener" className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm">
              {r.sponsor_logo_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.sponsor_logo_url} alt="" className="h-5 w-auto" />
              )}
              {t.presentedBy} <strong>{r.sponsor_name}</strong>
            </a>
          )}
          {r.sponsor_name && tr(r, "sponsor_disclaimer", locale) && (
            <p className="mt-2 max-w-2xl text-xs text-white/70">{tr(r, "sponsor_disclaimer", locale)}</p>
          )}
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link href={`/${locale}/r/${localSlug}/play`} className="btn bg-yellow-300 px-7 py-3.5 text-base text-brand-900 shadow-xl hover:bg-yellow-200">
              ⚔️ {t.playCta}
            </Link>
            <span className="text-sm text-white/75">{t.votes(r.totalVotes)}</span>
          </div>
          <p className="mt-3 max-w-xl text-sm text-white/70">{t.playHint}</p>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 lg:grid-cols-2">
        <Column title={`🤖 ${t.aiRanking}`} accent="border-sky-400">
          {ai.map((it) => (
            <Row key={it.id} item={it} rank={aiRank.get(it.id)!} other={peopleReady ? peopleRank.get(it.id) : undefined} otherLabel={t.peopleShort} locale={locale} t={t} showComment />
          ))}
        </Column>
        <Column title={`👥 ${t.peopleRanking}`} accent="border-orange-400">
          {!peopleReady && (
            <div className="mb-3 rounded-xl bg-orange-50 p-3 text-sm text-orange-800">
              {t.peopleBuilding}{" "}
              <Link className="font-bold underline" href={`/${locale}/r/${localSlug}/play`}>{t.play} →</Link>
            </div>
          )}
          {people.map((it) => (
            <Row key={it.id} item={it} rank={peopleRank.get(it.id)!} other={aiRank.get(it.id)} otherLabel={t.aiShort} locale={locale} t={t} dimmed={!peopleReady} />
          ))}
        </Column>
      </div>

      <div className="mx-auto max-w-6xl px-4">
        <AdSlot label={t.adLabel} houseText={t.adHouse} houseHref={`/${locale}/sponsor?ranking=${r.id}`} />
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={`/${locale}/suggest?ranking=${r.id}`} className="btn-ghost">💡 {t.suggestItem}</Link>
          {!r.sponsor_name && <Link href={`/${locale}/sponsor?ranking=${r.id}`} className="btn-ghost">🤝 {t.sponsorCta}</Link>}
        </div>
      </div>
    </>
  );
}

function Column({ title, accent, children }: { title: string; accent: string; children: React.ReactNode }) {
  return (
    <section className={`card border-t-4 ${accent} p-4 sm:p-5`}>
      <h2 className="mb-4 text-xl font-black">{title}</h2>
      <ol className="flex flex-col gap-2">{children}</ol>
    </section>
  );
}

function Row({ item, rank, other, otherLabel, locale, t, showComment, dimmed }: { item: Item; rank: number; other?: number; otherLabel: string; locale: Locale; t: Dict; showComment?: boolean; dimmed?: boolean }) {
  const name = itemName(item, locale);
  const comment = showComment ? tr(item, "ai_comment", locale) : "";
  const medal = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : null;
  return (
    <li className={`flex items-start gap-3 rounded-xl p-2 hover:bg-zinc-50 ${dimmed ? "opacity-60" : ""}`}>
      <div className="w-8 shrink-0 pt-2 text-center text-lg font-black text-zinc-400">{medal ?? rank}</div>
      <ItemAvatar name={name} src={item.image_url} size={44} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-bold">{name}</span>
          {other !== undefined && <span className="text-xs text-zinc-400">{otherLabel} #{other}</span>}
        </div>
        {tr(item, "description", locale) && <div className="text-xs text-zinc-500">{tr(item, "description", locale)}</div>}
        {comment && <div className="mt-1 text-sm text-zinc-600">{comment}</div>}
      </div>
      {item.affiliate_url && (
        <a href={item.affiliate_url} target="_blank" rel="sponsored nofollow noopener" className="shrink-0 self-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-100">
          {tr(item, "affiliate_label", locale) || t.buy}
        </a>
      )}
    </li>
  );
}
