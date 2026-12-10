@AGENTS.md

# Rankidoki : notes pour les agents
- Toute la base est lue/écrite côté serveur avec la clé service_role (`src/lib/supabase.ts`). RLS activée sans policy : ne jamais exposer la base au navigateur (les critères IA `rankings.ai_criteria` sont secrets).
- Lectures publiques dans `src/lib/data.ts` avec `"use cache"` + tag `catalog` ; toute mutation admin appelle `updateTag("catalog")`.
- Logique du vote en SQL (`supabase/schema.sql` : `start_run`, `play_vote`). Toute évolution du schéma doit rester idempotente.
- Textes d'interface dans `src/lib/i18n.ts` (FR/EN). Le back-office est en français uniquement.
