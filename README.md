# Rankidoki

Le classement de tout. **L'IA contre le peuple.**

Chaque classement existe en deux versions :
- 🤖 **Classement de l'IA** : généré par Claude selon des critères secrets, figé, mis à jour en un clic depuis le back-office.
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

### 2. Anthropic (IA)
1. [console.anthropic.com](https://console.anthropic.com) → **API Keys** → **Create Key** → `ANTHROPIC_API_KEY`.
2. Ajoute 5 à 10 € de crédit (Billing). Un classement coûte quelques centimes.

### 3. Vercel (hébergement)
1. [vercel.com](https://vercel.com) → **Sign up with GitHub** → **Add New → Project** → importe `Keyvesta/rankidoki`.
2. Avant de cliquer *Deploy*, ouvre **Environment Variables** et ajoute les variables de [`.env.example`](.env.example) (au minimum : `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `APP_SECRET`, `ADMIN_PASSWORD`, `NEXT_PUBLIC_SITE_URL`, `ANTHROPIC_API_KEY`).
   - `APP_SECRET` : tape `openssl rand -hex 32` dans le Terminal du Mac et colle le résultat.
3. **Deploy**. Le site est en ligne sur `rankidoki.vercel.app`.
4. **Settings → Domains** → ajoute `rankidoki.com` et suis les instructions DNS de ton registrar. Mets ensuite `NEXT_PUBLIC_SITE_URL=https://rankidoki.com` et redéploie.

> ⚠️ L'offre gratuite Vercel *Hobby* est réservée à l'usage non commercial. Dès que la pub ou un sponsor tourne, passe en *Pro* (20 $/mois).
> L'offre gratuite Supabase met en pause un projet inactif 7 jours : aucun souci une fois le site fréquenté.

### 4. Premier passage dans le back-office
- Va sur `https://ton-site/admin`, connecte-toi avec `ADMIN_PASSWORD`.
- Ouvre un classement → renseigne les **critères IA secrets** → **Générer le classement IA** (ajoute aussi les commentaires FR/EN).
- Pour créer un classement en 30 s : **Classements → Nouveau**, titre + catégorie, laisse « 12 éléments générés par l'IA » → l'IA propose, décrit et classe.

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
- IA : classer les éléments existants, proposer de nouveaux éléments, recherche web optionnelle pour l'actualité.
- Modération des suggestions, suivi des demandes de sponsoring, remise à zéro des votes.

---

## Développement local

```bash
npm install
cp .env.example .env.local   # puis remplis les valeurs
npm run dev                  # http://localhost:3000
```

Modifier les données d'amorçage : édite `data/seed-data.mjs` puis `node scripts/build-seed.mjs` pour régénérer `supabase/seed.sql`.
