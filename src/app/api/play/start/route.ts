import { NextResponse, type NextRequest } from "next/server";
import { db, isDbConfigured } from "@/lib/supabase";
import { clientIp, hashValue, newVoterId, VOTER_COOKIE } from "@/lib/security";

// Démarre une partie King of the Hill.
export async function POST(request: NextRequest) {
  if (!isDbConfigured()) return NextResponse.json({ error: "db_not_configured" }, { status: 503 });
  const body = (await request.json().catch(() => ({}))) as { rankingId?: string; locale?: string };
  if (!body.rankingId || !/^[0-9a-f-]{36}$/i.test(body.rankingId)) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  // Identifiant anonyme du votant (cookie httpOnly, 1 an)
  let voter = request.cookies.get(VOTER_COOKIE)?.value;
  const isNew = !voter || !/^[0-9a-f-]{36}$/i.test(voter);
  if (isNew) voter = newVoterId();

  const ip = clientIp(request.headers);
  const { data, error } = await db().rpc("start_run", {
    p_ranking_id: body.rankingId,
    p_voter: hashValue(voter!),
    p_ip: hashValue(ip),
    p_locale: body.locale === "en" ? "en" : "fr",
  });
  if (error) {
    const code = ["rate_limited", "ranking_not_found", "not_enough_items"].find((c) => error.message.includes(c)) ?? "error";
    return NextResponse.json({ error: code }, { status: code === "rate_limited" ? 429 : 400 });
  }

  // Détails des éléments de la partie (toujours frais, pas de cache)
  const en = body.locale === "en";
  const { data: rows } = await db()
    .from("items")
    .select("id, name, name_en, description_fr, description_en, image_url")
    .in("id", data.sequence);
  const items = Object.fromEntries(
    (rows ?? []).map((i) => [
      i.id,
      {
        id: i.id,
        name: en && i.name_en ? i.name_en : i.name,
        description: (en ? i.description_en || i.description_fr : i.description_fr) ?? "",
        image: i.image_url,
      },
    ]),
  );

  const res = NextResponse.json({ runId: data.run_id, sequence: data.sequence, items });
  if (isNew) {
    res.cookies.set(VOTER_COOKIE, voter!, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 365 * 24 * 3600, path: "/" });
  }
  return res;
}
