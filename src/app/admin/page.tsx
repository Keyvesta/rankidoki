import Link from "next/link";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { db, isDbConfigured } from "@/lib/supabase";
import { logout } from "./actions";

async function count(table: string, filter?: (q: any) => any) { // eslint-disable-line @typescript-eslint/no-explicit-any
  let q = db().from(table).select("*", { count: "exact", head: true });
  if (filter) q = filter(q);
  const { count } = await q;
  return count ?? 0;
}

function timeWindows() {
  const now = Date.now();
  return { since: new Date(now - 864e5).toISOString(), week: new Date(now - 7 * 864e5).toISOString() };
}

export default async function Dashboard() {
  await requireAdmin();
  if (!isDbConfigured()) {
    return <div className="card p-6 text-red-700">Base non configurée : renseigne SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY.</div>;
  }
  await connection();
  const { since, week } = timeWindows();
  const [cats, rankings, published, items, duels, duels24, runs24, runsWeek, pending, sponsorsNew] = await Promise.all([
    count("categories"),
    count("rankings"),
    count("rankings", (q) => q.eq("is_published", true)),
    count("items"),
    count("duels", (q) => q.eq("counted", true)),
    count("duels", (q) => q.gte("created_at", since)),
    count("runs", (q) => q.gte("created_at", since).not("completed_at", "is", null)),
    count("runs", (q) => q.gte("created_at", week).not("completed_at", "is", null)),
    count("suggestions", (q) => q.eq("status", "pending")),
    count("sponsor_requests", (q) => q.eq("status", "new")),
  ]);
  const stats = [
    { label: "Catégories", value: cats, href: "/admin/categories" },
    { label: "Classements publiés", value: `${published} / ${rankings}`, href: "/admin/rankings" },
    { label: "Éléments", value: items },
    { label: "Votes comptés (total)", value: duels },
    { label: "Votes 24 h", value: duels24 },
    { label: "Parties terminées 24 h", value: runs24 },
    { label: "Parties terminées 7 j", value: runsWeek },
    { label: "Suggestions à modérer", value: pending, href: "/admin/suggestions", alert: pending > 0 },
    { label: "Demandes sponsor nouvelles", value: sponsorsNew, href: "/admin/sponsors", alert: sponsorsNew > 0 },
  ];
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-black">Tableau de bord</h1>
        <form action={logout}><button className="btn-ghost">Déconnexion</button></form>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => {
          const body = (
            <div className={`card p-5 ${s.alert ? "border-orange-300 bg-orange-50" : ""}`}>
              <div className="text-xs font-bold uppercase text-zinc-500">{s.label}</div>
              <div className="mt-1 text-3xl font-black">{s.value}</div>
            </div>
          );
          return s.href ? <Link key={s.label} href={s.href}>{body}</Link> : <div key={s.label}>{body}</div>;
        })}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/admin/rankings#new" className="btn-primary">+ Nouveau classement (import Claude)</Link>
        <Link href="/admin/categories#new" className="btn-ghost">+ Nouvelle catégorie</Link>
      </div>
    </>
  );
}
