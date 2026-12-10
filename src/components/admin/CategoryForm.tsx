import { saveCategory } from "@/app/admin/actions";
import { SubmitButton } from "./SubmitButton";

export type CategoryRow = {
  id?: string;
  slug?: string;
  slug_en?: string;
  name_fr?: string;
  name_en?: string;
  description_fr?: string | null;
  description_en?: string | null;
  icon?: string | null;
  color?: string | null;
  sort_order?: number;
  is_published?: boolean;
  sponsor_name?: string | null;
  sponsor_url?: string | null;
  sponsor_logo_url?: string | null;
  sponsor_disclaimer_fr?: string | null;
  sponsor_disclaimer_en?: string | null;
};

export function CategoryForm({ c = {} }: { c?: CategoryRow }) {
  return (
    <form action={saveCategory} className="card grid gap-4 p-5 sm:grid-cols-2">
      {c.id && <input type="hidden" name="id" value={c.id} />}
      <Field label="Nom FR *" name="name_fr" value={c.name_fr} required />
      <Field label="Nom EN" name="name_en" value={c.name_en} />
      <Field label="Slug FR (auto si vide)" name="slug" value={c.slug} />
      <Field label="Slug EN (auto si vide)" name="slug_en" value={c.slug_en} />
      <Area label="Description FR" name="description_fr" value={c.description_fr} />
      <Area label="Description EN" name="description_en" value={c.description_en} />
      <div className="grid grid-cols-3 gap-3 sm:col-span-2">
        <Field label="Icône (emoji)" name="icon" value={c.icon ?? "🏆"} />
        <label>
          <span className="label">Couleur</span>
          <input type="color" name="color" defaultValue={c.color ?? "#7c3aed"} className="h-10 w-full rounded-lg border border-zinc-300" />
        </label>
        <Field label="Ordre" name="sort_order" value={String(c.sort_order ?? 100)} type="number" />
      </div>
      <fieldset className="grid gap-3 rounded-xl border border-dashed border-zinc-300 p-4 sm:col-span-2 sm:grid-cols-3">
        <legend className="px-2 text-xs font-bold uppercase text-zinc-500">Sponsor de la catégorie</legend>
        <Field label="Nom du sponsor" name="sponsor_name" value={c.sponsor_name} />
        <Field label="URL sponsor" name="sponsor_url" value={c.sponsor_url} />
        <Field label="URL du logo" name="sponsor_logo_url" value={c.sponsor_logo_url} />
        <Field label="Mention légale FR (paris : ANJ, alcool : loi Évin)" name="sponsor_disclaimer_fr" value={c.sponsor_disclaimer_fr} className="sm:col-span-3" />
        <Field label="Mention légale EN" name="sponsor_disclaimer_en" value={c.sponsor_disclaimer_en} className="sm:col-span-3" />
      </fieldset>
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" name="is_published" defaultChecked={c.is_published ?? true} /> Publiée
      </label>
      <div className="sm:text-right">
        <SubmitButton>{c.id ? "Enregistrer" : "Créer la catégorie"}</SubmitButton>
      </div>
    </form>
  );
}

export function Field({ label, name, value, required, type = "text", className = "" }: { label: string; name: string; value?: string | null; required?: boolean; type?: string; className?: string }) {
  return (
    <label className={className}>
      <span className="label">{label}</span>
      <input type={type} name={name} defaultValue={value ?? ""} required={required} className="input" />
    </label>
  );
}

export function Area({ label, name, value, rows = 2, className = "", placeholder }: { label: string; name: string; value?: string | null; rows?: number; className?: string; placeholder?: string }) {
  return (
    <label className={className}>
      <span className="label">{label}</span>
      <textarea name={name} defaultValue={value ?? ""} rows={rows} className="input" placeholder={placeholder} />
    </label>
  );
}
