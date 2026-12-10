import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db, isDbConfigured } from "./supabase";

// ---------------------------------------------------------------------
// Types publics (jamais de ai_criteria ici : il reste secret)
// ---------------------------------------------------------------------
export type Category = {
  id: string;
  slug: string;
  slug_en: string;
  name_fr: string;
  name_en: string;
  description_fr: string | null;
  description_en: string | null;
  icon: string | null;
  color: string | null;
  sort_order: number;
  sponsor_name: string | null;
  sponsor_url: string | null;
  sponsor_logo_url: string | null;
  sponsor_disclaimer_fr: string | null;
  sponsor_disclaimer_en: string | null;
};

export type Ranking = {
  id: string;
  category_id: string;
  slug: string;
  slug_en: string;
  title_fr: string;
  title_en: string;
  description_fr: string | null;
  description_en: string | null;
  duel_size: number;
  is_featured: boolean;
  sort_order: number;
  ai_generated_at: string | null;
  sponsor_name: string | null;
  sponsor_url: string | null;
  sponsor_logo_url: string | null;
  sponsored_title_fr: string | null;
  sponsored_title_en: string | null;
  sponsor_disclaimer_fr: string | null;
  sponsor_disclaimer_en: string | null;
};

export type Item = {
  id: string;
  ranking_id: string;
  name: string;
  name_en: string | null;
  description_fr: string | null;
  description_en: string | null;
  image_url: string | null;
  affiliate_url: string | null;
  affiliate_label_fr: string | null;
  affiliate_label_en: string | null;
  ai_rank: number | null;
  ai_score: number | null;
  ai_comment_fr: string | null;
  ai_comment_en: string | null;
  elo: number;
  wins: number;
  losses: number;
  champion_count: number;
};

export type RankingWithItems = Ranking & {
  category: Category;
  items: Item[];
  totalVotes: number;
};

const CATEGORY_COLS =
  "id, slug, slug_en, name_fr, name_en, description_fr, description_en, icon, color, sort_order, sponsor_name, sponsor_url, sponsor_logo_url, sponsor_disclaimer_fr, sponsor_disclaimer_en";
const RANKING_COLS =
  "id, category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, duel_size, is_featured, sort_order, ai_generated_at, sponsor_name, sponsor_url, sponsor_logo_url, sponsored_title_fr, sponsored_title_en, sponsor_disclaimer_fr, sponsor_disclaimer_en";
const ITEM_COLS =
  "id, ranking_id, name, name_en, description_fr, description_en, image_url, affiliate_url, affiliate_label_fr, affiliate_label_en, ai_rank, ai_score, ai_comment_fr, ai_comment_en, elo, wins, losses, champion_count";

const SLUG_RE = /^[a-z0-9-]{1,120}$/;

/** Nombre minimal de votes avant d'afficher le classement du peuple. */
export const MIN_VOTES_FOR_PEOPLE = 20;

// Tag unique "catalog" : toute modif du back-office l'invalide.
function catalogCache() {
  cacheTag("catalog");
  cacheLife("minutes");
}

export async function getCategories(): Promise<(Category & { rankingCount: number })[]> {
  "use cache";
  catalogCache();
  if (!isDbConfigured()) return [];
  const { data: cats } = await db()
    .from("categories")
    .select(CATEGORY_COLS)
    .eq("is_published", true)
    .order("sort_order");
  const { data: rk } = await db().from("rankings").select("category_id").eq("is_published", true);
  return (cats ?? []).map((c) => ({
    ...(c as Category),
    rankingCount: (rk ?? []).filter((r) => r.category_id === c.id).length,
  }));
}

export async function getCategoryBySlug(slug: string) {
  "use cache";
  catalogCache();
  if (!isDbConfigured() || !SLUG_RE.test(slug)) return null;
  const { data: cat } = await db()
    .from("categories")
    .select(CATEGORY_COLS)
    .eq("is_published", true)
    .or(`slug.eq.${slug},slug_en.eq.${slug}`)
    .maybeSingle();
  if (!cat) return null;
  const { data: rankings } = await db()
    .from("rankings")
    .select(RANKING_COLS)
    .eq("category_id", cat.id)
    .eq("is_published", true)
    .order("sort_order");
  return { category: cat as Category, rankings: (rankings ?? []) as Ranking[] };
}

