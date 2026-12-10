import "server-only";
import { z } from "zod/v4";

// Format d'import d'un classement produit dans Claude (voir docs/prompt-classement.md)
const ItemSchema = z.object({
  name: z.string().min(1),
  name_en: z.string().nullish(),
  description_fr: z.string().nullish(),
  description_en: z.string().nullish(),
  score: z.number().nullish(),
  comment_fr: z.string().nullish(),
  comment_en: z.string().nullish(),
});

export const ImportSchema = z.object({
  category: z.string().nullish(),
  title_fr: z.string().nullish(),
  title_en: z.string().nullish(),
  description_fr: z.string().nullish(),
  description_en: z.string().nullish(),
  items: z.array(ItemSchema).min(2, "Il faut au moins 2 éléments"),
});

export type ImportPayload = z.infer<typeof ImportSchema>;

/** Extrait et valide le JSON collé (tolère les ```json … ``` et le texte autour). */
export function parseImport(raw: string): { ok: true; data: ImportPayload } | { ok: false; error: string } {
  let text = raw.trim();
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) text = fence[1].trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return { ok: false, error: "Aucun bloc JSON trouvé dans le texte collé" };
  let json: unknown;
  try {
    json = JSON.parse(text.slice(start, end + 1));
  } catch (e) {
    return { ok: false, error: `JSON invalide : ${(e as Error).message}` };
  }
  const parsed = ImportSchema.safeParse(json);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { ok: false, error: `Format incorrect (${first.path.join(".") || "racine"}) : ${first.message}` };
  }
  return { ok: true, data: parsed.data };
}

/** Clé de comparaison des noms : sans accents, casse ni ponctuation. */
export function nameKey(name: string) {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
