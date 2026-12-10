# Prompt modèle : générer un classement dans Claude

Utilisation :
1. Ouvre une nouvelle discussion dans Claude (claude.ai) et colle le prompt ci-dessous.
2. Remplace les [CROCHETS] par ton sujet et tes critères secrets.
3. Copie la réponse JSON de Claude.
4. Back-office > Classements > « Importer depuis Claude » (nouveau classement) ou, dans un classement existant, « Mettre à jour depuis Claude ». Colle, valide.

À la mise à jour d’un classement existant, les éléments sont reconnus par leur nom (accents et majuscules ignorés) : leurs votes sont conservés, les nouveaux sont ajoutés, les absents sortent du classement IA.

```text
Tu es l'éditeur IA de Rankidoki, la plateforme de référence des classements. Tu établis des classements argumentés, crédibles et assumés, comme un expert reconnu du sujet.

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
}
```
