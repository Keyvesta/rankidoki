import { NextResponse, type NextRequest } from "next/server";
import { db, isDbConfigured } from "@/lib/supabase";
import { clientIp, hashValue, verifyTurnstile } from "@/lib/security";

export async function POST(request: NextRequest) {
  if (!isDbConfigured()) return NextResponse.json({ error: "db_not_configured" }, { status: 503 });
  const b = (await request.json().catch(() => ({}))) as Record<string, string | undefined>;
  // Pot de miel : les bots remplissent le champ caché "website"
  if (b.website) return NextResponse.json({ ok: true });
  const ip = clientIp(request.headers);
  if (!(await verifyTurnstile(b.turnstileToken, ip))) return NextResponse.json({ error: "captcha" }, { status: 400 });

  const kind = b.kind === "ranking" || b.kind === "category" ? b.kind : "item";
  const name = (b.name ?? "").trim().slice(0, 200);
  if (name.length < 2) return NextResponse.json({ error: "name" }, { status: 400 });
  const ipHash = hashValue(ip);

  // Max 20 suggestions par IP et par jour
  const { count } = await db()
    .from("suggestions")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", new Date(Date.now() - 864e5).toISOString());
  if ((count ?? 0) >= 20) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  const uuid = /^[0-9a-f-]{36}$/i;
  const row = {
    kind,
    name,
    ranking_id: kind === "item" && b.rankingId && uuid.test(b.rankingId) ? b.rankingId : null,
    details: (b.details ?? "").trim().slice(0, 2000) || null,
    email: (b.email ?? "").trim().slice(0, 200) || null,
    locale: b.locale === "en" ? "en" : "fr",
    ip_hash: ipHash,
  };
  let { error } = await db().from("suggestions").insert(row);
  // Classement supprimé entre-temps : on garde la suggestion sans lien
  if (error?.code === "23503") ({ error } = await db().from("suggestions").insert({ ...row, ranking_id: null }));
  if (error) return NextResponse.json({ error: "error" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
