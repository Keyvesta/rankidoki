import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/supabase";
import { Flash } from "@/components/admin/Flash";
import { RankingForm } from "@/components/admin/RankingForm";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { ItemAvatar } from "@/components/ItemAvatar";
import { ImportPanel } from "@/components/admin/ImportPanel";
import { fillPrompt } from "@/lib/prompt-template";
import { addItems, aiPropose, aiRank, deleteItem, deleteRanking, resetVotes, saveItem } from "../../actions";

export const maxDuration = 300;

export default async function EditRanking({ params, searchParams }: PageProps<"/admin/rankings/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;
  const [{ data: r }, { data: categories }, { data: items }] = await Promise.all([
    db().from("rankings").select("*").eq("id", id).maybeSingle(),
    db().from("categories").select("id, name_fr, slug, icon").order("sort_order"),
    db().from("items").select("*").eq("ranking_id", id).order("ai_rank", { ascending: true, nullsFirst: false }).order("created_at"),
  ]);
  if (!r) notFound();
  const list = items ?? [];
  const peopleOrder = [...list].sort((a, b) => Number(b.elo) - Number(a.elo));
  const peopleRank = new Map(peopleOrder.map((it, i) => [it.id, i + 1]));
  const totalVotes = list.reduce((s, i) => s + i.wins, 0);
  const hasAiKey = Boolean(process.env.ANTHROPIC_API_KEY);
  const category = (categories ?? []).find((c) => c.id === r.category_id);
  const prompt = fillPrompt({
    category: category?.slug ?? "",
    title: r.title_fr,
    count: Math.max(list.length, 12),
    criteria: r.ai_criteria,
    existing: list.map((i) => i.name),
  });

  return (
    <>
      <Link href={`/admin/rankings?category=${r.category_id}`} className="text-sm text-zinc-500">← Classements</Link>
      <div className="mb-5 mt-2 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-black">{r.title_fr}</h1>
        <Link href={`/fr/r/${r.slug}`} target="_blank" className="text-sm text-brand-700 underline">Voir FR ↗</Link>
        <Link href={`/en/r/${r.slug_en}`} target="_blank" className="text-sm text-brand-700 underline">EN ↗</Link>
        <span className="ml-auto text-sm text-zinc-500">{list.length} éléments · {totalVotes} votes · IA : {r.ai_generated_at ? `${new Date(r.ai_generated_at).toLocaleString("fr-FR")} (${r.ai_model})` : "jamais"}</span>
      </div>
      <Flash ok={sp.ok} error={sp.error} />

      <ImportPanel prompt={prompt} rankingId={r.id} />

      {/* --------------- IA via API (seulement si ANTHROPIC_API_KEY) --------------- */}
      {hasAiKey && <section className="card mb-6 grid gap-4 border-2 border-brand-200 p-5 lg:grid-cols-2">
        <form action={aiRank} className="flex flex-col gap-3">
          <input type="hidden" name="ranking_id" value={r.id} />
          <h2 className="text-lg font-black">🤖 Classer avec l&apos;IA</h2>
          <p className="text-sm text-zinc-600">Reclasse tous les éléments actifs selon les critères secrets et réécrit les commentaires FR/EN. À relancer après ajout d&apos;éléments ou pour intégrer l&apos;actualité.</p>
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="web_search" /> Recherche web (actualité)</label>
          <SubmitButton pendingText="L'IA réfléchit… (20-60 s)">Générer le classement IA</SubmitButton>
        </form>
        <form action={aiPropose} className="flex flex-col gap-3">
          <input type="hidden" name="ranking_id" value={r.id} />
          <h2 className="text-lg font-black">✨ Proposer des éléments</h2>
          <p className="text-sm text-zinc-600">L&apos;IA ajoute de nouveaux éléments (sans doublon), avec descriptions FR/EN.</p>
          <div className="flex items-center gap-3">
            <input type="number" name="count" defaultValue={10} min={1} max={40} className="input w-24" />
            <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="web_search" /> Recherche web</label>
          </div>
          <SubmitButton pendingText="L'IA cherche… (20-60 s)" className="btn-ghost">Ajouter avec l&apos;IA</SubmitButton>
        </form>
      </section>}

      {/* ---------------------------- Éléments ---------------------------- */}
      <section className="card mb-6 p-5">
        <h2 className="mb-3 text-lg font-black">Éléments ({list.length})</h2>
        <div className="flex flex-col divide-y divide-zinc-100">
          {list.map((it) => (
            <details key={it.id} className="group py-2">
              <summary className="flex cursor-pointer list-none items-center gap-3">
                <span className="w-10 text-center font-black text-sky-600" title="Rang IA">{it.ai_rank ?? "–"}</span>
                <ItemAvatar name={it.name} src={it.image_url} size={36} />
                <span className={`font-bold ${it.is_active ? "" : "text-zinc-400 line-through"}`}>{it.name}</span>
                <span className="text-xs text-zinc-500">{it.description_fr}</span>
                <span className="ml-auto flex items-center gap-3 text-xs">
                  {it.affiliate_url && <span className="rounded bg-emerald-100 px-2 py-0.5 text-emerald-700">affilié</span>}
                  <span className="text-orange-600" title="Rang peuple / Elo">👥 #{peopleRank.get(it.id)} · {Math.round(Number(it.elo))}</span>
                  <span className="text-zinc-400">{it.wins}V/{it.losses}D · 👑{it.champion_count}</span>
                  <span className="text-brand-700 group-open:hidden">Modifier ▾</span>
                </span>
              </summary>
              <form action={saveItem} className="mt-3 grid gap-3 rounded-xl bg-zinc-50 p-4 sm:grid-cols-4">
                <input type="hidden" name="id" value={it.id} />
                <input type="hidden" name="ranking_id" value={r.id} />
                <In label="Nom" name="name" v={it.name} />
                <In label="Nom EN (si différent)" name="name_en" v={it.name_en} />
                <In label="Description FR" name="description_fr" v={it.description_fr} />
                <In label="Description EN" name="description_en" v={it.description_en} />
                <In label="URL image" name="image_url" v={it.image_url} />
                <label>
                  <span className="label">…ou uploader (2 Mo max)</span>
                  <input type="file" name="image_file" accept="image/*" className="text-xs" />
                </label>
                <In label="Rang IA" name="ai_rank" v={it.ai_rank?.toString()} />
                <label className="flex items-center gap-2 pt-5 text-sm font-semibold"><input type="checkbox" name="is_active" defaultChecked={it.is_active} /> Actif</label>
                <In label="Lien d'affiliation" name="affiliate_url" v={it.affiliate_url} cls="sm:col-span-2" />
                <In label="Libellé bouton FR" name="affiliate_label_fr" v={it.affiliate_label_fr} />
                <In label="Libellé bouton EN" name="affiliate_label_en" v={it.affiliate_label_en} />
                <In label="Commentaire IA FR" name="ai_comment_fr" v={it.ai_comment_fr} cls="sm:col-span-2" />
                <In label="Commentaire IA EN" name="ai_comment_en" v={it.ai_comment_en} cls="sm:col-span-2" />
                <div className="flex gap-2 sm:col-span-4">
                  <SubmitButton>Enregistrer</SubmitButton>
                </div>
              </form>
              <form action={deleteItem} className="mt-2">
                <input type="hidden" name="id" value={it.id} />
                <input type="hidden" name="ranking_id" value={r.id} />
                <SubmitButton className="text-xs font-semibold text-red-600 underline" confirm={`Supprimer « ${it.name} » ?`}>Supprimer cet élément</SubmitButton>
              </form>
            </details>
          ))}
        </div>
        <form action={addItems} className="mt-5 flex flex-col gap-2 border-t border-zinc-100 pt-4">
          <input type="hidden" name="ranking_id" value={r.id} />
          <span className="label">Ajout en masse : une ligne par élément — Nom | description FR | Nom EN | description EN</span>
          <textarea name="lines" rows={4} className="input font-mono" placeholder={"Zinédine Zidane | France · Champion du monde 1998\nLe Parrain | Coppola · 1972 | The Godfather | Coppola · 1972"} />
          <div><SubmitButton className="btn-ghost">Ajouter</SubmitButton></div>
        </form>
      </section>

      {/* ---------------------------- Réglages ---------------------------- */}
      <h2 className="mb-3 text-lg font-black">Réglages du classement</h2>
      <RankingForm r={r} categories={categories ?? []} hasAiKey={hasAiKey} />

      <div className="mt-8 flex flex-wrap gap-3">
        <form action={resetVotes}>
          <input type="hidden" name="id" value={r.id} />
          <SubmitButton className="btn-ghost" confirm="Remettre à zéro tous les votes de ce classement ?">Remettre les votes à zéro</SubmitButton>
        </form>
        <form action={deleteRanking}>
          <input type="hidden" name="id" value={r.id} />
          <SubmitButton className="btn bg-red-600 text-white" confirm="Supprimer définitivement ce classement, ses éléments et ses votes ?">Supprimer le classement</SubmitButton>
        </form>
      </div>
    </>
  );
}

function In({ label, name, v, cls = "" }: { label: string; name: string; v?: string | null; cls?: string }) {
  return (
    <label className={cls}>
      <span className="label">{label}</span>
      <input name={name} defaultValue={v ?? ""} className="input" />
    </label>
  );
}
