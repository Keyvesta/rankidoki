import { NextResponse, type NextRequest } from "next/server";
import { db, isDbConfigured } from "@/lib/supabase";
import { clientIp, hashValue, verifyTurnstile } from "@/lib/security";

const OFFER_IDS = ["ranking_week", "ranking_month", "ranking_quarter", "category_week", "category_month", "category_quarter", "category_exclusive_year"];

export async function POST(request: NextRequest) {
  if (!isDbConfigured()) return NextResponse.json({ error: "db_not_configured" }, { status: 503 });
  const b = (await request.json().catch(() => ({}))) as Record<string, string | undefined>;
  if (b.website) return NextResponse.json({ ok: true });
  const ip = clientIp(request.headers);
  if (!(await verifyTurnstile(b.turnstileToken, ip))) return NextResponse.json({ error: "captcha" }, { status: 400 });

  const company = (b.company ?? "").trim().slice(0, 200);
  const email = (b.email ?? "").trim().slice(0, 200);
  if (company.length < 2 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ error: "fields" }, { status: 400 });
  }
  const uuid = /^[0-9a-f-]{36}$/i;
  const { error } = await db().from("sponsor_requests").insert({
    company,
    email,
    contact_name: (b.contactName ?? "").trim().slice(0, 200) || null,
    phone: (b.phone ?? "").trim().slice(0, 50) || null,
    budget: (b.budget ?? "").trim().slice(0, 100) || null,
    message: (b.message ?? "").trim().slice(0, 3000) || null,
    ranking_id: b.rankingId && uuid.test(b.rankingId) ? b.rankingId : null,
    offer: OFFER_IDS.includes(b.offer ?? "") ? b.offer : null,
    locale: b.locale === "en" ? "en" : "fr",
    ip_hash: hashValue(ip),
  });
  if (error) return NextResponse.json({ error: "error" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
