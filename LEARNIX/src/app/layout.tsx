import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { courses } from "@/data/courses";
import { getPrefs } from "@/lib/prefs";
import { getLearnerId } from "@/lib/learner";
import { loadProgress } from "@/lib/progress";
import { getRank, localePath, t } from "@/lib/i18n";
import { NavbarControls } from "@/components/NavbarControls";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getPrefs();
  const tr = t(locale);
  return {
    title: { default: tr.metaTitle, template: `%s · ${tr.brand}` },
    description: tr.metaDesc,
  };
}

/**
 * Runs before first paint. Re-applies the saved theme, and sends returning
 * Arabic users to the "/ar" version of the page. Uses localStorage, which
 * keeps working inside cross-site iframes where cookies are blocked.
 */
const PREFS_SCRIPT = `(function(){try{var d=document.documentElement,s=window.localStorage;var t=s.getItem("learnix_theme");if(t==="light"||t==="dark"){d.classList.remove("light","dark");d.classList.add(t);}var l=s.getItem("learnix_lang"),p=location.pathname,ar=p==="/ar"||p.indexOf("/ar/")===0;if(l==="ar"&&!ar){location.replace((p==="/"?"/ar":"/ar"+p)+location.search+location.hash);}}catch(e){}})();`;

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [{ locale, theme }, learnerId] = await Promise.all([
    getPrefs(),
    getLearnerId(),
  ]);
  const progress = await loadProgress(learnerId);
  const tr = t(locale);
  const rank = getRank(progress.xp);
  const L = (path: string) => localePath(locale, path);

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={theme}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased">
        <script dangerouslySetInnerHTML={{ __html: PREFS_SCRIPT }} />
        <div
          className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[420px]"
          style={{
            background:
              "radial-gradient(60% 100% at 50% 0%, var(--bg-glow), transparent)",
          }}
        />
        <header
          className="sticky top-0 z-20 border-b backdrop-blur-md"
          style={{
            backgroundColor: "var(--bg-nav)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
            <div className="flex items-center gap-4">
              <Link href={L("/")} className="flex items-center gap-2.5">
                <span className="lx-brand-fill grid h-8 w-8 place-items-center rounded-lg font-mono text-[13px] font-bold">
                  &gt;_
                </span>
                <span className="lx-text-main text-[15px] font-extrabold tracking-tight">
                  {tr.brand}
                </span>
              </Link>

              <nav className="hidden items-center gap-1 text-sm md:flex">
                <Link
                  href={L("/#courses")}
                  className="lx-text-muted hover:lx-text-main rounded-lg px-3 py-1.5 font-medium transition hover:bg-indigo-500/10"
                >
                  {tr.navCourses}
                </Link>
                <Link
                  href={L("/playground")}
                  className="lx-text-muted hover:lx-text-main rounded-lg px-3 py-1.5 font-medium transition hover:bg-indigo-500/10"
                >
                  💻 {tr.navTerminal}
                </Link>
                <Link
                  href={L("/games")}
                  className="lx-text-muted hover:lx-text-main rounded-lg px-3 py-1.5 font-medium transition hover:bg-indigo-500/10"
                >
                  🎮 {tr.navGames}
                </Link>
              </nav>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 md:hidden">
                <Link
                  href={L("/playground")}
                  title={tr.navTerminal}
                  className="lx-surface lx-text-main grid h-8 w-8 place-items-center rounded-lg text-sm"
                >
                  💻
                </Link>
                <Link
                  href={L("/games")}
                  title={tr.navGames}
                  className="lx-surface lx-text-main grid h-8 w-8 place-items-center rounded-lg text-sm"
                >
                  🎮
                </Link>
              </div>

              <Link
                href={L("/#streak")}
                className={`inline-flex h-8 items-center gap-2 rounded-lg border px-2.5 text-xs font-bold transition ${
                  progress.activeToday
                    ? "lx-warning-text border-amber-500/45 bg-amber-500/15"
                    : "lx-surface lx-text-muted"
                }`}
              >
                <span className={progress.streakDays > 0 ? "animate-flame" : ""}>
                  🔥
                </span>
                <span>{progress.streakDays}d</span>
                <span className="opacity-40">|</span>
                <span className="lx-accent-text" dir="ltr">
                  ⚡ {progress.xp} XP · Lv.{rank.level}
                </span>
              </Link>

              <NavbarControls locale={locale} theme={theme} />
            </div>
          </div>
        </header>

        <main>{children}</main>

        <footer className="lx-border mt-20 border-t py-10">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 text-center sm:px-6">
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
              {courses.map((c) => (
                <Link
                  key={c.slug}
                  href={L(`/c/${c.slug}`)}
                  className="lx-text-muted hover:lx-text-main font-medium transition"
                >
                  {locale === "ar" ? c.titleAr : c.title}
                </Link>
              ))}
              <Link
                href={L("/playground")}
                className="lx-text-muted hover:lx-text-main font-medium transition"
              >
                {tr.navTerminal}
              </Link>
              <Link
                href={L("/games")}
                className="lx-text-muted hover:lx-text-main font-medium transition"
              >
                {tr.navGames}
              </Link>
            </div>
            <p className="lx-text-dim text-xs">{tr.footerTag}</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
