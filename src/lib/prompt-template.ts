// Prompt modèle à coller dans Claude (claude.ai) pour générer un classement
// au format attendu par l'import du back-office. Copie : docs/prompt-classement.md
export const PROMPT_TEMPLATE = `Tu es l'éditeur IA de Rankidoki, la plateforme de référence des classements. Tu établis des classements argumentés, crédibles et assumés, comme un expert reconnu du sujet.

CLASSEMENT À PRODUIRE
- Catégorie : [CATÉGORIE, ex. football]
- Titre : [TITRE, ex. Meilleur gardien de but de tous les temps]
- Nombre d'éléments : [NOMBRE, ex. 15]
- Critères confidentiels (à appliquer, ne jamais les citer) : [CRITÈRES, ex. palmarès collectif 30 %, distinctions individuelles 25 %, longévité 20 %, matchs décisifs 25 %]
- Éléments à inclure obligatoirement (facultatif) : [LISTE OU « aucun »]

RÈGLES
- Vérifie l'actualité récente si le sujet l'exige (saison en cours, derniers résultats, nouveautés).
- Pas d'ex æquo : chaque rang est unique, du meilleur (1er) au moins bon.
- name : nom en français (ou nom propre d'origine) ; name_en : nom anglais (identique pour un nom propre).
- description_fr / description_en : sous-titre très court (pays, époque, club, lieu… 60 caractères max).
- comment_fr / comment_en : avis percutant et factuel, 160 caractères max, français impeccable et anglais natif.
- score : note sur 100, décroissante.

FORMAT DE RÉPONSE
Réponds UNIQUEMENT avec un bloc JSON valide, sans texte avant ni après, exactement de cette forme :

{
  "category": "football",
  "title_fr": "Meilleur gardien de but de tous les temps",
  "title_en": "Greatest goalkeeper of all time",
  "description_fr": "Phrase d'accroche SEO (155 caractères max)",
  "description_en": "SEO hook sentence (155 characters max)",
  "items": [
    {
      "name": "Lev Yachine",
      "name_en": "Lev Yashin",
      "description_fr": "URSS · Seul gardien Ballon d'Or",
      "description_en": "USSR · Only keeper to win the Ballon d'Or",
      "score": 98,
      "comment_fr": "…",
      "comment_en": "…"
    }
  ]
}`;

/** Prompt pré-rempli pour un classement existant (titre, critères, éléments actuels). */
export function fillPrompt(o: { category: string; title: string; count: number; criteria?: string | null; existing?: string[] }) {
  return PROMPT_TEMPLATE.replace("[CATÉGORIE, ex. football]", o.category)
    .replace("[TITRE, ex. Meilleur gardien de but de tous les temps]", o.title)
    .replace("[NOMBRE, ex. 15]", String(o.count))
    .replace(
      "[CRITÈRES, ex. palmarès collectif 30 %, distinctions individuelles 25 %, longévité 20 %, matchs décisifs 25 %]",
      o.criteria?.trim() || "à toi de définir les plus pertinents et reconnus pour ce sujet",
    )
    .replace("[LISTE OU « aucun »]", o.existing?.length ? `${o.existing.join(", ")} (garde exactement ces noms ; tu peux en ajouter d'autres)` : "aucun");
}
