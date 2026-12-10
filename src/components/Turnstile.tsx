"use client";
import Script from "next/script";
import { useEffect, useRef } from "react";

declare global {
  interface Window {
    turnstile?: { render: (el: HTMLElement, opts: Record<string, unknown>) => string };
  }
}

/** Captcha Cloudflare Turnstile (gratuit, invisible la plupart du temps). Rien si non configuré. */
export function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const ref = useRef<HTMLDivElement>(null);
  const rendered = useRef(false);

  useEffect(() => {
    if (!siteKey) return;
    const timer = setInterval(() => {
      if (window.turnstile && ref.current && !rendered.current) {
        rendered.current = true;
        window.turnstile.render(ref.current, { sitekey: siteKey, callback: onToken });
        clearInterval(timer);
      }
    }, 200);
    return () => clearInterval(timer);
  }, [siteKey, onToken]);

  if (!siteKey) return null;
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />
      <div ref={ref} className="mt-2" />
    </>
  );
}
