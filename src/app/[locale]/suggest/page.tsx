import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SuggestForm } from "@/components/SuggestForm";
import { getRankingOptions } from "@/lib/data";
import { getDict, isLocale, type Locale } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[locale]/suggest">): Promise<Metadata> {
  const { locale } = await params;
  return { title: getDict(isLocale(locale) ? locale : "fr").suggestTitle };
}

export default async function SuggestPage({ params }: PageProps<"/[locale]/suggest">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-black">💡 {t.suggestTitle}</h1>
      <p className="mt-2 text-zinc-600">{t.suggestIntro}</p>
      <Suspense fallback={<div className="mt-8 text-zinc-400">{t.loading}</div>}>
        <Options locale={locale} />
      </Suspense>
    </div>
  );
}

async function Options({ locale }: { locale: Locale }) {
  const options = await getRankingOptions();
  return (
    <SuggestForm
      locale={locale}
      rankings={options.map((o) => ({ id: o.id, label: `${locale === "en" ? o.category.name_en : o.category.name_fr} · ${locale === "en" ? o.title_en : o.title_fr}` }))}
    />
  );
}
