"use client";
import { useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { Turnstile } from "./Turnstile";
import { getDict, type Locale } from "@/lib/i18n";

export function SponsorForm({ locale, rankings, offers }: { locale: Locale; rankings: { id: string; label: string }[]; offers: { id: string; label: string }[] }) {
  const t = getDict(locale);
  const params = useSearchParams();
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [token, setToken] = useState("");
  const onToken = useCallback((tk: string) => setToken(tk), []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = Object.fromEntries(new FormData(e.currentTarget).entries());
    const res = await fetch("/api/sponsor", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...form, locale, turnstileToken: token }),
    });
    setStatus(res.ok ? "done" : "error");
  }

  if (status === "done") return <div className="card mt-8 p-6 text-center font-semibold text-emerald-700">✅ {t.thanksSponsor}</div>;

  return (
    <form onSubmit={submit} className="card mt-8 grid gap-4 p-6 sm:grid-cols-2">
      <label className="sm:col-span-2">
        <span className="label">{t.offer}</span>
        <select name="offer" className="input" defaultValue={params.get("offer") ?? "ranking_month"}>
          {offers.map((o) => (
            <option key={o.id} value={o.id}>{o.label}</option>
          ))}
        </select>
      </label>
      <label className="sm:col-span-2">
        <span className="label">{t.target}</span>
        <select name="rankingId" className="input" defaultValue={params.get("ranking") ?? ""}>
          <option value="">{t.anyTarget}</option>
          {rankings.map((r) => (
            <option key={r.id} value={r.id}>{r.label}</option>
          ))}
        </select>
      </label>
      <label>
        <span className="label">{t.company}</span>
        <input name="company" className="input" required minLength={2} />
      </label>
      <label>
        <span className="label">{t.contactName}</span>
        <input name="contactName" className="input" />
      </label>
      <label>
        <span className="label">{t.email}</span>
        <input name="email" type="email" className="input" required />
      </label>
      <label>
        <span className="label">{t.phone}</span>
        <input name="phone" className="input" />
      </label>
      <label className="sm:col-span-2">
        <span className="label">{t.budget}</span>
        <input name="budget" className="input" />
      </label>
      <label className="sm:col-span-2">
        <span className="label">{t.message}</span>
        <textarea name="message" className="input" rows={4} />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="sm:col-span-2"><Turnstile onToken={onToken} /></div>
      {status === "error" && <p className="text-sm text-red-600 sm:col-span-2">{t.error}</p>}
      <button className="btn-primary justify-self-start" disabled={status === "sending"}>{t.send}</button>
    </form>
  );
}
