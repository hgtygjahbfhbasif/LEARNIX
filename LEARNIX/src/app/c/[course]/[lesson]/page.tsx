import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCourse, type Course, type Lesson } from "@/data/courses";
import { getLearnerId } from "@/lib/learner";
import { loadProgress } from "@/lib/progress";
import { getPrefs } from "@/lib/prefs";
import { localePath, t } from "@/lib/i18n";
import { CodeBlock } from "@/components/CodeBlock";
import { TerminalRunner } from "@/components/TerminalRunner";
import { QuizCard } from "@/components/QuizCard";
import { MarkCompleteButton } from "@/components/MarkCompleteButton";
import { RichText } from "@/components/RichText";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ course: string; lesson: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ course: courseSlug, lesson: lessonSlug }, { locale }] =
    await Promise.all([params, getPrefs()]);
  const course = getCourse(courseSlug);
  const lesson = course?.lessons.find((l) => l.slug === lessonSlug);
  if (!course || !lesson) return { title: t(locale).notFoundTitle };
  return locale === "ar"
    ? { title: `${lesson.titleAr} — ${course.titleAr}`, description: lesson.summaryAr }
    : { title: `${lesson.title} — ${course.title}`, description: lesson.summary };
}

function findCourseAndLesson(
  courseSlug: string,
  lessonSlug: string,
): { course: Course; lesson: Lesson; index: number } | null {
  const course = getCourse(courseSlug);
  if (!course) return null;
  const index = course.lessons.findIndex((l) => l.slug === lessonSlug);
  if (index === -1) return null;
  return { course, lesson: course.lessons[index], index };
}

