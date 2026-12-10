import { saveRanking } from "@/app/admin/actions";
import { Area, Field } from "./CategoryForm";
import { SubmitButton } from "./SubmitButton";

export type RankingRow = {
  id?: string;
  category_id?: string;
  slug?: string;
  slug_en?: string;
  title_fr?: string;
  title_en?: string;
  description_fr?: string | null;
  description_en?: string | null;
  ai_criteria?: string | null;
  duel_size?: number;
  is_published?: boolean;
  is_featured?: boolean;
  sort_order?: number;
  sponsor_name?: string | null;
  sponsor_url?: string | null;
  sponsor_logo_url?: string | null;
  sponsored_title_fr?: string | null;
  sponsored_title_en?: string | null;
  sponsor_disclaimer_fr?: string | null;
  sponsor_disclaimer_en?: string | null;
};

export function RankingForm({ r = {}, categories, defaultCategory, hasAiKey = false }: { r?: RankingRow; categories: { id: string; name_fr: string; icon: string | null }[]; defaultCategory?: string; hasAiKey?: boolean }) {
  const isNew = !r.id;
  return (
    <form action={saveRanking} className="card grid gap-4 p-5 sm:grid-cols-2">
      {r.id && <input type="hidden" name="id" value={r.id} />}
      <label className="sm:col-span-2">
        <span className="label">Catégorie *</span>
        <select name="category_id" className="input" defaultValue={r.category_id ?? defaultCategory ?? ""} required>
          <option value="" disabled>—</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.icon} {c.name_fr}</option>
          ))}
        </select>
      </label>
      <Field label="Titre FR *" name="title_fr" value={r.title_fr} required />
      <Field label="Titre EN (auto = FR si vide)" name="title_en" value={r.title_en} />
      {!isNew && <Field label="Slug FR" name="slug" value={r.slug} />}
      {!isNew && <Field label="Slug EN" name="slug_en" value={r.slug_en} />}
      <Area label="Description FR (SEO)" name="description_fr" value={r.description_fr} />
      <Area label="Description EN (SEO)" name="description_en" value={r.description_en} />
      <Area
        label="🔒 Critères IA secrets (jamais affichés)"
        name="ai_criteria"
        value={r.ai_criteria}
        rows={4}
        className="sm:col-span-2"
        placeholder="Ex : palmarès collectif 30 %, records individuels 25 %, longévité 15 %, impact sur le jeu 20 %, matchs décisifs 10 %…"
      />
      <div className="grid grid-cols-2 gap-3 sm:col-span-2 sm:grid-cols-4">
        <Field label="Taille d'une partie" name="duel_size" value={String(r.duel_size ?? 10)} type="number" />
        <Field label="Ordre" name="sort_order" value={String(r.sort_order ?? 100)} type="number" />
        <label className="flex items-center gap-2 pt-5 text-sm font-semibold">
          <input type="checkbox" name="is_published" defaultChecked={r.is_published ?? true} /> Publié
        </label>
        <label className="flex items-center gap-2 pt-5 text-sm font-semibold">
          <input type="checkbox" name="is_featured" defaultChecked={r.is_featured ?? false} /> À la une
        </label>
      </div>
      <fieldset className="grid gap-3 rounded-xl border border-dashed border-zinc-300 p-4 sm:col-span-2 sm:grid-cols-2">
        <legend className="px-2 text-xs font-bold uppercase text-zinc-500">Naming sponsorisé</legend>
        <Field label="Nom du sponsor" name="sponsor_name" value={r.sponsor_name} />
        <Field label="URL sponsor (lien sponsorisé)" name="sponsor_url" value={r.sponsor_url} />
        <Field label="Titre sponsorisé FR" name="sponsored_title_fr" value={r.sponsored_title_fr} />
        <Field label="Titre sponsorisé EN" name="sponsored_title_en" value={r.sponsored_title_en} />
        <Field label="URL du logo" name="sponsor_logo_url" value={r.sponsor_logo_url} className="sm:col-span-2" />
        <Field label="Mention légale FR (paris : ANJ, alcool : loi Évin)" name="sponsor_disclaimer_fr" value={r.sponsor_disclaimer_fr} />
        <Field label="Mention légale EN" name="sponsor_disclaimer_en" value={r.sponsor_disclaimer_en} />
      </fieldset>
      {isNew && hasAiKey && (
        <fieldset className="grid gap-3 rounded-xl border-2 border-brand-200 bg-brand-50 p-4 sm:col-span-2 sm:grid-cols-2">
          <legend className="px-2 text-xs font-bold uppercase text-brand-700">⚡ Création express avec l&apos;IA</legend>
          <Field label="Nombre d'éléments générés par l'IA (0 = aucun)" name="ai_items" value="12" type="number" />
          <label className="flex items-center gap-2 pt-5 text-sm font-semibold">
            <input type="checkbox" name="web_search" /> Recherche web (actualité récente)
          </label>
          <p className="text-xs text-zinc-600 sm:col-span-2">L&apos;IA propose les éléments, les décrit en FR/EN et les classe selon tes critères secrets. Compte 20 à 60 secondes.</p>
        </fieldset>
      )}
      <div className="sm:col-span-2 sm:text-right">
        <SubmitButton pendingText={isNew && hasAiKey ? "Création (et génération IA)…" : "Enregistrement…"}>{isNew ? "Créer le classement" : "Enregistrer"}</SubmitButton>
      </div>
    </form>
  );
}
