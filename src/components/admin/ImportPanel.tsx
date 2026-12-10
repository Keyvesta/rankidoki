import { importRanking } from "@/app/admin/actions";
import { CopyButton } from "./CopyButton";
import { SubmitButton } from "./SubmitButton";

/**
 * Import d'un classement généré dans Claude (claude.ai), sans crédit API :
 * 1. copier le prompt, 2. le coller dans Claude, 3. coller le JSON ici.
 */
export function ImportPanel({ prompt, rankingId, categories }: { prompt: string; rankingId?: string; categories?: { id: string; name_fr: string; icon: string | null }[] }) {
  const isNew = !rankingId;
  return (
    <section className="card mb-6 border-2 border-brand-200 p-5">
      <h2 className="text-lg font-black">{isNew ? "📥 Importer un classement depuis Claude" : "📥 Mettre à jour le classement IA depuis Claude"}</h2>
      <ol className="mt-2 list-decimal pl-5 text-sm text-zinc-600">
        <li>Copie le prompt{isNew ? " et remplace les [CROCHETS]" : " (déjà pré-rempli avec ce classement)"}.</li>
        <li>Colle-le dans une nouvelle discussion Claude, puis copie sa réponse JSON.</li>
        <li>Colle le JSON ci-dessous et valide. Les votes du peuple sont conservés.</li>
      </ol>
      <details className="mt-3">
        <summary className="cursor-pointer text-sm font-semibold text-brand-700">Voir le prompt</summary>
        <pre className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap rounded-xl bg-zinc-900 p-4 text-xs text-zinc-100">{prompt}</pre>
      </details>
      <div className="mt-3"><CopyButton text={prompt} /></div>
      <form action={importRanking} className="mt-4 flex flex-col gap-3">
        {rankingId && <input type="hidden" name="ranking_id" value={rankingId} />}
        {isNew && categories && (
          <label>
            <span className="label">Catégorie (sinon celle indiquée dans le JSON)</span>
            <select name="category_id" className="input" defaultValue="">
              <option value="">— d&apos;après le JSON —</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name_fr}</option>)}
            </select>
          </label>
        )}
        <textarea name="json" rows={8} required className="input font-mono text-xs" placeholder='{ "title_fr": "…", "items": [ … ] }' />
        <div className="flex flex-wrap items-center gap-4">
          {isNew ? (
            <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="publish" defaultChecked /> Publier directement</label>
          ) : (
            <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="update_meta" /> Remplacer aussi titres et descriptions</label>
          )}
          <SubmitButton pendingText="Import en cours…">{isNew ? "Importer" : "Mettre à jour"}</SubmitButton>
        </div>
      </form>
    </section>
  );
}
