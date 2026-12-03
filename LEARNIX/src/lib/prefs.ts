import { cookies, headers } from "next/headers";
import type { Locale, Theme } from "@/lib/i18n";

export const LANG_COOKIE = "learnix_lang";
export const THEME_COOKIE = "learnix_theme";

/** Set by src/proxy.ts from the URL ("/ar/..." → "ar"). */
const LOCALE_HEADER = "x-learnix-locale";

export async function getPrefs(): Promise<{ locale: Locale; theme: Theme }> {
  const [h, store] = await Promise.all([headers(), cookies()]);

  // The URL is the source of truth for the language; the cookie is only a
  // fallback for requests that didn't pass through the proxy.
  const fromUrl = h.get(LOCALE_HEADER);
  const locale: Locale =
    fromUrl === "ar" || fromUrl === "en"
      ? fromUrl
      : store.get(LANG_COOKIE)?.value === "ar"
        ? "ar"
        : "en";

  const theme: Theme =
    store.get(THEME_COOKIE)?.value === "light" ? "light" : "dark";

  return { locale, theme };
}

/**
 * Cookie attributes that still work when the app is embedded in another
 * site's iframe (e.g. a preview pane). SameSite=Lax cookies are silently
 * dropped there; SameSite=None + Secure + Partitioned (CHIPS) are accepted.
 */
export function crossSiteCookie(maxAgeSeconds: number) {
  return {
    path: "/",
    maxAge: maxAgeSeconds,
    sameSite: "none" as const,
    secure: true,
    partitioned: true,
  };
}
