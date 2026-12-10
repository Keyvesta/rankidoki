import Link from "next/link";
import { getDict, type Locale } from "@/lib/i18n";

export function Header({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  const other = locale === "fr" ? "en" : "fr";
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-brand-900/95 text-white backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href={`/${locale}`} className="flex items-center gap-2 text-xl font-black tracking-tight">
          <span className="rounded-lg bg-gradient-to-br from-yellow-300 to-orange-500 px-2 py-0.5 text-brand-900">R</span>
          Rankidoki
        </Link>
        <nav className="flex items-center gap-2 text-sm font-semibold">
          <Link href={`/${locale}/suggest`} className="hidden rounded-full px-3 py-1.5 hover:bg-white/10 sm:block">
            {t.suggestTitle}
          </Link>
          <Link href={`/${locale}/sponsor`} className="hidden rounded-full px-3 py-1.5 hover:bg-white/10 sm:block">
            {t.sponsorTitle}
          </Link>
          <Link href={`/${other}`} hrefLang={other} className="rounded-full border border-white/30 px-3 py-1.5 hover:bg-white/10">
            {other.toUpperCase()}
          </Link>
        </nav>
      </div>
    </header>
  );
}
