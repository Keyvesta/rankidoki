"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { timingSafeEqual } from "node:crypto";
import { db } from "@/lib/supabase";
import { ADMIN_COOKIE, createAdminToken, requireAdmin } from "@/lib/admin-auth";
import { clientIp } from "@/lib/security";
import { slugify } from "@/lib/utils";
import { aiProposeItems, aiRankItems } from "@/lib/ai";
import { nameKey, parseImport } from "@/lib/import";
import { DEFAULT_PRICING } from "@/lib/pricing";

// ---------------------------------------------------------------------
// Utilitaires
// ---------------------------------------------------------------------
const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};
const opt = (fd: FormData, k: string) => str(fd, k) || null;
const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";
const int = (fd: FormData, k: string, def: number) => {
  const n = parseInt(str(fd, k), 10);
  return Number.isFinite(n) ? n : def;
};

function back(path: string, params: Record<string, string>): never {
  const qs = new URLSearchParams(params).toString();
  redirect(`${path}${path.includes("?") ? "&" : "?"}${qs}`);
}

function refreshPublic() {
  updateTag("catalog");
}

// ---------------------------------------------------------------------
// Connexion
// ---------------------------------------------------------------------
const loginAttempts = new Map<string, { n: number; t: number }>();

export async function login(fd: FormData) {
  const ip = clientIp(await headers());
  const now = Date.now();
  const a = loginAttempts.get(ip);
  if (a && a.n >= 5 && now - a.t < 15 * 60 * 1000) back("/admin/login", { error: "Trop d'essais, réessaie dans 15 minutes." });

  const expected = process.env.ADMIN_PASSWORD || "";
  const given = str(fd, "password");
  const ok =
    expected.length >= 8 &&
    given.length === expected.length &&
    timingSafeEqual(Buffer.from(given), Buffer.from(expected));
  if (!ok) {
    loginAttempts.set(ip, { n: (a && now - a.t < 15 * 60 * 1000 ? a.n : 0) + 1, t: now });
    back("/admin/login", { error: expected.length < 8 ? "ADMIN_PASSWORD non défini (8 caractères min.)" : "Mot de passe incorrect" });
  }
  loginAttempts.delete(ip);
  const { token, maxAge } = createAdminToken();
  (await cookies()).set(ADMIN_COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge, path: "/" });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

// ---------------------------------------------------------------------
// Catégories
// ---------------------------------------------------------------------
export async function saveCategory(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const name_fr = str(fd, "name_fr");
  const name_en = str(fd, "name_en") || name_fr;
  const row = {
    name_fr,
    name_en,
    slug: slugify(str(fd, "slug") || name_fr),
    slug_en: slugify(str(fd, "slug_en") || name_en),
    description_fr: opt(fd, "description_fr"),
    description_en: opt(fd, "description_en"),
    icon: str(fd, "icon") || "🏆",
    color: str(fd, "color") || "#7c3aed",
    sort_order: int(fd, "sort_order", 100),
    is_published: bool(fd, "is_published"),
    sponsor_name: opt(fd, "sponsor_name"),
    sponsor_url: opt(fd, "sponsor_url"),
    sponsor_logo_url: opt(fd, "sponsor_logo_url"),
    sponsor_disclaimer_fr: opt(fd, "sponsor_disclaimer_fr"),
    sponsor_disclaimer_en: opt(fd, "sponsor_disclaimer_en"),
    updated_at: new Date().toISOString(),
  };
  if (!name_fr) back(id ? `/admin/categories/${id}` : "/admin/categories", { error: "Le nom est obligatoire" });
  const q = id ? db().from("categories").update(row).eq("id", id).select("id").single() : db().from("categories").insert(row).select("id").single();
  const { data, error } = await q;
  if (error) back(id ? `/admin/categories/${id}` : "/admin/categories", { error: error.message });
  refreshPublic();
  back(`/admin/categories/${data!.id}`, { ok: "Catégorie enregistrée" });
}

export async function deleteCategory(fd: FormData) {
  await requireAdmin();
  const { error } = await db().from("categories").delete().eq("id", str(fd, "id"));
  if (error) back("/admin/categories", { error: error.message });
  refreshPublic();
  back("/admin/categories", { ok: "Catégorie supprimée" });
}

// ---------------------------------------------------------------------
// Classements
// ---------------------------------------------------------------------
async function uniqueSlug(base: string, column: "slug" | "slug_en", excludeId?: string) {
  let slug = base || "classement";
  for (let i = 2; i < 50; i++) {
    let q = db().from("rankings").select("id").eq(column, slug);
    if (excludeId) q = q.neq("id", excludeId);
    const { data } = await q.maybeSingle();
    if (!data) return slug;
    slug = `${base}-${i}`;
  }
  return `${base}-${Date.now()}`;
}

