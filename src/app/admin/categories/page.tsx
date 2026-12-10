import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/supabase";
import { Flash } from "@/components/admin/Flash";
import { CategoryForm } from "@/components/admin/CategoryForm";

export default async function CategoriesPage({ searchParams }: PageProps<"/admin/categories">) {
  await requireAdmin();
  const { ok, error } = await searchParams;
  const { data: cats } = await db().from("categories").select("*").order("sort_order");
  const { data: rk } = await db().from("rankings").select("category_id");
  return (
    <>
      <h1 className="mb-5 text-2xl font-black">Catégories</h1>
      <Flash ok={ok} error={error} />
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-500">
            <tr><th className="p-3">Catégorie</th><th className="p-3">Slugs</th><th className="p-3">Classements</th><th className="p-3">Sponsor</th><th className="p-3">Statut</th><th className="p-3">Ordre</th></tr>
          </thead>
          <tbody>
            {(cats ?? []).map((c) => (
              <tr key={c.id} className="border-t border-zinc-100 hover:bg-zinc-50">
                <td className="p-3 font-bold"><Link href={`/admin/categories/${c.id}`} className="hover:text-brand-700">{c.icon} {c.name_fr}</Link></td>
                <td className="p-3 text-xs text-zinc-500">{c.slug} · {c.slug_en}</td>
                <td className="p-3"><Link className="underline" href={`/admin/rankings?category=${c.id}`}>{(rk ?? []).filter((r) => r.category_id === c.id).length}</Link></td>
                <td className="p-3">{c.sponsor_name ?? "–"}</td>
                <td className="p-3">{c.is_published ? "🟢 Publiée" : "⚪ Brouillon"}</td>
                <td className="p-3">{c.sort_order}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 id="new" className="mt-10 mb-3 text-xl font-black">Nouvelle catégorie</h2>
      <CategoryForm />
    </>
  );
}
