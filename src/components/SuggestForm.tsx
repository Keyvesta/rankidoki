"use client";
import { useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { Turnstile } from "./Turnstile";
import { getDict, type Locale } from "@/lib/i18n";

export function SuggestForm({ locale, rankings }: { locale: Locale; rankings: { id: string; label: string }[] }) {
  const t = getDict(locale);
  const params = useSearchParams();
  const [kind, setKind] = useState<"item" | "ranking" | "category">("item");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [token, setToken] = useState("");
  const onToken = useCallback((tk: string) => setToken(tk), []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = Object.fromEntries(new FormData(e.currentTarget).entries());
    const res = await fetch("/api/suggest", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...form, kind, locale, turnstileToken: token }),
    });
    setStatus(res.ok ? "done" : "error");
  }

  if (status === "done") return <div className="card mt-8 p-6 text-center font-semibold text-emerald-700">✅ {t.thanksSuggest}</div>;

  return (
    <form onSubmit={submit} className="card mt-8 flex flex-col gap-4 p-6">
      <div>
        <span className="label">{t.suggestKind}</span>
        <div className="flex flex-wrap gap-2">
          {(["item", "ranking", "category"] as const).map((k) => (
            <button type="button" key={k} onClick={() => setKind(k)} className={`btn ${kind === k ? "bg-brand-600 text-white" : "border border-zinc-300 bg-white"}`}>
              {k === "item" ? t.kindItem : k === "ranking" ? t.kindRanking : t.kindCategory}
            </button>
          ))}
        </div>
      </div>
      {kind === "item" && (
        <label>
          <span className="label">{t.ranking}</span>
          <select name="rankingId" className="input" defaultValue={params.get("ranking") ?? ""} required>
            <option value="" disabled>—</option>
            {rankings.map((r) => (
              <option key={r.id} value={r.id}>{r.label}</option>
            ))}
          </select>
        </label>
      )}
      <label>
        <span className="label">{t.name}</span>
        <input name="name" className="input" required minLength={2} maxLength={200} />
      </label>
      <label>
        <span className="label">{t.details}</span>
        <textarea name="details" className="input" rows={3} maxLength={2000} />
      </label>
      <label>
        <span className="label">{t.emailOptional}</span>
        <input name="email" type="email" className="input" maxLength={200} />
      </label>
      {/* Pot de miel anti-bot, invisible pour les humains */}
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <Turnstile onToken={onToken} />
      {status === "error" && <p className="text-sm text-red-600">{t.error}</p>}
      <button className="btn-primary self-start" disabled={status === "sending"}>{t.send}</button>
    </form>
  );
}
