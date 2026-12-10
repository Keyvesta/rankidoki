# Rankidoki

Le classement de tout. **L'IA contre le peuple.**

Chaque classement existe en deux versions :
- 🤖 **Classement de l'IA** : généré dans Claude (claude.ai, sans crédit API) selon des critères secrets, puis importé par copier-coller dans le back-office. Figé, mis à jour quand tu veux.
- 👥 **Classement du peuple** : construit par les votes des internautes en duels « King of the Hill » (le gagnant reste en jeu jusqu'au grand vainqueur). Chaque duel alimente un score Elo.

Stack : Next.js 16 (App Router, Cache Components) · Supabase (Postgres) · Vercel · API Claude. FR + EN.

---

## Déploiement pas à pas (≈ 30 min, 0 €)

### 1. Supabase (base de données, gratuit)
1. Crée un compte sur [supabase.com](https://supabase.com) → **New project** (région : *West EU (Paris)*). Note le mot de passe de la base.
2. Menu **SQL Editor** → **New query** → colle tout le contenu de [`supabase/schema.sql`](supabase/schema.sql) → **Run**.
3. Nouvelle requête → colle [`supabase/seed.sql`](supabase/seed.sql) → **Run**. Tu as maintenant 5 catégories, 25 classements, 317 éléments.
4. **Project Settings → Data API** : copie la *Project URL* → `SUPABASE_URL`.
5. **Project Settings → API Keys** : copie la *Secret key* (`sb_secret_…`) → `SUPABASE_SERVICE_ROLE_KEY`. Cette clé ne doit jamais être partagée.

### 2. IA : rien à configurer
Les classements IA se génèrent dans ton abonnement Claude, puis s'importent par copier-coller (voir plus bas). **Aucune clé API n'est nécessaire.**
Facultatif, plus tard : si tu ajoutes `ANTHROPIC_API_KEY` (payant à l'usage), des boutons « Générer avec l'IA » apparaissent dans le back-office.

### 3. Vercel (hébergement)
1. [vercel.com](https://vercel.com) → **Sign up with GitHub** → **Add New → Project** → importe `Keyvesta/rankidoki`.
2. Avant de cliquer *Deploy*, ouvre **Environment Variables** et ajoute les variables de [`.env.example`](.env.example) (au minimum : `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `APP_SECRET`, `ADMIN_PASSWORD`, `NEXT_PUBLIC_SITE_URL`).
   - `APP_SECRET` : tape `openssl rand -hex 32` dans le Terminal du Mac et colle le résultat.
3. **Deploy**. Le site est en ligne sur `rankidoki.vercel.app`.
4. **Settings → Domains** → ajoute `rankidoki.com` et suis les instructions DNS de ton registrar. Mets ensuite `NEXT_PUBLIC_SITE_URL=https://rankidoki.com` et redéploie.

> ⚠️ L'offre gratuite Vercel *Hobby* est réservée à l'usage non commercial. Dès que la pub ou un sponsor tourne, passe en *Pro* (20 $/mois).
> L'offre gratuite Supabase met en pause un projet inactif 7 jours : aucun souci une fois le site fréquenté.

### 4. Créer et mettre à jour les classements IA (via Claude, sans crédit API)
Va sur `https://ton-site/admin` et connecte-toi avec `ADMIN_PASSWORD`.

**Nouveau classement**
1. **Classements** → bloc « Importer un classement depuis Claude » → **Copier le prompt**.
2. Colle-le dans une nouvelle discussion Claude, remplace les [CROCHETS] (titre, catégorie, nombre d'éléments, critères secrets).
3. Copie la réponse JSON de Claude, colle-la dans le champ, choisis la catégorie → **Importer**. Le classement est créé et publié, en FR et en EN.

**Mettre à jour un classement existant** (actualité, nouveaux éléments)
1. Ouvre le classement → bloc « Mettre à jour depuis Claude » : le prompt est **déjà pré-rempli** avec le titre, tes critères secrets et les éléments actuels.
2. Copie, colle dans Claude, recolle le JSON → **Mettre à jour**.
3. Les éléments sont reconnus par leur nom (accents et majuscules ignorés) : les votes du peuple sont conservés, les nouveaux sont ajoutés, les absents sortent du classement IA.

Le prompt complet est aussi dans [`docs/prompt-classement.md`](docs/prompt-classement.md).

### 5. Tarifs sponsoring
Back-office → **Tarifs** : tous les prix sont modifiables, la page publique `/fr/sponsor` se met à jour seule.

| Formule (HT) | 7 jours | 1 mois | 3 mois (-15 %) |
|---|---|---|---|
| Naming d'un classement | 69 € | 199 € | 507 € |
| Naming d'une catégorie | 149 € | 399 € | 1 017 € |
| Exclusivité annuelle d'une catégorie | sur devis | | |

- Offre de lancement : 1 mois offert aux 5 premiers sponsors. Le compteur de places baisse à chaque demande passée en « Signé » dans **Sponsors**.
- Phase 2 : saisis chaque mois les pages vues (Vercel Analytics ou Plausible). Au-delà du seuil (50 000 par défaut), la page publique affiche « dès … » et l'indexation sur le CPM (25 € par défaut, réglable entre 20 et 30 €).
- Paris sportifs (opérateurs agréés ANJ) et alcool (loi Évin) : renseigne la mention légale dans le champ « Mention légale » du classement ou de la catégorie sponsorisé. Elle s'affiche sous le badge du sponsor.

---

## Fonctionnalités du MVP

**Site public (FR/EN)**
- Accueil, pages catégorie, page classement (IA vs peuple côte à côte), jeu de duels, écran de résultats partageable (image Open Graph générée).
- SEO : pages pré-rendues, métadonnées, `hreflang`, sitemap, robots, données structurées `ItemList`.
- Formulaires « Proposer une idée » (élément, classement, catégorie) et « Sponsoriser un classement ».
- Emplacements pub (Google AdSense, ou « pub maison » qui vend le sponsoring tant qu'AdSense n'est pas branché), liens d'affiliation par élément (`rel="sponsored"`), naming sponsorisé par classement ou catégorie.

**Anti-fraude du vote (sans compte)**
- Toute la logique du duel est vérifiée en base (fonction `play_vote`) : impossible de voter pour un élément hors duel.
- Cookie anonyme + empreinte d'IP hachée (jamais stockée en clair).
- Un même votant ne compte qu'une fois par paire ; plafond de votes par IP et par heure ; délai minimal entre deux clics ; limite de parties par IP.
- Captcha Turnstile et pot de miel sur les formulaires.

**Back-office `/admin`**
- Tableau de bord (votes, parties, suggestions, demandes sponsor).
- CRUD catégories, classements, éléments (ajout en masse, upload d'images, liens d'affiliation, activation).
- IA : import du JSON produit dans Claude (création ou mise à jour), avec un prompt pré-rempli par classement. Génération directe par l'API en option si une clé est ajoutée.
- Modération des suggestions, suivi des demandes de sponsoring (formule demandée, statut), grille tarifaire modifiable, remise à zéro des votes.

---

## Développement local

```bash
npm install
cp .env.example .env.local   # puis remplis les valeurs
npm run dev                  # http://localhost:3000
```

Modifier les données d'amorçage : édite `data/seed-data.mjs` puis `node scripts/build-seed.mjs` pour régénérer `supabase/seed.sql`.
