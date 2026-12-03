import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCourse } from "@/data/courses";
import { getLearnerId } from "@/lib/learner";
import { loadProgress } from "@/lib/progress";
import { getPrefs } from "@/lib/prefs";
import { localePath, t } from "@/lib/i18n";
import { CourseBadge } from "@/components/CourseBadge";
import { ProgressBar } from "@/components/Progress";
import { RichText } from "@/components/RichText";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ course: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ course: slug }, { locale }] = await Promise.all([params, getPrefs()]);
  const course = getCourse(slug);
  if (!course) return { title: t(locale).notFoundTitle };
  return {
    title: locale === "ar" ? course.titleAr : `${course.title} course`,
    description: locale === "ar" ? course.descriptionAr : course.description,
  };
}

export default async function CoursePage({ params }: Props) {
  const { course: slug } = await params;
  const course = getCourse(slug);
  if (!course) notFound();

  const [{ locale }, learnerId] = await Promise.all([
    getPrefs(),
    getLearnerId(),
  ]);
  const progress = await loadProgress(learnerId);
  const tr = t(locale);
  const L = (path: string) => localePath(locale, path);

  const doneCount = course.lessons.filter((l) =>
    progress.completed.has(`${course.slug}/${l.slug}`),
  ).length;
  const totalMinutes = course.lessons.reduce((n, l) => n + l.minutes, 0);
  const nextIndex = course.lessons.findIndex(
    (l) => !progress.completed.has(`${course.slug}/${l.slug}`),
  );
  const cta =
    doneCount === 0
      ? tr.startCourse
      : nextIndex === -1
        ? tr.reviewCourse
        : tr.continueCourse;
  const ctaHref = L(
    `/c/${course.slug}/${course.lessons[nextIndex === -1 ? 0 : nextIndex].slug}`,
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link
        href={L("/#courses")}
        className="lx-text-muted hover:lx-text-main text-sm font-medium transition"
      >
        {tr.backArrow} {tr.allCourses}
      </Link>

      <header className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
        <CourseBadge course={course} size="lg" />
        <div className="flex-1">
          <h1 className="lx-text-main text-3xl font-extrabold tracking-tight">
            {locale === "ar" ? course.titleAr : course.title}
          </h1>
          <p className="mt-1 text-sm font-semibold" style={{ color: course.accent }}>
            {locale === "ar" ? course.taglineAr : course.tagline}
          </p>
        </div>
        <Link
          href={ctaHref}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
          style={{
            background: `linear-gradient(135deg, ${course.accent}, ${course.accent}bb)`,
            boxShadow: `0 10px 26px -8px ${course.accent}88`,
          }}
        >
          {cta} {tr.arrow}
        </Link>
      </header>

      <p className="lx-text-muted mt-5 text-[15px] leading-relaxed">
        {locale === "ar" ? course.descriptionAr : course.description}
      </p>

      <div className="lx-surface mt-6 rounded-2xl p-5">
        <div className="flex items-center justify-between text-sm">
          <span className="lx-text-muted">
            <strong className="lx-text-main">{doneCount}</strong> {tr.of}{" "}
            {course.lessons.length} {tr.lessonsWord} {tr.completedOf}
          </span>
          <span className="lx-text-dim text-xs">
            {course.lessons.length} {tr.lessonsWord} · ~{totalMinutes} {tr.min}
          </span>
        </div>
        <ProgressBar
          done={doneCount}
          total={course.lessons.length}
          accent={course.accent}
          className="mt-3"
        />
      </div>

      <ol className="mt-8 space-y-3">
        {course.lessons.map((lesson, i) => {
          const key = `${course.slug}/${lesson.slug}`;
          const completed = progress.completed.has(key);
          const passed = progress.passed.has(key);
          return (
            <li key={lesson.slug}>
              <Link
                href={L(`/c/${course.slug}/${lesson.slug}`)}
                className="lx-surface lx-surface-hover group flex items-center gap-4 rounded-2xl p-4 transition-all"
              >
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm font-bold ${
                    completed
                      ? "bg-emerald-500/15 text-emerald-500"
                      : "lx-surface-strong lx-text-muted"
                  }`}
                >
                  {completed ? (
                    <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5">
                      <path
                        d="M4 10.5l4 4 8-9"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="lx-text-main font-semibold">
                      {locale === "ar" ? lesson.titleAr : lesson.title}
                    </span>
                    {passed && (
                      <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-indigo-500">
                        {tr.quizDone}
                      </span>
                    )}
                  </span>
                  <span className="lx-text-dim mt-0.5 block truncate text-[13px]">
                    <RichText text={locale === "ar" ? lesson.summaryAr : lesson.summary} />
                  </span>
                </span>
                <span className="lx-text-dim hidden shrink-0 text-end text-xs sm:block">
                  <span className="block">
                    {lesson.minutes} {tr.min}
                  </span>
                  <span className="block opacity-75">
                    {tr.levels[lesson.level]}
                  </span>
                </span>
                <span className="lx-text-dim transition group-hover:scale-110">
                  {tr.arrow}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
