import { NextResponse, type NextRequest } from "next/server";
import { db, isDbConfigured } from "@/lib/supabase";
import { clientIp, hashValue, VOTER_COOKIE } from "@/lib/security";

const UUID = /^[0-9a-f-]{36}$/i;

// Enregistre un choix dans un duel. Toute la vérification se fait en base (play_vote).
export async function POST(request: NextRequest) {
  if (!isDbConfigured()) return NextResponse.json({ error: "db_not_configured" }, { status: 503 });
  const body = (await request.json().catch(() => ({}))) as { runId?: string; winnerId?: string };
  const voter = request.cookies.get(VOTER_COOKIE)?.value;
  if (!body.runId || !body.winnerId || !UUID.test(body.runId) || !UUID.test(body.winnerId) || !voter) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const { data, error } = await db().rpc("play_vote", {
    p_run_id: body.runId,
    p_voter: hashValue(voter),
    p_ip: hashValue(clientIp(request.headers)),
    p_winner: body.winnerId,
  });
  if (error) {
    const code = ["too_fast", "run_completed", "run_expired", "invalid_choice", "forbidden", "run_not_found"].find((c) => error.message.includes(c)) ?? "error";
    return NextResponse.json({ error: code }, { status: code === "too_fast" ? 429 : 400 });
  }
  return NextResponse.json({ done: data.done, championId: data.champion_id, step: data.step });
}
