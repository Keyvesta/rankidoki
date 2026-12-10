import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db, isDbConfigured } from "./supabase";

export type SponsorPricing = {
  ranking_week: number;
  ranking_month: number;
  category_week: number;
  category_month: number;
  quarter_discount_pct: number;
  launch_offer_enabled: boolean;
  launch_offer_slots: number;
  cpm_eur: number;
  phase2_threshold: number;
  monthly_pageviews: number;
};

export const DEFAULT_PRICING: SponsorPricing = {
  ranking_week: 69,
  ranking_month: 199,
  category_week: 149,
  category_month: 399,
  quarter_discount_pct: 15,
  launch_offer_enabled: true,
  launch_offer_slots: 5,
  cpm_eur: 25,
  phase2_threshold: 50000,
  monthly_pageviews: 0,
};

/** Tarifs + places restantes de l'offre de lancement (cache, tag "catalog"). */
export async function getPricing(): Promise<SponsorPricing & { launch_slots_left: number }> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");
  if (!isDbConfigured()) return { ...DEFAULT_PRICING, launch_slots_left: DEFAULT_PRICING.launch_offer_slots };
  const { data } = await db().from("settings").select("value").eq("key", "sponsor_pricing").maybeSingle();
  const p = { ...DEFAULT_PRICING, ...((data?.value as Partial<SponsorPricing>) ?? {}) };
  const { count } = await db().from("sponsor_requests").select("id", { count: "exact", head: true }).eq("status", "won");
  return { ...p, launch_slots_left: Math.max(0, p.launch_offer_slots - (count ?? 0)) };
}

/** Prix 3 mois avec remise, arrondi à l'euro. */
export function quarterPrice(monthly: number, discountPct: number) {
  return Math.round(monthly * 3 * (1 - discountPct / 100));
}

export function isPhase2(p: SponsorPricing) {
  return p.monthly_pageviews >= p.phase2_threshold;
}

/** Les formules proposées dans le formulaire public. */
export function offers(p: SponsorPricing) {
  return [
    { id: "ranking_week", short_fr: `7 jours`, short_en: `7 days`, target: "ranking", price: p.ranking_week, fr: "Naming d'un classement · 7 jours", en: "Ranking naming · 7 days" },
    { id: "ranking_month", short_fr: `1 mois`, short_en: `1 month`, target: "ranking", price: p.ranking_month, fr: "Naming d'un classement · 1 mois", en: "Ranking naming · 1 month" },
    { id: "ranking_quarter", short_fr: `3 mois (-${p.quarter_discount_pct} %)`, short_en: `3 months (-${p.quarter_discount_pct}%)`, target: "ranking", price: quarterPrice(p.ranking_month, p.quarter_discount_pct), fr: `Naming d'un classement · 3 mois (-${p.quarter_discount_pct} %)`, en: `Ranking naming · 3 months (-${p.quarter_discount_pct}%)` },
    { id: "category_week", short_fr: `7 jours`, short_en: `7 days`, target: "category", price: p.category_week, fr: "Naming d'une catégorie · 7 jours", en: "Category naming · 7 days" },
    { id: "category_month", short_fr: `1 mois`, short_en: `1 month`, target: "category", price: p.category_month, fr: "Naming d'une catégorie · 1 mois", en: "Category naming · 1 month" },
    { id: "category_quarter", short_fr: `3 mois (-${p.quarter_discount_pct} %)`, short_en: `3 months (-${p.quarter_discount_pct}%)`, target: "category", price: quarterPrice(p.category_month, p.quarter_discount_pct), fr: `Naming d'une catégorie · 3 mois (-${p.quarter_discount_pct} %)`, en: `Category naming · 3 months (-${p.quarter_discount_pct}%)` },
    { id: "category_exclusive_year", short_fr: `Exclusivité annuelle`, short_en: `Annual exclusivity`, target: "category", price: null, fr: "Exclusivité annuelle d'une catégorie · sur devis", en: "Annual category exclusivity · on quote" },
  ] as const;
}
