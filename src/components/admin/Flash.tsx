export function Flash({ ok, error }: { ok?: string | string[]; error?: string | string[] }) {
  const o = Array.isArray(ok) ? ok[0] : ok;
  const e = Array.isArray(error) ? error[0] : error;
  if (!o && !e) return null;
  return (
    <div className={`mb-5 rounded-xl px-4 py-3 text-sm font-semibold ${e ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>
      {e ? `⚠️ ${e}` : `✅ ${o}`}
    </div>
  );
}
