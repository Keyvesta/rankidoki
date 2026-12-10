import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import "../globals.css";

export const metadata: Metadata = { title: "Back-office · Rankidoki", robots: { index: false, follow: false } };

const nav = [
  { href: "/admin", label: "Tableau de bord" },
  { href: "/admin/categories", label: "Catégories" },
  { href: "/admin/rankings", label: "Classements" },
  { href: "/admin/suggestions", label: "Suggestions" },
  { href: "/admin/sponsors", label: "Sponsors" },
  { href: "/admin/pricing", label: "Tarifs" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-zinc-100">
        <header className="bg-brand-900 text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
            <Link href="/admin" className="text-lg font-black">Rankidoki · Admin</Link>
            <nav className="flex flex-wrap gap-1 text-sm font-semibold">
              {nav.map((n) => (
                <Link key={n.href} href={n.href} className="rounded-full px-3 py-1 hover:bg-white/10">{n.label}</Link>
              ))}
            </nav>
            <Link href="/fr" target="_blank" className="ml-auto text-sm text-white/70 hover:text-white">Voir le site ↗</Link>
          </div>
        </header>
        <div className="mx-auto max-w-7xl px-4 py-8">
          <Suspense fallback={<div className="text-zinc-400">Chargement…</div>}>{children}</Suspense>
        </div>
      </body>
    </html>
  );
}
