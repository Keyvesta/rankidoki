import Link from "next/link";
import { getDict, type Locale } from "@/lib/i18n";

export function Footer({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  return (
    <footer className="mt-16 border-t border-zinc-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm text-zinc-600 sm:grid-cols-3">
        <div>
          <div className="mb-2 text-lg font-black text-zinc-900">Rankidoki</div>
          <p>{t.footerAbout}</p>
        </div>
        <div className="flex flex-col gap-2">
          <Link href={`/${locale}/suggest`} className="hover:text-brand-700">{t.suggestTitle}</Link>
          <Link href={`/${locale}/sponsor`} className="hover:text-brand-700">{t.sponsorTitle}</Link>
          <Link href={`/${locale}/legal`} className="hover:text-brand-700">{t.legal}</Link>
        </div>
        <div className="text-zinc-400 sm:text-right">© Rankidoki</div>
      </div>
    </footer>
  );
}
