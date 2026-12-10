"use client";
import { useState } from "react";
import { getDict, type Locale } from "@/lib/i18n";

export function ShareButtons({ url, text, locale }: { url: string; text: string; locale: Locale }) {
  const t = getDict(locale);
  const [copied, setCopied] = useState(false);
  const enc = encodeURIComponent;

  async function nativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Rankidoki", text, url });
        return;
      } catch {
        /* annulé */
      }
    }
    await navigator.clipboard.writeText(`${text} ${url}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const links = [
    { label: "WhatsApp", href: `https://wa.me/?text=${enc(`${text} ${url}`)}`, cls: "bg-[#25D366]" },
    { label: "X", href: `https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(url)}`, cls: "bg-black" },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`, cls: "bg-[#1877F2]" },
  ];

  return (
    <div className="mt-6 flex flex-wrap justify-center gap-2">
      <button onClick={nativeShare} className="btn bg-white text-brand-900 hover:bg-zinc-100">
        📤 {copied ? t.copied : t.share}
      </button>
      {links.map((l) => (
        <a key={l.label} href={l.href} target="_blank" rel="noopener" className={`btn text-white ${l.cls}`}>
          {l.label}
        </a>
      ))}
    </div>
  );
}
