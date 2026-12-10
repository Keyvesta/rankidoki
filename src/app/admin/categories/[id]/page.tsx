import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/supabase";
import { Flash } from "@/components/admin/Flash";
import { CategoryForm } from "@/components/admin/CategoryForm";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { deleteCategory } from "../../actions";

export default async function EditCategory({ params, searchParams }: PageProps<"/admin/categories/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const { ok, error } = await searchParams;
  const { data: c } = await db().from("categories").select("*").eq("id", id).maybeSingle();
  if (!c) notFound();
  return (
    <>
      <Link href="/admin/categories" className="text-sm text-zinc-500">← Catégories</Link>
      <div className="mb-5 mt-2 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-black">{c.icon} {c.name_fr}</h1>
        <Link href={`/fr/c/${c.slug}`} target="_blank" className="text-sm text-brand-700 underline">Voir ↗</Link>
        <Link href={`/admin/rankings?category=${c.id}`} className="btn-ghost ml-auto">Classements de la catégorie</Link>
      </div>
      <Flash ok={ok} error={error} />
      <CategoryForm c={c} />
      <form action={deleteCategory} className="mt-8">
        <input type="hidden" name="id" value={c.id} />
        <SubmitButton className="btn bg-red-600 text-white" confirm="Supprimer la catégorie ET tous ses classements ? Action irréversible.">Supprimer la catégorie</SubmitButton>
      </form>
    </>
  );
}
