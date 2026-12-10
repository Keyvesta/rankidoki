import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/supabase";
import { Flash } from "@/components/admin/Flash";
import { RankingForm } from "@/components/admin/RankingForm";
import { ImportPanel } from "@/components/admin/ImportPanel";
import { PROMPT_TEMPLATE } from "@/lib/prompt-template";

export const maxDuration = 300;

export default async function RankingsPage({ searchParams }: PageProps<"/admin/rankings">) {
  await requireAdmin();
  const sp = await searchParams;
  const category = typeof sp.category === "string" ? sp.category : undefined;
  const qText = typeof sp.q === "string" ? sp.q.trim() : "";
  const { data: categories } = await db().from("categories").select("id, name_fr, icon").order("sort_order");
  let q = db().from("rankings").select("id, title_fr, slug, is_published, is_featured, sponsor_name, ai_generated_at, category_id, items(count)").order("sort_order").order("created_at", { ascending: false });
  if (category) q = q.eq("category_id", category);
  if (qText) q = q.ilike("title_fr", `%${qText}%`);
  const { data: rankings } = await q;
  const catName = new Map((categories ?? []).map((c) => [c.id, `${c.icon} ${c.name_fr}`]));

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-black">Classements</h1>
        <span className="text-sm text-zinc-500">{rankings?.length ?? 0}</span>
        <a href="#new" className="btn-primary ml-auto">+ Nouveau</a>
      </div>
      <Flash ok={sp.ok} error={sp.error} />
      <form className="mb-4 flex flex-wrap gap-2">
        <select name="category" defaultValue={category ?? ""} className="input max-w-xs">
          <option value="">Toutes les catégories</option>
          {(categories ?? []).map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name_fr}</option>)}
        </select>
        <input name="q" defaultValue={qText} placeholder="Rechercher…" className="input max-w-xs" />
        <button className="btn-ghost">Filtrer</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-500">
            <tr><th className="p-3">Classement</th><th className="p-3">Catégorie</th><th className="p-3">Éléments</th><th className="p-3">IA</th><th className="p-3">Sponsor</th><th className="p-3">Statut</th></tr>
          </thead>
          <tbody>
            {(rankings ?? []).map((r) => (
              <tr key={r.id} className="border-t border-zinc-100 hover:bg-zinc-50">
                <td className="p-3 font-bold"><Link className="hover:text-brand-700" href={`/admin/rankings/${r.id}`}>{r.title_fr}</Link></td>
                <td className="p-3 text-zinc-600">{catName.get(r.category_id)}</td>
                <td className="p-3">{(r.items as unknown as { count: number }[])[0]?.count ?? 0}</td>
                <td className="p-3 text-xs text-zinc-500">{r.ai_generated_at ? new Date(r.ai_generated_at).toLocaleDateString("fr-FR") : "–"}</td>
                <td className="p-3">{r.sponsor_name ?? "–"}</td>
                <td className="p-3">{r.is_published ? "🟢" : "⚪"} {r.is_featured ? "⭐" : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div id="new" className="mt-10" />
      <ImportPanel prompt={PROMPT_TEMPLATE} categories={categories ?? []} />
      <h2 className="mb-3 text-xl font-black">…ou créer un classement à la main</h2>
      <RankingForm categories={categories ?? []} defaultCategory={category} hasAiKey={Boolean(process.env.ANTHROPIC_API_KEY)} />
    </>
  );
}