export async function saveRanking(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const title_fr = str(fd, "title_fr");
  const title_en = str(fd, "title_en") || title_fr;
  const from = id ? `/admin/rankings/${id}` : "/admin/rankings";
  if (!title_fr || !str(fd, "category_id")) back(from, { error: "Titre et catégorie obligatoires" });

  const row = {
    category_id: str(fd, "category_id"),
    title_fr,
    title_en,
    slug: await uniqueSlug(slugify(str(fd, "slug") || title_fr), "slug", id || undefined),
    slug_en: await uniqueSlug(slugify(str(fd, "slug_en") || title_en), "slug_en", id || undefined),
    description_fr: opt(fd, "description_fr"),
    description_en: opt(fd, "description_en"),
    ai_criteria: opt(fd, "ai_criteria"),
    duel_size: Math.min(32, Math.max(3, int(fd, "duel_size", 10))),
    is_published: bool(fd, "is_published"),
    is_featured: bool(fd, "is_featured"),
    sort_order: int(fd, "sort_order", 100),
    sponsor_name: opt(fd, "sponsor_name"),
    sponsor_url: opt(fd, "sponsor_url"),
    sponsor_logo_url: opt(fd, "sponsor_logo_url"),
    sponsored_title_fr: opt(fd, "sponsored_title_fr"),
    sponsored_title_en: opt(fd, "sponsored_title_en"),
    sponsor_disclaimer_fr: opt(fd, "sponsor_disclaimer_fr"),
    sponsor_disclaimer_en: opt(fd, "sponsor_disclaimer_en"),
    updated_at: new Date().toISOString(),
  };
  const { data, error } = id
    ? await db().from("rankings").update(row).eq("id", id).select("id").single()
    : await db().from("rankings").insert(row).select("id").single();
  if (error) back(from, { error: error.message });
  const rankingId = data!.id as string;

  // Création express : l'IA propose et classe directement N éléments
  const aiCount = int(fd, "ai_items", 0);
  if (!id && aiCount > 0) {
    try {
      await proposeAndInsert(rankingId, Math.min(aiCount, 40), bool(fd, "web_search"));
    } catch (e) {
      refreshPublic();
      back(`/admin/rankings/${rankingId}`, { error: `Classement créé, mais génération IA échouée : ${(e as Error).message}` });
    }
  }
  refreshPublic();
  back(`/admin/rankings/${rankingId}`, { ok: id ? "Classement enregistré" : "Classement créé" });
}

export async function deleteRanking(fd: FormData) {
  await requireAdmin();
  const { error } = await db().from("rankings").delete().eq("id", str(fd, "id"));
  if (error) back(`/admin/rankings/${str(fd, "id")}`, { error: error.message });
  refreshPublic();
  back("/admin/rankings", { ok: "Classement supprimé" });
}

export async function resetVotes(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  await db().from("items").update({ elo: 1500, wins: 0, losses: 0, champion_count: 0 }).eq("ranking_id", id);
  await db().from("duels").delete().eq("ranking_id", id);
  refreshPublic();
  back(`/admin/rankings/${id}`, { ok: "Votes remis à zéro" });
}

// ---------------------------------------------------------------------
// Éléments
// ---------------------------------------------------------------------
export async function addItems(fd: FormData) {
  await requireAdmin();
  const rankingId = str(fd, "ranking_id");
  // Une ligne par élément : "Nom | description FR | Nom EN | description EN"
  const lines = str(fd, "lines").split("\n").map((l) => l.trim()).filter(Boolean);
  if (!lines.length) back(`/admin/rankings/${rankingId}`, { error: "Aucun élément saisi" });
  const rows = lines.map((line) => {
    const [name, descFr, nameEn, descEn] = line.split("|").map((s) => s?.trim() || null);
    return { ranking_id: rankingId, name: name!, description_fr: descFr, name_en: nameEn, description_en: descEn || descFr };
  });
  const { error } = await db().from("items").insert(rows);
  if (error) back(`/admin/rankings/${rankingId}`, { error: error.message });
  refreshPublic();
  back(`/admin/rankings/${rankingId}`, { ok: `${rows.length} élément(s) ajouté(s). Pense à relancer le classement IA.` });
}

