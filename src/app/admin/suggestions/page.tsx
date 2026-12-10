import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/supabase";
import { Flash } from "@/components/admin/Flash";
import { moderateSuggestion } from "../actions";

const KIND = { item: "Élément", ranking: "Classement", category: "Catégorie" } as Record<string, string>;

export default async function SuggestionsPage({ searchParams }: PageProps<"/admin/suggestions">) {
  await requireAdmin();
  const sp = await searchParams;
  const status = sp.status === "approved" || sp.status === "rejected" ? sp.status : "pending";
  const { data } = await db()
    .from("suggestions")
    .select("*, ranking:rankings(title_fr)")
    .eq("status", status)
    .order("created_at", { ascending: false })
    .limit(200);
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-black">Suggestions</h1>
        <nav className="ml-auto flex gap-2 text-sm">
          {["pending", "approved", "rejected"].map((s) => (
            <a key={s} href={`?status=${s}`} className={`rounded-full px-3 py-1 ${s === status ? "bg-brand-600 text-white" : "bg-white"}`}>
              {s === "pending" ? "À modérer" : s === "approved" ? "Acceptées" : "Refusées"}
            </a>
          ))}
        </nav>
      </div>
      <Flash ok={sp.ok} error={sp.error} />
      {(data ?? []).length === 0 && <p className="text-zinc-500">Rien ici.</p>}
      <div className="flex flex-col gap-3">
        {(data ?? []).map((s) => (
          <div key={s.id} className="card p-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
              <span className="rounded bg-brand-100 px-2 py-0.5 font-bold text-brand-700">{KIND[s.kind]}</span>
              {s.ranking?.title_fr && <span>→ {s.ranking.title_fr}</span>}
              <span>· {new Date(s.created_at).toLocaleString("fr-FR")} · {s.locale}</span>
              {s.email && <span>· {s.email}</span>}
            </div>
            {status === "pending" ? (
              <form action={moderateSuggestion} className="mt-2 flex flex-wrap items-end gap-2">
                <input type="hidden" name="id" value={s.id} />
                <label className="min-w-48 flex-1">
                  <span className="label">Nom (modifiable)</span>
                  <input name="name" defaultValue={s.name} className="input" />
                </label>
                {s.kind === "item" && (
                  <label className="min-w-48 flex-1">
                    <span className="label">Description courte</span>
                    <input name="description_fr" className="input" />
                  </label>
                )}
                <button name="decision" value="approve" className="btn bg-emerald-600 text-white">Accepter</button>
                <button name="decision" value="reject" className="btn-ghost">Refuser</button>
              </form>
            ) : (
              <div className="mt-2 font-bold">{s.name}</div>
            )}
            {s.details && <p className="mt-2 text-sm text-zinc-600">{s.details}</p>}
          </div>
        ))}
      </div>
    </>
  );
}
