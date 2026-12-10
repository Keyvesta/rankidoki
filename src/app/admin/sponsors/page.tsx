import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/supabase";
import { Flash } from "@/components/admin/Flash";
import { updateSponsorRequest } from "../actions";

const OFFER_LABEL: Record<string, string> = {
  ranking_week: "Classement 7 j",
  ranking_month: "Classement 1 mois",
  ranking_quarter: "Classement 3 mois",
  category_week: "Catégorie 7 j",
  category_month: "Catégorie 1 mois",
  category_quarter: "Catégorie 3 mois",
  category_exclusive_year: "Exclusivité annuelle",
};

const STATUS: Record<string, string> = { new: "🆕 Nouveau", contacted: "📞 Contacté", won: "✅ Signé", lost: "❌ Perdu" };

export default async function SponsorsPage({ searchParams }: PageProps<"/admin/sponsors">) {
  await requireAdmin();
  const sp = await searchParams;
  const [{ data: requests }, { data: sponsored }] = await Promise.all([
    db().from("sponsor_requests").select("*, ranking:rankings(id, title_fr)").order("created_at", { ascending: false }).limit(200),
    db().from("rankings").select("id, title_fr, sponsor_name, sponsor_url").not("sponsor_name", "is", null),
  ]);
  return (
    <>
      <h1 className="mb-5 text-2xl font-black">Sponsors</h1>
      <Flash ok={sp.ok} error={sp.error} />
      <h2 className="mb-2 text-lg font-black">Demandes reçues</h2>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-500">
            <tr><th className="p-3">Date</th><th className="p-3">Société</th><th className="p-3">Contact</th><th className="p-3">Formule</th><th className="p-3">Cible</th><th className="p-3">Budget</th><th className="p-3">Message</th><th className="p-3">Statut</th></tr>
          </thead>
          <tbody>
            {(requests ?? []).map((r) => (
              <tr key={r.id} className="border-t border-zinc-100 align-top">
                <td className="p-3 text-xs text-zinc-500">{new Date(r.created_at).toLocaleDateString("fr-FR")}</td>
                <td className="p-3 font-bold">{r.company}</td>
                <td className="p-3 text-xs">{r.contact_name}<br /><a className="text-brand-700 underline" href={`mailto:${r.email}`}>{r.email}</a><br />{r.phone}</td>
                <td className="p-3 text-xs">{OFFER_LABEL[r.offer ?? ""] ?? "–"}</td>
                <td className="p-3 text-xs">{r.ranking ? <Link className="underline" href={`/admin/rankings/${r.ranking.id}`}>{r.ranking.title_fr}</Link> : "–"}</td>
                <td className="p-3 text-xs">{r.budget ?? "–"}</td>
                <td className="max-w-xs p-3 text-xs text-zinc-600">{r.message}</td>
                <td className="p-3">
                  <form action={updateSponsorRequest} className="flex gap-1">
                    <input type="hidden" name="id" value={r.id} />
                    <select name="status" defaultValue={r.status} className="input py-1 text-xs">
                      {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <button className="btn-ghost px-2 py-1 text-xs">OK</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(requests ?? []).length === 0 && <p className="p-4 text-sm text-zinc-500">Aucune demande pour l&apos;instant.</p>}
      </div>
      <h2 className="mb-2 mt-8 text-lg font-black">Classements sponsorisés</h2>
      <ul className="card divide-y divide-zinc-100">
        {(sponsored ?? []).map((r) => (
          <li key={r.id} className="flex justify-between p-3 text-sm">
            <Link className="font-bold hover:text-brand-700" href={`/admin/rankings/${r.id}`}>{r.title_fr}</Link>
            <span>{r.sponsor_name}</span>
          </li>
        ))}
        {(sponsored ?? []).length === 0 && <li className="p-3 text-sm text-zinc-500">Aucun pour l&apos;instant. Le naming se règle dans chaque classement.</li>}
      </ul>
    </>
  );
}
