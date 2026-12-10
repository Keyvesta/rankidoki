import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { getRankingSlugById, getRankingBySlug, getRunResult } from "@/lib/data";
import { getDict, isLocale, itemName, tr } from "@/lib/i18n";

// Image de partage (Open Graph) d'un résultat : "Mon vainqueur : X"
export async function GET(request: NextRequest) {
  const runId = request.nextUrl.searchParams.get("run") ?? "";
  const l = request.nextUrl.searchParams.get("locale") ?? "fr";
  const locale = isLocale(l) ? l : "fr";
  const t = getDict(locale);

  let title = "Rankidoki";
  let winner = t.heroTitle;
  let color = "#7c3aed";
  const run = await getRunResult(runId);
  if (run) {
    const slugs = await getRankingSlugById(run.ranking_id);
    const ranking = slugs ? await getRankingBySlug(slugs.slug) : null;
    const champ = ranking?.items.find((i) => i.id === run.champion_id);
    if (ranking && champ) {
      title = tr(ranking, "title", locale);
      winner = itemName(champ, locale);
      color = ranking.category.color ?? color;
    }
  }

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, color: "white", background: `linear-gradient(135deg, ${color}, #1e0b45)` }}>
        <div style={{ display: "flex", fontSize: 36, fontWeight: 800 }}>🏆 Rankidoki</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 34, opacity: 0.85 }}>{title}</div>
          <div style={{ fontSize: 30, color: "#fde047", marginTop: 16, textTransform: "uppercase", letterSpacing: 4 }}>{t.yourWinner}</div>
          <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1.05, marginTop: 8 }}>{winner}</div>
        </div>
        <div style={{ display: "flex", fontSize: 30, opacity: 0.85 }}>🤖 {t.aiShort} vs 👥 {t.peopleShort} · rankidoki.com</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
