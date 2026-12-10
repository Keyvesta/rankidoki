import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["fr", "en"];

// Redirige les URLs sans langue vers /fr ou /en selon le navigateur.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1];
  if (LOCALES.includes(first)) return NextResponse.next();

  const accept = request.headers.get("accept-language") || "";
  const preferred = accept.toLowerCase().startsWith("fr") || !accept.toLowerCase().includes("en") ? "fr" : "en";
  const url = request.nextUrl.clone();
  url.pathname = `/${preferred}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Tout sauf l'API, l'admin, les fichiers statiques et les fichiers SEO
  matcher: ["/((?!api|admin|_next|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)"],
};
