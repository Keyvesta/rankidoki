import Link from "next/link";
import type { Category, Ranking } from "@/lib/data";
import { getDict, tr, type Locale } from "@/lib/i18n";

export function RankingCard({ ranking, category, locale }: { ranking: Ranking; category?: Category; locale: Locale }) {
  const t = getDict(locale);
  const slug = locale === "en" ? ranking.slug_en : ranking.slug;
  const title = tr(ranking, "sponsored_title", locale) || tr(ranking, "title", locale);
  return (
    <Link
      href={`/${locale}/r/${slug}`}
      className="card group flex flex-col justify-between gap-4 p-5 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg"
    >
      <div>
        {category && (
          <div className="mb-2 text-xs font-bold uppercase tracking-wide" style={{ color: category.color ?? undefined }}>
            {category.icon} {tr(category, "name", locale)}
          </div>
        )}
        <h3 className="text-lg font-extrabold leading-tight text-zinc-900 group-hover:text-brand-700">{title}</h3>
        {ranking.sponsor_name && (
          <div className="mt-1 text-xs text-zinc-500">
            {t.presentedBy} <strong>{ranking.sponsor_name}</strong>
          </div>
        )}
      </div>
      <div className="flex items-center gap-2 text-xs font-bold">
        <span className="rounded-full bg-sky-100 px-2.5 py-1 text-sky-700">🤖 {t.aiShort}</span>
        <span className="text-zinc-400">vs</span>
        <span className="rounded-full bg-orange-100 px-2.5 py-1 text-orange-700">👥 {t.peopleShort}</span>
        <span className="ml-auto rounded-full bg-brand-600 px-3 py-1 text-white">{t.play} →</span>
      </div>
    </Link>
  );
}
