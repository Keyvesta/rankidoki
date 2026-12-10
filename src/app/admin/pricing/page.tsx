import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/supabase";
import { DEFAULT_PRICING, quarterPrice, type SponsorPricing } from "@/lib/pricing";
import { Flash } from "@/components/admin/Flash";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { savePricing } from "../actions";

export default async function PricingPage({ searchParams }: PageProps<"/admin/pricing">) {
  await requireAdmin();
  const sp = await searchParams;
  const { data } = await db().from("settings").select("value").eq("key", "sponsor_pricing").maybeSingle();
  const p: SponsorPricing = { ...DEFAULT_PRICING, ...((data?.value as Partial<SponsorPricing>) ?? {}) };
  const { count: won } = await db().from("sponsor_requests").select("id", { count: "exact", head: true }).eq("status", "won");
  const phase2 = p.monthly_pageviews >= p.phase2_threshold;
  const n = (label: string, name: keyof SponsorPricing, suffix = "€") => (
    <label>
      <span className="label">{label}</span>
      <div className="flex items-center gap-2">
        <input name={name} type="number" step="any" min={0} defaultValue={String(p[name])} className="input" />
        <span className="text-sm text-zinc-500">{suffix}</span>
      </div>
    </label>
  );
  return (
    <>
      <h1 className="mb-5 text-2xl font-black">Tarifs sponsoring</h1>
      <Flash ok={sp.ok} error={sp.error} />
      <form action={savePricing} className="flex flex-col gap-6">
        <section className="card grid gap-4 p-5 sm:grid-cols-2">
          <h2 className="font-black sm:col-span-2">Prix de base (HT)</h2>
          {n("Classement · 7 jours", "ranking_week")}
          {n("Classement · 1 mois", "ranking_month")}
          {n("Catégorie · 7 jours", "category_week")}
          {n("Catégorie · 1 mois", "category_month")}
          {n("Remise 3 mois", "quarter_discount_pct", "%")}
          <div className="self-end text-sm text-zinc-600">
            3 mois → classement <strong>{quarterPrice(p.ranking_month, p.quarter_discount_pct)} €</strong> · catégorie <strong>{quarterPrice(p.category_month, p.quarter_discount_pct)} €</strong>
            <br />Exclusivité annuelle d&apos;une catégorie : sur devis.
          </div>
        </section>
        <section className="card grid gap-4 p-5 sm:grid-cols-2">
          <h2 className="font-black sm:col-span-2">Offre de lancement : 1 mois offert</h2>
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="launch_offer_enabled" defaultChecked={p.launch_offer_enabled} /> Active</label>
          {n("Nombre de sponsors concernés", "launch_offer_slots", "")}
          <p className="text-sm text-zinc-600 sm:col-span-2">
            Sponsors signés (statut « Signé ») : <strong>{won ?? 0}</strong> · places restantes affichées : <strong>{Math.max(0, p.launch_offer_slots - (won ?? 0))}</strong>
          </p>
        </section>
        <section className="card grid gap-4 p-5 sm:grid-cols-3">
          <h2 className="font-black sm:col-span-3">Phase 2 : prix indexé sur l&apos;audience</h2>
          {n("CPM (20 à 30 € conseillé)", "cpm_eur")}
          {n("Seuil de pages vues / mois", "phase2_threshold", "")}
          {n("Pages vues du mois dernier (Vercel / Plausible)", "monthly_pageviews", "")}
          <p className="text-sm text-zinc-600 sm:col-span-3">
            {phase2 ? "🟢 Phase 2 active : la page publique affiche « dès … » et l'indexation CPM." : "⚪ Phase 1 : prix fixes affichés."} Repère de prix pour un classement :
            pages vues du classement / 1 000 × CPM. Exemple : 10 000 vues/mois × {p.cpm_eur} € = <strong>{Math.round((10000 / 1000) * p.cpm_eur)} €</strong>.
          </p>
        </section>
        <div><SubmitButton>Enregistrer les tarifs</SubmitButton></div>
      </form>
    </>
  );
}
