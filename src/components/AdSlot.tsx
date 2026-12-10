"use client";
import Link from "next/link";
import { useEffect } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * Emplacement publicitaire.
 * - Si NEXT_PUBLIC_ADSENSE_CLIENT est défini : bannière Google AdSense.
 * - Sinon : "pub maison" qui pousse le sponsoring (on monétise même sans régie).
 */
export function AdSlot({ slot, label, houseText, houseHref, className = "" }: { slot?: string; label: string; houseText: string; houseHref: string; className?: string }) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  const adSlot = slot || process.env.NEXT_PUBLIC_ADSENSE_SLOT;

  useEffect(() => {
    if (!client || !adSlot) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* bloqueur de pub : on ignore */
    }
  }, [client, adSlot]);

  return (
    <div className={`w-full ${className}`}>
      <div className="mb-1 text-center text-[10px] uppercase tracking-widest text-zinc-400">{label}</div>
      {client && adSlot ? (
        <ins className="adsbygoogle block min-h-[90px]" data-ad-client={client} data-ad-slot={adSlot} data-ad-format="auto" data-full-width-responsive="true" />
      ) : (
        <Link href={houseHref} className="flex min-h-[90px] items-center justify-center rounded-2xl border-2 border-dashed border-brand-200 bg-brand-50 px-4 text-center text-sm font-semibold text-brand-700 hover:bg-brand-100">
          {houseText} →
        </Link>
      )}
    </div>
  );
}
