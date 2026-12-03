"use client";

import { useEffect, useState } from "react";
import { t, type Locale, type Theme } from "@/lib/i18n";

interface Props {
  locale: Locale;
  theme: Theme;
}

const LANG_KEY = "learnix_lang";
const THEME_KEY = "learnix_theme";

/** Remember a preference locally (works even when cookies are blocked). */
function remember(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // storage unavailable — the URL still carries the language
  }
}

/** Best-effort server sync; the UI never waits on or depends on it. */
function syncPref(body: { lang?: Locale; theme?: Theme }) {
  fetch("/api/prefs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    keepalive: true,
  }).catch(() => {});
}

/** "/c/python" <-> "/ar/c/python" */
function pathForLocale(pathname: string, next: Locale): string {
  const base = pathname.replace(/^\/ar(?=\/|$)/, "") || "/";
  if (next === "en") return base;
  return base === "/" ? "/ar" : `/ar${base}`;
}

export function NavbarControls({ locale, theme }: Props) {
  const tr = t(locale);
  const [curTheme, setCurTheme] = useState<Theme>(theme);

  useEffect(() => {
    // The pre-paint script may have applied a saved theme that differs from SSR.
    setCurTheme(
      document.documentElement.classList.contains("light") ? "light" : "dark",
    );
  }, []);

  function toggleLang() {
    const next: Locale = locale === "en" ? "ar" : "en";
    remember(LANG_KEY, next);
    syncPref({ lang: next });
    const { pathname, search, hash } = window.location;
    window.location.assign(pathForLocale(pathname, next) + search + hash);
  }

  function toggleTheme() {
    const next: Theme = curTheme === "dark" ? "light" : "dark";
    setCurTheme(next);
    const root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.add(next);
    remember(THEME_KEY, next);
    syncPref({ theme: next });
  }

  const themeLabel = curTheme === "dark" ? tr.lightMode : tr.darkMode;

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={toggleLang}
        data-testid="lang-toggle"
        title={tr.switchLangTitle}
        className="lx-surface lx-surface-hover lx-text-main inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-bold transition"
      >
        <span aria-hidden>🌐</span>
        <span>{tr.switchLangLabel}</span>
      </button>
      <button
        type="button"
        onClick={toggleTheme}
        data-testid="theme-toggle"
        aria-label={themeLabel}
        title={themeLabel}
        className="lx-surface lx-surface-hover lx-text-main grid h-8 w-8 place-items-center rounded-lg text-sm transition"
      >
        {curTheme === "dark" ? "☀️" : "🌙"}
      </button>
    </div>
  );
}