export default async function LessonPage({ params }: Props) {
  const { course: courseSlug, lesson: lessonSlug } = await params;
  const found = findCourseAndLesson(courseSlug, lessonSlug);
  if (!found) notFound();
  const { course, lesson, index } = found;

  const [{ locale }, learnerId] = await Promise.all([
    getPrefs(),
    getLearnerId(),
  ]);
  const progress = await loadProgress(learnerId);
  const tr = t(locale);
  const L = (path: string) => localePath(locale, path);

  const key = `${course.slug}/${lesson.slug}`;
  const completed = progress.completed.has(key);
  const passed = progress.passed.has(key);

  const prev = index > 0 ? course.lessons[index - 1] : null;
  const next =
    index < course.lessons.length - 1 ? course.lessons[index + 1] : null;

  const courseName = locale === "ar" ? course.titleAr : course.title;
  const lessonTitle = locale === "ar" ? lesson.titleAr : lesson.title;
  const lessonSummary = locale === "ar" ? lesson.summaryAr : lesson.summary;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <nav className="lx-text-dim flex flex-wrap items-center gap-1.5 text-sm">
        <Link href={L("/#courses")} className="hover:lx-text-main transition">
          {tr.courses}
        </Link>
        <span aria-hidden>/</span>
        <Link href={L(`/c/${course.slug}`)} className="hover:lx-text-main transition">
          {courseName}
        </Link>
        <span aria-hidden>/</span>
        <span className="lx-text-main font-medium">{lessonTitle}</span>
      </nav>

      <header className="mt-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span
            className="rounded-full px-3 py-1"
            style={{
              color: course.accent,
              background: `${course.accent}1f`,
              border: `1px solid ${course.accent}55`,
            }}
          >
            {courseName}
          </span>
          <span className="lx-surface-strong lx-text-muted rounded-full px-3 py-1">
            {tr.lessonOf} {index + 1} {tr.of} {course.lessons.length}
          </span>
          <span className="lx-surface-strong lx-text-muted rounded-full px-3 py-1">
            {lesson.minutes} {tr.min}
          </span>
          <span className="lx-surface-strong lx-text-muted rounded-full px-3 py-1">
            {tr.levels[lesson.level]}
          </span>
          {completed && (
            <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-emerald-500">
              ✓ {tr.completed}
            </span>
          )}
        </div>
        <h1 className="lx-text-main mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
          {lessonTitle}
        </h1>
        <p className="lx-text-muted mt-3 text-[15px] leading-relaxed">
          <RichText text={lessonSummary} />
        </p>
      </header>

      <article className="mt-9">
        {lesson.sections.map((section) => {
          const sHeading = locale === "ar" ? section.headingAr : section.heading;
          const sBody = locale === "ar" ? section.bodyAr : section.body;
          const sBullets =
            locale === "ar" && section.bulletsAr
              ? section.bulletsAr
              : section.bullets;

          return (
            <section key={section.heading} className="mb-10">
              <h2 className="lx-text-main text-xl font-bold tracking-tight">
                {sHeading}
              </h2>
              {sBody && (
                <p className="lx-text-body mt-3 text-[15px] leading-relaxed">
                  <RichText text={sBody} />
                </p>
              )}
              {sBullets && (
                <ul className="mt-3 space-y-2">
                  {sBullets.map((b) => (
                    <li
                      key={b}
                      className="lx-text-body flex gap-2.5 text-[14px] leading-relaxed"
                    >
                      <span
                        className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ background: course.accent }}
                        aria-hidden
                      />
                      <span><RichText text={b} /></span>
                    </li>
                  ))}
                </ul>
              )}
              {section.tip && (
                <div
                  className={`mt-4 rounded-xl border p-4 text-sm leading-relaxed ${
                    section.tip.kind === "warn"
                      ? "border-amber-500/35 bg-amber-500/10"
                      : "border-indigo-500/35 bg-indigo-500/10"
                  }`}
                >
                  <strong
                    className={`me-1.5 font-bold ${
                      section.tip.kind === "warn"
                        ? "text-amber-500"
                        : "text-indigo-500"
                    }`}
                  >
                    {section.tip.kind === "warn"
                      ? `⚠️ ${tr.watchOut}:`
                      : `💡 ${tr.proTip}:`}
                  </strong>
                  <span className="lx-text-body">
                    <RichText text={locale === "ar" ? section.tip.textAr : section.tip.text} />
                  </span>
                </div>
              )}
              {section.code && (
                <CodeBlock
                  code={section.code}
                  lang={course.lang}
                  label={section.codeLabel ?? `${course.slug}.${course.fileExt}`}
                />
              )}
            </section>
          );
        })}
      </article>

      <section className="my-10">
        <div className="mb-3">
          <h2 className="lx-text-main flex items-center gap-2 text-xl font-extrabold">
            <span aria-hidden>💻</span> {tr.lessonChallenge}
          </h2>
          <p className="lx-text-muted mt-1 text-sm">
            <RichText text={locale === "ar" ? lesson.challenge.promptAr : lesson.challenge.prompt} />
          </p>
        </div>

        <TerminalRunner
          initialLang={course.lang}
          initialCode={lesson.challenge.starterCode}
          initialStdin={lesson.challenge.stdin}
          locale={locale}
          title={`challenge.${course.fileExt}`}
        />

        <p className="lx-text-dim mt-2.5 text-xs">
          💡 <RichText text={locale === "ar" ? lesson.challenge.hintAr : lesson.challenge.hint} />
        </p>
      </section>

      <div className="lx-border flex flex-wrap items-center gap-3 border-t pt-8">
        <MarkCompleteButton
          course={course.slug}
          lesson={lesson.slug}
          completed={completed}
          accent={course.accent}
          locale={locale}
        />
        <Link
          href={L(`/c/${course.slug}`)}
          className="lx-surface lx-surface-hover lx-text-main rounded-xl px-5 py-2.5 text-sm font-semibold transition"
        >
          {tr.backToCourse} {courseName}
        </Link>
      </div>

      <QuizCard
        course={course.slug}
        lesson={lesson.slug}
        quizzes={lesson.quizzes}
        initiallyPassed={passed}
        initialQuizStreak={progress.quizStreak}
        locale={locale}
      />

      <nav className="mt-10 grid gap-3 sm:grid-cols-2">
        {prev ? (
          <Link
            href={L(`/c/${course.slug}/${prev.slug}`)}
            className="lx-surface lx-surface-hover group rounded-2xl p-4 transition"
          >
            <span className="lx-text-dim text-xs">
              {tr.backArrow} {tr.previous}
            </span>
            <span className="lx-text-main mt-1 block text-sm font-semibold">
              {locale === "ar" ? prev.titleAr : prev.title}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={L(`/c/${course.slug}/${next.slug}`)}
            className="lx-surface lx-surface-hover group rounded-2xl p-4 text-end transition"
          >
            <span className="lx-text-dim text-xs">
              {tr.next} {tr.arrow}
            </span>
            <span className="lx-text-main mt-1 block text-sm font-semibold">
              {locale === "ar" ? next.titleAr : next.title}
            </span>
          </Link>
        ) : (
          <Link
            href={L("/#courses")}
            className="lx-surface lx-surface-hover group rounded-2xl p-4 text-end transition"
          >
            <span className="lx-text-dim text-xs">{tr.courseFinished} 🎉</span>
            <span className="lx-text-main mt-1 block text-sm font-semibold">
              {tr.backAllCourses}
            </span>
          </Link>
        )}
      </nav>
    </div>
  );
}
