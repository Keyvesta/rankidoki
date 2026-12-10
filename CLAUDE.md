@AGENTS.md

# Rankidoki : notes pour les agents
- Toute la base est lue/écrite côté serveur avec la clé service_role (`src/lib/supabase.ts`). RLS activée sans policy : ne jamais exposer la base au navigateur (les critères IA `rankings.ai_criteria` sont secrets).
- Lectures publiques dans `src/lib/data.ts` avec `"use cache"` + tag `catalog` ; toute mutation admin appelle `updateTag("catalog")`.
- Logique du vote en SQL (`supabase/schema.sql` : `start_run`, `play_vote`). Toute évolution du schéma doit rester idempotente.
- Textes d'interface dans `src/lib/i18n.ts` (FR/EN). Le back-office est en français uniquement.
- Classements IA : flux principal = import JSON collé depuis claude.ai (`src/lib/import.ts`, action `importRanking`, prompt dans `src/lib/prompt-template.ts` et `docs/prompt-classement.md`, à garder synchronisés). L'API Anthropic est optionnelle (`ANTHROPIC_API_KEY`).
- Tarifs sponsoring : table `settings` (clé `sponsor_pricing`), lus via `src/lib/pricing.ts`.
