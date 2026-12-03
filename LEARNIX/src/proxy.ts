import { NextResponse, type NextRequest } from "next/server";

/**
 * Language lives in the URL: "/ar/..." renders Arabic, everything else English.
 *
 * "/ar/c/python" is rewritten internally to "/c/python" and the server is told
 * the locale through a request header. Unlike a cookie, this works everywhere —
 * including inside a cross-site iframe (like an editor's preview pane), where
 * browsers block SameSite=Lax cookies.
 */
const LOCALE_HEADER = "x-learnix-locale";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const headers = new Headers(request.headers);

  if (pathname === "/ar" || pathname.startsWith("/ar/")) {
    headers.set(LOCALE_HEADER, "ar");
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.rewrite(url, { request: { headers } });
  }

  headers.set(LOCALE_HEADER, "en");
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
