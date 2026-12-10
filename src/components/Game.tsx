"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ItemAvatar } from "./ItemAvatar";
import { getDict, type Locale } from "@/lib/i18n";

type GameItem = { id: string; name: string; description: string; image: string | null };

/**
 * Jeu "King of the Hill" : le gagnant du duel reste en jeu
 * et affronte le suivant, jusqu'au grand vainqueur.
 * Toute la logique est vérifiée côté serveur (anti-triche).
 */
export function Game({ locale, rankingId, title, slug, color }: { locale: Locale; rankingId: string; title: string; slug: string; color: string }) {
  const t = getDict(locale);
  const router = useRouter();
  const [runId, setRunId] = useState<string | null>(null);
  const [sequence, setSequence] = useState<string[]>([]);
  const [items, setItems] = useState<Record<string, GameItem>>({});
  const [championId, setChampionId] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const started = useRef(false);

  const start = useCallback(async () => {
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/play/start", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ rankingId, locale }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "error");
      setRunId(data.runId);
      setItems(data.items);
      setSequence(data.sequence);
      setChampionId(data.sequence[0]);
      setStep(1);
    } catch (e) {
      setError(messageFor((e as Error).message, t));
    } finally {
      setBusy(false);
    }
  }, [rankingId, locale, t]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    start();
  }, [start]);

  const challengerId = sequence[step];
  const total = Math.max(sequence.length - 1, 1);

  async function choose(winnerId: string) {
    if (!runId || busy) return;
    setBusy(true);
    setPicked(winnerId);
    setError(null);
    try {
      const res = await fetch("/api/play/vote", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ runId, winnerId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "error");
      if (data.done) {
        router.push(`/${locale}/r/${slug}/result/${runId}`);
        return;
      }
      // Petite pause pour l'animation, puis duel suivant
      await new Promise((r) => setTimeout(r, 250));
      setChampionId(winnerId);
      setStep((s) => s + 1);
      setPicked(null);
      setBusy(false);
    } catch (e) {
      setPicked(null);
      setBusy(false);
      setError(messageFor((e as Error).message, t));
    }
  }

  const a = championId ? items[championId] : null;
  const b = challengerId ? items[challengerId] : null;

  return (
    <div className="min-h-[80vh] text-white" style={{ background: `linear-gradient(160deg, ${color}, #1e0b45 70%)` }}>
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="flex items-center justify-between gap-3">
          <Link href={`/${locale}/r/${slug}`} className="text-sm font-semibold text-white/70 hover:text-white">← {title}</Link>
          {runId && <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">{t.duelOf(Math.min(step, total), total)}</span>}
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15">
          <div className="h-full bg-yellow-300 transition-all duration-300" style={{ width: `${((step - 1) / total) * 100}%` }} />
        </div>
        <h1 className="mt-6 text-center text-2xl font-black sm:text-3xl">{title}</h1>
        <p className="mt-1 text-center text-sm text-white/70">{t.chooseHint}</p>

        {error && (
          <div className="mx-auto mt-6 max-w-md rounded-xl bg-red-500/20 p-3 text-center text-sm">
            {error}{" "}
            {!runId && (
              <button onClick={start} className="ml-2 font-bold underline">{t.playAgain}</button>
            )}
          </div>
        )}

        {!a || !b ? (
          !error && <div className="py-24 text-center text-white/70">{t.loading}</div>
        ) : (
          <div key={`${a.id}-${b.id}`} className="mt-8 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-6">
            <Choice item={a} onClick={() => choose(a.id)} disabled={busy} state={picked ? (picked === a.id ? "win" : "lose") : null} crown />
            <div className="rounded-full bg-yellow-300 px-3 py-2 text-sm font-black uppercase text-brand-900 shadow-lg">{t.or}</div>
            <Choice item={b} onClick={() => choose(b.id)} disabled={busy} state={picked ? (picked === b.id ? "win" : "lose") : null} />
          </div>
        )}
      </div>
    </div>
  );
}

function Choice({ item, onClick, disabled, state, crown }: { item: GameItem; onClick: () => void; disabled: boolean; state: "win" | "lose" | null; crown?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`animate-pop group relative flex min-w-0 flex-col items-center gap-2 rounded-3xl bg-white p-3 text-zinc-900 shadow-2xl transition sm:p-6 ${
        state === "win" ? "scale-105 ring-4 ring-yellow-300" : state === "lose" ? "scale-95 opacity-40" : "hover:-translate-y-1 hover:ring-4 hover:ring-white/60"
      }`}
    >
      {crown && <span className="absolute -top-4 text-2xl" title="King of the Hill">👑</span>}
      <ItemAvatar name={item.name} src={item.image} responsive className="h-20 w-20 sm:h-32 sm:w-32" />
      <span className="break-words text-center text-sm font-black leading-tight sm:text-xl">{item.name}</span>
      {item.description && <span className="text-center text-xs text-zinc-500 sm:text-sm">{item.description}</span>}
    </button>
  );
}

function messageFor(code: string, t: ReturnType<typeof getDict>) {
  if (code === "too_fast") return t.tooFast;
  if (code === "rate_limited") return t.rateLimited;
  if (code === "not_enough_items") return t.notEnoughItems;
  return t.error;
}
