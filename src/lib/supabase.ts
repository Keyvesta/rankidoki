import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Client Supabase côté serveur UNIQUEMENT (clé service_role).
// Le navigateur ne parle jamais directement à la base : toutes les lectures
// et écritures passent par Next.js, ce qui garde les critères IA secrets.
let client: SupabaseClient | null = null;

export function isDbConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function db(): SupabaseClient {
  if (!isDbConfigured()) {
    throw new Error("SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY doivent être définis (voir .env.example)");
  }
  if (!client) {
    client = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}