export async function saveItem(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const rankingId = str(fd, "ranking_id");
  let image_url = opt(fd, "image_url");

  // Upload d'image éventuel vers Supabase Storage (bucket public "images")
  const file = fd.get("image_file");
  if (file instanceof File && file.size > 0) {
    if (file.size > 2 * 1024 * 1024) back(`/admin/rankings/${rankingId}`, { error: "Image trop lourde (2 Mo max)" });
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `items/${id}-${Date.now()}.${ext}`;
    const { error: upErr } = await db().storage.from("images").upload(path, file, { contentType: file.type, upsert: true });
    if (upErr) back(`/admin/rankings/${rankingId}`, { error: `Upload : ${upErr.message}` });
    image_url = db().storage.from("images").getPublicUrl(path).data.publicUrl;
  }

  const aiRank = str(fd, "ai_rank");
  const { error } = await db()
    .from("items")
    .update({
      name: str(fd, "name"),
      name_en: opt(fd, "name_en"),
      description_fr: opt(fd, "description_fr"),
      description_en: opt(fd, "description_en"),
      image_url,
      affiliate_url: opt(fd, "affiliate_url"),
      affiliate_label_fr: opt(fd, "affiliate_label_fr"),
      affiliate_label_en: opt(fd, "affiliate_label_en"),
      ai_rank: aiRank ? parseInt(aiRank, 10) : null,
      ai_comment_fr: opt(fd, "ai_comment_fr"),
      ai_comment_en: opt(fd, "ai_comment_en"),
      is_active: bool(fd, "is_active"),
    })
    .eq("id", id);
  if (error) back(`/admin/rankings/${rankingId}`, { error: error.message });
  refreshPublic();
  back(`/admin/rankings/${rankingId}`, { ok: "Élément enregistré" });
}

export async function deleteItem(fd: FormData) {
  await requireAdmin();
  const rankingId = str(fd, "ranking_id");
  const { error } = await db().from("items").delete().eq("id", str(fd, "id"));
  if (error) back(`/admin/rankings/${rankingId}`, { error: error.message });
  refreshPublic();
  back(`/admin/rankings/${rankingId}`, { ok: "Élément supprimé" });
}

// ---------------------------------------------------------------------
// IA
// ---------------------------------------------------------------------
async function rankingContext(rankingId: string) {
  const { data: r, error } = await db()
    .from("rankings")
    .select("id, title_fr, title_en, description_fr, ai_criteria, category:categories(name_fr)")
    .eq("id", rankingId)
    .single();
  if (error || !r) throw new Error("Classement introuvable");
  const cat = r.category as unknown as { name_fr: string } | null;
  return { ...r, categoryName: cat?.name_fr ?? "" };
}

async function proposeAndInsert(rankingId: string, count: number, webSearch: boolean) {
  const ctx = await rankingContext(rankingId);
  const { data: existing } = await db().from("items").select("name, ai_rank").eq("ranking_id", rankingId);
  const names = (existing ?? []).map((e) => e.name);
  const startRank = Math.max(0, ...(existing ?? []).map((e) => e.ai_rank ?? 0));
  const { items, model } = await aiProposeItems(ctx, count, names, webSearch);
  if (!items.length) throw new Error("L'IA n'a proposé aucun élément");
  const { error } = await db()
    .from("items")
    .insert(
      items.map((it, i) => ({
        ranking_id: rankingId,
        name: it.name,
        name_en: it.name_en && it.name_en !== it.name ? it.name_en : null,
        description_fr: it.description_fr,
        description_en: it.description_en,
        ai_rank: startRank + i + 1,
        ai_score: Math.max(0, Math.min(100, it.score)),
        ai_comment_fr: it.comment_fr,
        ai_comment_en: it.comment_en,
      })),
    );
  if (error) throw new Error(error.message);
  await db().from("rankings").update({ ai_generated_at: new Date().toISOString(), ai_model: model }).eq("id", rankingId);
  return items.length;
}

export async function aiPropose(fd: FormData) {
  await requireAdmin();
  const rankingId = str(fd, "ranking_id");
  let n = 0;
  try {
    n = await proposeAndInsert(rankingId, Math.min(40, Math.max(1, int(fd, "count", 10))), bool(fd, "web_search"));
  } catch (e) {
    back(`/admin/rankings/${rankingId}`, { error: `IA : ${(e as Error).message}` });
  }
  refreshPublic();
  back(`/admin/rankings/${rankingId}`, { ok: `${n} élément(s) proposé(s) par l'IA. Relance « Classer avec l'IA » pour réordonner l'ensemble.` });
}

