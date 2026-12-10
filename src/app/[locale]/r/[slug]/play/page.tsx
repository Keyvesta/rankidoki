import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Game } from "@/components/Game";
import { getRankingBySlug } from "@/lib/data";
import { isLocale, tr } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[locale]/r/[slug]/play">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const r = await getRankingBySlug(slug);
  if (!r) return {};
  return { title: `⚔️ ${tr(r, "title", locale)}`, robots: { index: false } };
}

export default function PlayPage({ params }: PageProps<"/[locale]/r/[slug]/play">) {
  return (
    <Suspense fallback={<div className="min-h-[70vh]" />}>
      <PlayContent params={params} />
    </Suspense>
  );
}

async function PlayContent({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const r = await getRankingBySlug(slug);
  if (!r) notFound();
  return (
    <Game
      locale={locale}
      rankingId={r.id}
      title={tr(r, "sponsored_title", locale) || tr(r, "title", locale)}
      slug={locale === "en" ? r.slug_en : r.slug}
      color={r.category.color ?? "#7c3aed"}
    />
  );
}
