import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod/v4";

// Modèle configurable via AI_MODEL. Par défaut : Claude Opus 5.5.
// Coût indicatif : ~0,02-0,08 € par classement généré.
const MODEL = process.env.AI_MODEL || "claude-opus-5-5";

const SYSTEM = `Tu es l'éditeur IA de Rankidoki, la plateforme de référence des classements.
Tu établis des classements argumentés, crédibles et assumés, comme un expert reconnu du sujet.
Règles :
- Applique strictement les critères confidentiels fournis par l'éditeur (s'il y en a). Ne les cite jamais textuellement.
- Sois tranché : pas d'ex æquo, chaque rang est unique.
- Les commentaires sont courts (max 160 caractères), percutants, factuels, sans langue de bois.
- Commentaire français impeccable (comment_fr) et anglais natif (comment_en).
- Si l'outil de recherche web est disponible, utilise-le pour vérifier l'actualité récente (saison en cours, derniers résultats, nouveautés).`;

function client() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY manquante : ajoute-la dans les variables d'environnement.");
  }
  return new Anthropic();
}

type RankingContext = {
  title_fr: string;
  title_en: string;
  description_fr?: string | null;
  ai_criteria?: string | null;
  categoryName: string;
};

const RankedSchema = z.object({
  ranking: z.array(
    z.object({
      index: z.number().int().describe("Numéro de l'élément tel que fourni dans la liste"),
      score: z.number().describe("Note sur 100"),
      comment_fr: z.string(),
      comment_en: z.string(),
    }),
  ),
});

const ProposedSchema = z.object({
  items: z.array(
    z.object({
      name: z.string().describe("Nom en français (ou nom propre d'origine)"),
      name_en: z.string().describe("Nom en anglais (identique si nom propre)"),
      description_fr: z.string().describe("Sous-titre très court : pays, époque, club, lieu… (max 60 caractères)"),
      description_en: z.string(),
      score: z.number().describe("Note sur 100"),
      comment_fr: z.string(),
      comment_en: z.string(),
    }),
  ),
});

function contextBlock(ctx: RankingContext) {
  return [
    `Catégorie : ${ctx.categoryName}`,
    `Classement : ${ctx.title_fr} (EN : ${ctx.title_en})`,
    ctx.description_fr ? `Description : ${ctx.description_fr}` : null,
    ctx.ai_criteria
      ? `Critères confidentiels de l'éditeur :\n${ctx.ai_criteria}`
      : "Critères : à toi de définir les plus pertinents et reconnus pour ce sujet.",
    `Date du jour : ${new Date().toISOString().slice(0, 10)}`,
  ]
    .filter(Boolean)
    .join("\n");
}

function tools(useWebSearch: boolean) {
  return useWebSearch ? [{ type: "web_search_20260318" as const, name: "web_search" as const, max_uses: 5 }] : undefined;
}

/** Classe des éléments existants. Retourne un rang pour chaque élément. */
export async function aiRankItems(
  ctx: RankingContext,
  items: { id: string; name: string; description?: string | null }[],
  useWebSearch = false,
) {
  const list = items.map((it, i) => `${i + 1}. ${it.name}${it.description ? ` (${it.description})` : ""}`).join("\n");
  const response = await client().beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: SYSTEM,
    output_config: { effort: "medium", format: betaZodOutputFormat(RankedSchema) },
    tools: tools(useWebSearch),
    messages: [
      {
        role: "user",
        content: `${contextBlock(ctx)}\n\nClasse TOUS ces éléments du meilleur au moins bon. Renvoie la liste ordonnée (rang 1 en premier), avec le numéro (index) de chaque élément :\n${list}`,
      },
    ],
  });
  if (response.stop_reason === "refusal") throw new Error("L'IA a refusé de générer ce classement.");
  const parsed = response.parsed_output;
  if (!parsed) throw new Error("Réponse IA illisible, réessaie.");

  const seen = new Set<number>();
  const ranked: { id: string; rank: number; score: number; comment_fr: string; comment_en: string }[] = [];
  for (const r of parsed.ranking) {
    const item = items[r.index - 1];
    if (!item || seen.has(r.index)) continue;
    seen.add(r.index);
    ranked.push({ id: item.id, rank: ranked.length + 1, score: r.score, comment_fr: r.comment_fr, comment_en: r.comment_en });
  }
  // Les éléments oubliés par l'IA passent en fin de classement
  items.forEach((it, i) => {
    if (!seen.has(i + 1)) ranked.push({ id: it.id, rank: ranked.length + 1, score: 0, comment_fr: "", comment_en: "" });
  });
  return { ranked, model: response.model };
}

/** Propose N éléments déjà classés pour un nouveau classement (ou des ajouts). */
export async function aiProposeItems(ctx: RankingContext, count: number, existingNames: string[], useWebSearch = false) {
  const response = await client().beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: SYSTEM,
    output_config: { effort: "medium", format: betaZodOutputFormat(ProposedSchema) },
    tools: tools(useWebSearch),
    messages: [
      {
        role: "user",
        content: `${contextBlock(ctx)}\n\nPropose les ${count} meilleurs éléments pour ce classement, déjà classés du meilleur (1er) au moins bon.${
          existingNames.length ? `\nNe propose PAS ces éléments déjà présents : ${existingNames.join(", ")}.` : ""
        }`,
      },
    ],
  });
  if (response.stop_reason === "refusal") throw new Error("L'IA a refusé de générer ces éléments.");
  const parsed = response.parsed_output;
  if (!parsed) throw new Error("Réponse IA illisible, réessaie.");
  return { items: parsed.items.slice(0, count), model: response.model };
}