export async function aiRank(fd: FormData) {
  await requireAdmin();
  const rankingId = str(fd, "ranking_id");
  try {
    const ctx = await rankingContext(rankingId);
    const { data: items } = await db()
      .from("items")
      .select("id, name, description_fr")
      .eq("ranking_id", rankingId)
      .eq("is_active", true);
    if (!items || items.length < 2) throw new Error("Il faut au moins 2 éléments actifs");
    const { ranked, model } = await aiRankItems(
      ctx,
      items.map((i) => ({ id: i.id, name: i.name, description: i.description_fr })),
      bool(fd, "web_search"),
    );
    for (const r of ranked) {
      await db()
        .from("items")
        .update({
          ai_rank: r.rank,
          ai_score: Math.max(0, Math.min(100, r.score)),
          ...(r.comment_fr ? { ai_comment_fr: r.comment_fr, ai_comment_en: r.comment_en } : {}),
        })
        .eq("id", r.id);
    }
    await db().from("rankings").update({ ai_generated_at: new Date().toISOString(), ai_model: model }).eq("id", rankingId);
  } catch (e) {
    back(`/admin/rankings/${rankingId}`, { error: `IA : ${(e as Error).message}` });
  }
  refreshPublic();
  back(`/admin/rankings/${rankingId}`, { ok: "Classement IA mis à jour" });
}

// ---------------------------------------------------------------------
// Modération des suggestions
// ---------------------------------------------------------------------
export async function moderateSuggestion(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const decision = str(fd, "decision") === "approve" ? "approved" : "rejected";
  const { data: s } = await db().from("suggestions").select("*").eq("id", id).single();
  if (!s) back("/admin/suggestions", { error: "Suggestion introuvable" });

  if (decision === "approved" && s.kind === "item" && s.ranking_id) {
    const { error } = await db().from("items").insert({
      ranking_id: s.ranking_id,
      name: str(fd, "name") || s.name,
      description_fr: opt(fd, "description_fr"),
      description_en: opt(fd, "description_fr"),
    });
    if (error) back("/admin/suggestions", { error: error.message });
    refreshPublic();
  }
  await db().from("suggestions").update({ status: decision }).eq("id", id);
  back("/admin/suggestions", {
    ok:
      decision === "approved"
        ? s.kind === "item"
          ? "Élément ajouté au classement (pense à relancer le classement IA)"
          : "Suggestion acceptée : crée le classement/la catégorie depuis le back-office"
        : "Suggestion refusée",
  });
}

// ---------------------------------------------------------------------
// Sponsors
// ---------------------------------------------------------------------
export async function updateSponsorRequest(fd: FormData) {
  await requireAdmin();
  const status = str(fd, "status");
  if (!["new", "contacted", "won", "lost"].includes(status)) back("/admin/sponsors", { error: "Statut invalide" });
  await db().from("sponsor_requests").update({ status }).eq("id", str(fd, "id"));
  refreshPublic(); // met à jour le compteur de l'offre de lancement
  back("/admin/sponsors", { ok: "Statut mis à jour" });
}