export async function getFeaturedRankings(limit = 12) {
  "use cache";
  catalogCache();
  if (!isDbConfigured()) return [];
  const { data } = await db()
    .from("rankings")
    .select(`${RANKING_COLS}, category:categories!inner(${CATEGORY_COLS}, is_published)`)
    .eq("is_published", true)
    .eq("categories.is_published", true)
    .order("is_featured", { ascending: false })
    .order("sort_order")
    .limit(limit);
  return (data ?? []) as unknown as (Ranking & { category: Category })[];
}

export async function getRankingBySlug(slug: string): Promise<RankingWithItems | null> {
  "use cache";
  catalogCache();
  if (!isDbConfigured() || !SLUG_RE.test(slug)) return null;
  const { data: ranking } = await db()
    .from("rankings")
    .select(`${RANKING_COLS}, category:categories!inner(${CATEGORY_COLS})`)
    .eq("is_published", true)
    .or(`slug.eq.${slug},slug_en.eq.${slug}`)
    .maybeSingle();
  if (!ranking) return null;
  const { data: items } = await db()
    .from("items")
    .select(ITEM_COLS)
    .eq("ranking_id", ranking.id)
    .eq("is_active", true);
  const list = (items ?? []).map((i) => ({ ...i, elo: Number(i.elo), ai_score: i.ai_score === null ? null : Number(i.ai_score) })) as Item[];
  const totalVotes = list.reduce((s, i) => s + i.wins, 0);
  return { ...(ranking as unknown as Ranking & { category: Category }), items: list, totalVotes };
}

/** Rangs IA et peuple (1-based) pour un ensemble d'éléments. */
export function computeRanks(items: Item[]) {
  const ai = [...items]
    .filter((i) => i.ai_rank !== null)
    .sort((a, b) => (a.ai_rank ?? 999) - (b.ai_rank ?? 999));
  const people = [...items].sort((a, b) => b.elo - a.elo || b.wins - a.wins || (a.ai_rank ?? 999) - (b.ai_rank ?? 999));
  const aiRank = new Map(ai.map((it, i) => [it.id, i + 1]));
  const peopleRank = new Map(people.map((it, i) => [it.id, i + 1]));
  return { ai, people, aiRank, peopleRank };
}

export async function getRunResult(runId: string) {
  "use cache";
  cacheLife("hours");
  if (!isDbConfigured() || !/^[0-9a-f-]{36}$/i.test(runId)) return null;
  const { data } = await db()
    .from("runs")
    .select("id, ranking_id, champion_id, completed_at")
    .eq("id", runId)
    .maybeSingle();
  if (!data || !data.completed_at || !data.champion_id) return null;
  return data as { id: string; ranking_id: string; champion_id: string; completed_at: string };
}

export async function getRankingSlugById(id: string) {
  "use cache";
  catalogCache();
  if (!isDbConfigured()) return null;
  const { data } = await db().from("rankings").select("slug, slug_en").eq("id", id).maybeSingle();
  return data as { slug: string; slug_en: string } | null;
}

export async function getSitemapEntries() {
  "use cache";
  catalogCache();
  if (!isDbConfigured()) return { categories: [], rankings: [] };
  const { data: cats } = await db().from("categories").select("slug, slug_en, updated_at").eq("is_published", true);
  const { data: rks } = await db().from("rankings").select("slug, slug_en, updated_at").eq("is_published", true);
  return {
    categories: (cats ?? []) as { slug: string; slug_en: string; updated_at: string }[],
    rankings: (rks ?? []) as { slug: string; slug_en: string; updated_at: string }[],
  };
}

/** Liste légère pour les formulaires publics (suggestion, sponsoring). */
export async function getRankingOptions() {
  "use cache";
  catalogCache();
  if (!isDbConfigured()) return [];
  const { data } = await db()
    .from("rankings")
    .select("id, slug, title_fr, title_en, category:categories!inner(name_fr, name_en)")
    .eq("is_published", true)
    .order("sort_order");
  return (data ?? []) as unknown as {
    id: string;
    slug: string;
    title_fr: string;
    title_en: string;
    category: { name_fr: string; name_en: string };
  }[];
}
