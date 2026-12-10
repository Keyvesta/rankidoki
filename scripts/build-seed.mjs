// Génère supabase/seed.sql à partir de data/seed-data.mjs
// Usage : node scripts/build-seed.mjs
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { categories } from "../data/seed-data.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Échappement SQL d'une chaîne (ou NULL)
const q = (v) => (v === null || v === undefined ? "null" : `'${String(v).replace(/'/g, "''")}'`);

const lines = [
  "-- =====================================================================",
  "-- Rankidoki : données d'amorçage (généré par scripts/build-seed.mjs)",
  "-- À exécuter dans Supabase > SQL Editor APRÈS schema.sql.",
  "-- Idempotent : les catégories/classements déjà présents (même slug) sont ignorés.",
  "-- =====================================================================",
  "",
];

categories.forEach((c, ci) => {
  lines.push(`-- ${c.name_fr}`);
  lines.push(
    `insert into categories (slug, slug_en, name_fr, name_en, description_fr, description_en, icon, color, sort_order, is_published) values (${q(c.slug)}, ${q(c.slug_en)}, ${q(c.name_fr)}, ${q(c.name_en)}, ${q(c.description_fr)}, ${q(c.description_en)}, ${q(c.icon)}, ${q(c.color)}, ${(ci + 1) * 10}, true) on conflict (slug) do nothing;`,
  );
  c.rankings.forEach((r, ri) => {
    lines.push(
      `insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, ${q(r.slug)}, ${q(r.slug_en)}, ${q(r.title_fr)}, ${q(r.title_en)}, ${q(r.description_fr ?? null)}, ${q(r.description_en ?? null)}, true, ${r.featured ? "true" : "false"}, ${(ri + 1) * 10}, now(), 'seed' from categories where slug = ${q(c.slug)} on conflict (slug) do nothing;`,
    );
    const values = r.items.map((it, idx) => {
      const [name, nameEn, descFr, descEn] = Array.isArray(it) ? it : [it, null, null, null];
      const score = Math.max(50, 99 - idx * 3).toFixed(2);
      return `(${q(name)}, ${q(nameEn)}, ${q(descFr)}, ${q(descEn)}, ${idx + 1}, ${score})`;
    });
    lines.push(
      `insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ${values.join(",\n  ")}
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = ${q(r.slug)} and not exists (select 1 from items i where i.ranking_id = r.id);`,
    );
  });
  lines.push("");
});

writeFileSync(join(root, "supabase", "seed.sql"), lines.join("\n") + "\n");
const nbRankings = categories.reduce((n, c) => n + c.rankings.length, 0);
const nbItems = categories.reduce((n, c) => n + c.rankings.reduce((m, r) => m + r.items.length, 0), 0);
console.log(`seed.sql généré : ${categories.length} catégories, ${nbRankings} classements, ${nbItems} éléments`);
