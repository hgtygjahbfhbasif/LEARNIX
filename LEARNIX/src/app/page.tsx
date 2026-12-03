import Link from "next/link";
import {
  courses,
  totalLessons,
  totalMinutes,
  type Course,
} from "@/data/courses";
import { getLearnerId } from "@/lib/learner";
import { loadProgress, utcDayOffset } from "@/lib/progress";
import { getPrefs } from "@/lib/prefs";
import { computeAchievements, getRank, localePath, t } from "@/lib/i18n";
import { CourseBadge } from "@/components/CourseBadge";
import { ProgressBar, ProgressRing } from "@/components/Progress";
import { highlight } from "@/lib/highlight";

export const dynamic = "force-dynamic";

const heroCode = `# Run real code, earn XP & keep your streak!
langs = ["Python", "HTML", "JS", "C#", "C++"]
for i, lang in enumerate(langs, 1):
    print(f"{i}. Mastering {lang} on Learnix")`;

function courseStats(course: Course) {
  const minutes = course.lessons.reduce((n, l) => n + l.minutes, 0);
  return { count: course.lessons.length, minutes };
}

export default async function HomePage() {
  const [{ locale }, learnerId] = await Promise.all([
    getPrefs(),
    getLearnerId(),
  ]);
  const progress = await loadProgress(learnerId);
  const tr = t(locale);
  const rank = getRank(progress.xp);
  const L = (path: string) => localePath(locale, path);

  const totalDone = courses.reduce(
    (n, c) =>
      n +
      c.lessons.filter((l) => progress.completed.has(`${c.slug}/${l.slug}`))
        .length,
    0,
  );

  const startedCoursesCount = courses.filter((c) =>
    c.lessons.some((l) => progress.completed.has(`${c.slug}/${l.slug}`)),
  ).length;

  const bestGameCombo = Math.max(
    0,
    ...Object.values(progress.games).map((g) => g.bestCombo),
  );

  const achievements = computeAchievements({
    xp: progress.xp,
    streakDays: progress.streakDays,
    longestStreak: progress.longestStreak,
    terminalRuns: progress.terminalRuns,
    completedCount: totalDone,
    passedQuizzesCount: progress.passed.size,
    bestQuizStreak: progress.bestQuizStreak,
    bestGameCombo,
    startedCoursesCount,
  });

  let nextUp: { course: Course; lessonSlug: string; title: string } | null =
    null;
  for (const course of courses) {
    const lesson = course.lessons.find(
      (l) => !progress.completed.has(`${course.slug}/${l.slug}`),
    );
    if (lesson) {
      nextUp = {
        course,
        lessonSlug: lesson.slug,
        title: locale === "ar" ? lesson.titleAr : lesson.title,
      };
      break;
    }
  }

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = utcDayOffset(i - 6);
    const active = progress.activeDays.includes(date);
    return { date, dayLabel: date.slice(5), active, isToday: i === 6 };
  });

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      {/* ---------------------------------------------------------- hero */}
      <section className="grid items-center gap-10 pb-12 pt-12 sm:pt-16 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="lx-accent-text inline-flex items-center gap-2 rounded-full border border-indigo-500/35 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold">
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--accent-text)" }} />
            {tr.heroBadge}
          </p>
          <h1 className="lx-text-main mt-5 text-[clamp(2.1rem,5.5vw,3.4rem)] font-extrabold leading-[1.15] tracking-tight">
            {tr.heroTitle1}
            <br />
            <span className="lx-hero-gradient">{tr.heroTitle2}</span>
          </h1>
          <p className="lx-text-muted mt-5 max-w-xl text-[15px] leading-relaxed">
            {tr.heroDesc}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={L(
                nextUp
                  ? `/c/${nextUp.course.slug}/${nextUp.lessonSlug}`
                  : "/c/python",
              )}
              className="lx-brand-fill rounded-xl px-5 py-3 text-sm font-bold transition hover:brightness-110"
            >
              {totalDone > 0 ? tr.heroCtaContinue : tr.heroCtaStart}
            </Link>
            <Link
              href={L("/playground")}
              className="lx-surface lx-surface-hover lx-text-main rounded-xl px-5 py-3 text-sm font-semibold transition"
            >
              💻 {tr.heroCtaTerminal}
            </Link>
            <Link
              href={L("/games")}
              className="lx-warning-text rounded-xl border border-amber-500/40 bg-amber-500/15 px-5 py-3 text-sm font-bold transition hover:bg-amber-500/25"
            >
              🎮 {tr.heroCtaGames}
            </Link>
          </div>
        </div>

        {/* Code always stays left-to-right */}
        <div dir="ltr" className="relative hidden lg:block">
          <div className="absolute -inset-6 -z-10 rounded-full bg-indigo-500/15 blur-3xl" />
          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1117] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.65)]">
            <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="flex gap-1.5">
                  <i className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                  <i className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                  <i className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                </span>
                <span className="ml-2 font-mono text-xs text-slate-400">
                  learnix_live.py
                </span>
              </div>
              <Link
                href={L("/playground")}
                className="rounded bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/30"
              >
                {tr.runLive}
              </Link>
            </div>
            <pre className="p-5 text-[13px] leading-relaxed">
              <code
                className="font-mono text-slate-200"
                dangerouslySetInnerHTML={{ __html: highlight(heroCode, "python") }}
              />
            </pre>
          </div>
        </div>
      </section>

      {/* ----------------------------------------- streak & stats hub */}
      <section
        id="streak"
        className="lx-surface mb-14 scroll-mt-20 rounded-2xl p-6 sm:p-8"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
          <div className="flex items-center gap-5">
            <ProgressRing done={totalDone} total={totalLessons} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="lx-text-main text-lg font-extrabold">
                  {tr.welcomeBack}
                </h2>
                <span className="lx-accent-text rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-bold">
                  Lv.{rank.level} ·{" "}
                  {locale === "ar" ? rank.titleAr : rank.title}
                </span>
              </div>
              <p className="lx-text-muted mt-1 text-sm">
                <strong className="lx-text-main">{totalDone}</strong>{" "}
                {tr.of} {totalLessons} {tr.lessonsWord} {tr.completedOf} · ~
                {Math.round(totalMinutes / 6) / 10} {tr.hrs}
              </p>
              <div className="mt-3 max-w-xs">
                <div className="mb-1 flex justify-between text-xs">
                  <span className="lx-text-muted">{tr.dailyGoal}</span>
                  <span className="lx-success-text font-mono font-bold" dir="ltr">
                    {progress.dailyXp} / {progress.dailyGoal} XP
                  </span>
                </div>
                <ProgressBar
                  done={progress.dailyXp}
                  total={progress.dailyGoal}
                  accent="var(--success)"
                />
              </div>
            </div>
          </div>

          <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="lx-surface-strong rounded-xl p-3 text-center">
              <div className="text-lg">🔥</div>
              <div className="lx-text-main font-mono text-xl font-extrabold">
                {progress.streakDays}d
              </div>
              <div className="lx-text-dim text-[11px]">
                {tr.dayStreak} ({tr.bestStreak}: {progress.longestStreak}d)
              </div>
            </div>
            <div className="lx-surface-strong rounded-xl p-3 text-center">
              <div className="text-lg">⚡</div>
              <div className="lx-accent-text font-mono text-xl font-extrabold">
                {progress.xp}
              </div>
              <div className="lx-text-dim text-[11px]">{tr.totalXp}</div>
            </div>
            <div className="lx-surface-strong rounded-xl p-3 text-center">
              <div className="text-lg">🎯</div>
              <div className="lx-warning-text font-mono text-xl font-extrabold">
                {progress.quizStreak}
              </div>
              <div className="lx-text-dim text-[11px]">
                {tr.quizStreak} ({tr.bestStreak}: {progress.bestQuizStreak})
              </div>
            </div>
            <div className="lx-surface-strong rounded-xl p-3 text-center">
              <div className="text-lg">💻</div>
              <div className="lx-success-text font-mono text-xl font-extrabold">
                {progress.terminalRuns}
              </div>
              <div className="lx-text-dim text-[11px]">{tr.terminalRuns}</div>
            </div>
          </div>
        </div>

        <div className="lx-border mt-6 flex flex-wrap items-center justify-between gap-4 border-t pt-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="lx-text-muted text-xs font-semibold">
              {tr.last7Days}:
            </span>
            <div className="flex items-center gap-1.5" dir="ltr">
              {last7Days.map((d) => (
                <div
                  key={d.date}
                  title={d.date}
                  className={`flex flex-col items-center rounded-lg border px-2 py-1 font-mono text-[10px] ${
                    d.active
                      ? "border-amber-500/50 bg-amber-500/15 font-bold text-amber-500"
                      : d.isToday
                        ? "lx-text-muted border-dashed border-indigo-500/40"
                        : "lx-border lx-text-dim opacity-70"
                  }`}
                >
                  <span>{d.active ? "🔥" : "·"}</span>
                  <span>{d.dayLabel}</span>
                </div>
              ))}
            </div>
          </div>

          {nextUp && (
            <Link
              href={L(`/c/${nextUp.course.slug}/${nextUp.lessonSlug}`)}
              className="rounded-xl px-4 py-2 text-xs font-bold text-white shadow transition hover:brightness-110"
              style={{
                background: `linear-gradient(135deg, ${nextUp.course.accent}, ${nextUp.course.accent}bb)`,
              }}
            >
              {locale === "ar" ? nextUp.course.titleAr : nextUp.course.title}:{" "}
              {nextUp.title} {tr.arrow}
            </Link>
          )}
        </div>
      </section>

      {/* ------------------------------------------------------- courses */}
      <section id="courses" className="scroll-mt-20">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="lx-text-main text-2xl font-extrabold tracking-tight">
              {tr.pickLanguage}
            </h2>
            <p className="lx-text-muted mt-1 text-sm">{tr.pickLanguageSub}</p>
          </div>
          <span className="lx-surface lx-text-muted rounded-full px-3 py-1 text-xs font-semibold">
            {tr.navSubtitle}
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
            const stats = courseStats(course);
            const done = course.lessons.filter((l) =>
              progress.completed.has(`${course.slug}/${l.slug}`),
            ).length;
            const next = course.lessons.find(
              (l) => !progress.completed.has(`${course.slug}/${l.slug}`),
            );
            const cta =
              done === 0
                ? tr.startCourse
                : done === stats.count
                  ? tr.reviewCourse
                  : tr.continueCourse;
            const nextTitle = next
              ? locale === "ar"
                ? next.titleAr
                : next.title
              : "";

            return (
              <Link
                key={course.slug}
                href={L(`/c/${course.slug}`)}
                className="lx-surface lx-surface-hover group flex flex-col rounded-2xl p-5 transition-all hover:-translate-y-0.5"
              >
                <div className="flex items-center gap-3">
                  <CourseBadge course={course} />
                  <div>
                    <h3 className="lx-text-main font-bold">
                      {locale === "ar" ? course.titleAr : course.title}
                    </h3>
                    <p className="lx-text-dim text-xs">
                      {locale === "ar" ? course.taglineAr : course.tagline}
                    </p>
                  </div>
                </div>

                <p className="lx-text-muted mt-4 line-clamp-2 flex-1 text-[13px] leading-relaxed">
                  {locale === "ar" ? course.descriptionAr : course.description}
                </p>

                <div className="lx-text-dim mt-4 flex items-center gap-3 text-xs">
                  <span>
                    {stats.count} {tr.lessonsWord} · ~{stats.minutes} {tr.min}
                  </span>
                  <span className="lx-text-main ms-auto font-semibold">
                    {done}/{stats.count}
                  </span>
                </div>
                <ProgressBar
                  done={done}
                  total={stats.count}
                  accent={course.accent}
                  className="mt-2"
                />

                <span
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold transition group-hover:gap-2.5"
                  style={{ color: course.accent }}
                >
                  {cta}
                  {done > 0 && done < stats.count ? `: ${nextTitle}` : ""}{" "}
                  {tr.arrow}
                </span>
              </Link>
            );
          })}

          <div className="lx-surface flex flex-col justify-center rounded-2xl border-dashed p-5">
            <div className="flex items-center gap-2">
              <span className="text-2xl" aria-hidden>
                🚀
              </span>
              <h3 className="lx-text-main font-bold">{tr.whyLearnix}</h3>
            </div>
            <ul className="lx-text-muted mt-3 space-y-2 text-[13px]">
              {tr.whyBullets.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <span className="text-indigo-500">✦</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex gap-2">
              <Link
                href={L("/playground")}
                className="flex-1 rounded-lg bg-emerald-500/15 py-2 text-center text-xs font-bold text-emerald-500 hover:bg-emerald-500/25"
              >
                💻 {tr.navTerminal}
              </Link>
              <Link
                href={L("/games")}
                className="flex-1 rounded-lg bg-amber-500/15 py-2 text-center text-xs font-bold text-amber-500 hover:bg-amber-500/25"
              >
                🎮 {tr.navGames}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- achievements */}
      <section className="mt-14">
        <h2 className="lx-text-main text-xl font-extrabold tracking-tight">
          🏆 {tr.achievementsTitle}
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {achievements.map((a) => (
            <div
              key={a.id}
              className={`lx-surface rounded-2xl p-4 transition ${
                a.unlocked ? "border-amber-500/40" : "opacity-60"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl">{a.icon}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    a.unlocked
                      ? "bg-emerald-500/15 text-emerald-500"
                      : "lx-surface-strong lx-text-dim"
                  }`}
                >
                  {a.unlocked ? `✓ ${tr.unlocked}` : tr.locked}
                </span>
              </div>
              <h3 className="lx-text-main mt-2 text-sm font-bold">
                {locale === "ar" ? a.titleAr : a.title}
              </h3>
              <p className="lx-text-muted mt-0.5 text-xs">
                {locale === "ar" ? a.descAr : a.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
