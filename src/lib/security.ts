import "server-only";
import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";

const secret = () => process.env.APP_SECRET || "dev-secret-change-me";

/** Hash irréversible (on ne stocke jamais une IP en clair : RGPD). */
export function hashValue(value: string) {
  return createHash("sha256").update(`${secret()}:${value}`).digest("hex").slice(0, 32);
}

/** IP du visiteur derrière Vercel / un proxy. */
export function clientIp(headers: Headers) {
  const fwd = headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] || headers.get("x-real-ip") || "0.0.0.0").trim();
}

export const VOTER_COOKIE = "rk_voter";

export function newVoterId() {
  return randomUUID();
}

/** Signature HMAC pour les jetons (session admin). */
export function sign(payload: string) {
  const sig = createHmac("sha256", secret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verify(token: string | undefined | null): string | null {
  if (!token) return null;
  const i = token.lastIndexOf(".");
  if (i < 0) return null;
  const payload = token.slice(0, i);
  const expected = sign(payload);
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return payload;
}

/** Vérifie un jeton Cloudflare Turnstile (anti-bot gratuit). Ignoré si non configuré. */
export async function verifyTurnstile(token: string | null | undefined, ip: string) {
  const key = process.env.TURNSTILE_SECRET_KEY;
  if (!key) return true;
  if (!token) return false;
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret: key, response: token, remoteip: ip }),
  });
  const data = (await res.json()) as { success?: boolean };
  return Boolean(data.success);
}