// ---------------------------------------------------------------------
// Import d'un classement généré dans Claude (copier-coller du JSON)
// ---------------------------------------------------------------------
export async function importRanking(fd: FormData) {
  await requireAdmin();
  const existingId = str(fd, "ranking_id");
  const from = existingId ? `/admin/rankings/${existingId}` : "/admin/rankings";
  const parsed = parseImport(str(fd, "json"));
  if (!parsed.ok) back(from, { error: parsed.error });
  const data = parsed.data;
  let rankingId = existingId;

  // 1. Classement : création si besoin
  if (!rankingId) {
    let categoryId = str(fd, "category_id");
    if (!categoryId && data.category) {
      const key = slugify(data.category);
      const { data: cat } = await db().from("categories").select("id").or(`slug.eq.${key},slug_en.eq.${key}`).maybeSingle();
      categoryId = cat?.id ?? "";
    }
    if (!categoryId) back(from, { error: "Choisis une catégorie (ou mets un slug de catégorie valide dans \"category\")" });
    if (!data.title_fr) back(from, { error: "Le champ \"title_fr\" est obligatoire pour créer un classement" });
    const titleEn = data.title_en || data.title_fr;
    const { data: created, error } = await db()
      .from("rankings")
      .insert({
        category_id: categoryId,
        title_fr: data.title_fr,
        title_en: titleEn,
        slug: await uniqueSlug(slugify(data.title_fr), "slug"),
        slug_en: await uniqueSlug(slugify(titleEn), "slug_en"),
        description_fr: data.description_fr ?? null,
        description_en: data.description_en ?? null,
        is_published: bool(fd, "publish"),
      })
      .select("id")
      .single();
    if (error) back(from, { error: error.message });
    rankingId = created!.id;
  } else if (bool(fd, "update_meta")) {
    const meta: Record<string, string> = {};
    for (const k of ["title_fr", "title_en", "description_fr", "description_en"] as const) if (data[k]) meta[k] = data[k]!;
    if (Object.keys(meta).length) await db().from("rankings").update({ ...meta, updated_at: new Date().toISOString() }).eq("id", rankingId);
  }

  // 2. Éléments : mise à jour par nom, ajout des nouveaux
  const { data: existing } = await db().from("items").select("id, name, name_en").eq("ranking_id", rankingId);
  const byKey = new Map<string, string>();
  for (const it of existing ?? []) {
    byKey.set(nameKey(it.name), it.id);
    if (it.name_en) byKey.set(nameKey(it.name_en), it.id);
  }
  const touched = new Set<string>();
  const toInsert: Record<string, unknown>[] = [];
  const toUpdate: { id: string; fields: Record<string, unknown> }[] = [];
    let updated = 0;
  data.items.forEach((it, i) => {
    const fields = {
      ai_rank: i + 1,
      ai_score: it.score === null || it.score === undefined ? null : Math.max(0, Math.min(100, it.score)),
      ...(it.name_en && it.name_en !== it.name ? { name_en: it.name_en } : {}),
      ...(it.description_fr ? { description_fr: it.description_fr } : {}),
      ...(it.description_en ? { description_en: it.description_en } : {}),
      ...(it.comment_fr ? { ai_comment_fr: it.comment_fr } : {}),
      ...(it.comment_en ? { ai_comment_en: it.comment_en } : {}),
    };
    const id = byKey.get(nameKey(it.name)) ?? (it.name_en ? byKey.get(nameKey(it.name_en)) : undefined);
    if (id && !touched.has(id)) {
      touched.add(id);
      updated++;
      toUpdate.push({ id, fields });
    } else if (!id) {
      toInsert.push({ ranking_id: rankingId, name: it.name, ...fields });
    }
  });
  for (const u of toUpdate) {
    const { error } = await db().from("items").update(u.fields).eq("id", u.id);
    if (error) back(`/admin/rankings/${rankingId}`, { error: error.message });
  }
  if (toInsert.length) {
    const { error } = await db().from("items").insert(toInsert);
    if (error) back(`/admin/rankings/${rankingId}`, { error: error.message });
  }
  // Les éléments absents de l'import sortent du classement IA (les votes sont conservés)
  const absent = (existing ?? []).filter((e) => !touched.has(e.id)).map((e) => e.id);
  if (absent.length) await db().from("items").update({ ai_rank: null, ai_score: null }).in("id", absent);

  await db().from("rankings").update({ ai_generated_at: new Date().toISOString(), ai_model: "import Claude" }).eq("id", rankingId);
  refreshPublic();
  back(`/admin/rankings/${rankingId}`, {
    ok: `Import réussi : ${updated} élément(s) mis à jour, ${toInsert.length} ajouté(s)${absent.length ? `, ${absent.length} sorti(s) du classement IA` : ""}.`,
  });
}

// ---------------------------------------------------------------------
// Tarifs sponsoring
// ---------------------------------------------------------------------
export async function savePricing(fd: FormData) {
  await requireAdmin();
  const num = (k: keyof typeof DEFAULT_PRICING) => {
    const n = Number(str(fd, k).replace(",", "."));
    return Number.isFinite(n) && n >= 0 ? n : (DEFAULT_PRICING[k] as number);
  };
  const value = {
    ranking_week: num("ranking_week"),
    ranking_month: num("ranking_month"),
    category_week: num("category_week"),
    category_month: num("category_month"),
    quarter_discount_pct: Math.min(90, num("quarter_discount_pct")),
    launch_offer_enabled: bool(fd, "launch_offer_enabled"),
    launch_offer_slots: Math.round(num("launch_offer_slots")),
    cpm_eur: num("cpm_eur"),
    phase2_threshold: Math.round(num("phase2_threshold")),
    monthly_pageviews: Math.round(num("monthly_pageviews")),
  };
  const { error } = await db().from("settings").upsert({ key: "sponsor_pricing", value, updated_at: new Date().toISOString() });
  if (error) back("/admin/pricing", { error: error.message });
  refreshPublic();
  back("/admin/pricing", { ok: "Tarifs enregistrés" });
}
