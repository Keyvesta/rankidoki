import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { sign, verify } from "./security";

export const ADMIN_COOKIE = "rk_admin";
const SESSION_DAYS = 14;

export function createAdminToken() {
  const exp = Date.now() + SESSION_DAYS * 24 * 3600 * 1000;
  return { token: sign(`admin:${exp}`), maxAge: SESSION_DAYS * 24 * 3600 };
}

export function isValidAdminToken(token: string | undefined) {
  const payload = verify(token);
  if (!payload) return false;
  const exp = Number(payload.split(":")[1]);
  return Number.isFinite(exp) && exp > Date.now();
}

export async function isAdmin() {
  const store = await cookies();
  await io(); // la vérification lit l'heure courante (expiration)
  return isValidAdminToken(store.get(ADMIN_COOKIE)?.value);
}

/** À appeler en tête de chaque action/page admin. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
