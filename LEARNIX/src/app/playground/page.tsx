import type { Metadata } from "next";
import Link from "next/link";
import { getPrefs } from "@/lib/prefs";
import { getLearnerId } from "@/lib/learner";
import { loadProgress } from "@/lib/progress";
import { localePath, t } from "@/lib/i18n";
import { PLAYGROUND_PRESETS } from "@/data/courses";
import { TerminalRunner } from "@/components/TerminalRunner";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Live Code Terminal",
  description:
    "Write and run Python, HTML, JavaScript, C#, and C++ directly in Learnix with real terminal output and streak rewards.",
};

export default async function PlaygroundPage() {
  const [{ locale }, learnerId] = await Promise.all([
    getPrefs(),
    getLearnerId(),
  ]);
  const progress = await loadProgress(learnerId);
  const tr = t(locale);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            href={localePath(locale, "/")}
            className="lx-text-dim hover:lx-text-main text-xs font-semibold transition"
          >
            {tr.backArrow} {tr.brand}
          </Link>
          <h1 className="lx-text-main mt-2 text-3xl font-extrabold tracking-tight">
            💻 {tr.terminalTitle}
          </h1>
          <p className="lx-text-muted mt-1.5 max-w-2xl text-sm">
            {tr.terminalSub}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="lx-surface lx-text-main rounded-xl px-3.5 py-2 text-xs font-bold">
            💻 {tr.terminalRuns}: {progress.terminalRuns}
          </span>
          <span className="rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-bold text-amber-500">
            🔥 {progress.streakDays}d
          </span>
        </div>
      </div>

      <TerminalRunner
        initialLang="python"
        initialCode={PLAYGROUND_PRESETS.python[0].code}
        locale={locale}
        showLangSwitcher
      />
    </div>
  );
}
