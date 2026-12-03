"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Quiz } from "@/data/types";
import { t, type Locale } from "@/lib/i18n";
import { playCorrect, playWrong } from "@/lib/sound";
import { RichText } from "@/components/RichText";

interface Props {
  course: string;
  lesson: string;
  quizzes: Quiz[];
  initiallyPassed: boolean;
  initialQuizStreak: number;
  locale: Locale;
}

const LETTERS = ["A", "B", "C", "D"];

export function QuizCard({
  course,
  lesson,
  quizzes,
  initiallyPassed,
  initialQuizStreak,
  locale,
}: Props) {
  const tr = t(locale);
  const router = useRouter();
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle");
  const [passed, setPassed] = useState(initiallyPassed);
  const [streak, setStreak] = useState(initialQuizStreak);
  const [xpToast, setXpToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const quiz = quizzes[qIdx] ?? quizzes[0];
  const questionText = locale === "ar" ? quiz.questionAr : quiz.question;
  const options =
    locale === "ar" && quiz.optionsAr ? quiz.optionsAr : quiz.options;
  const explanation =
    locale === "ar" ? quiz.explanationAr : quiz.explanation;

  async function submit() {
    if (selected === null || busy) return;
    setBusy(true);
    setXpToast(null);
    const isCorrect = selected === quiz.answer;
    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          course,
          lesson,
          correct: isCorrect,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          passed: boolean;
          quizStreak: number;
          reward?: { streakDays: number; streakExtended: boolean };
        };
        setPassed(data.passed);
        setStreak(data.quizStreak);
        setStatus(isCorrect ? "correct" : "wrong");
        if (isCorrect) {
          playCorrect(data.quizStreak);
          setXpToast("+15 XP");
        } else {
          playWrong();
        }
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  function nextQuestion() {
    setQIdx((i) => (i + 1) % quizzes.length);
    setSelected(null);
    setStatus("idle");
    setXpToast(null);
  }

  function retry() {
    setSelected(null);
    setStatus("idle");
  }

  return (
    <section className="lx-surface mt-10 rounded-2xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="lx-text-main flex items-center gap-2 text-lg font-bold">
            <span aria-hidden>⚡</span> {tr.quizTitle}
          </h2>
          {quizzes.length > 1 && (
            <span className="lx-surface-strong lx-text-muted rounded-full px-2.5 py-0.5 text-xs font-semibold">
              {qIdx + 1} / {quizzes.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {streak > 0 && (
            <span className="rounded-full border border-amber-500/35 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-500">
              🔥 {tr.quizStreak}: {streak}
            </span>
          )}
          {passed && (
            <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-500">
              ✓ {tr.quizPassed}
            </span>
          )}
        </div>
      </div>

      <p className="lx-text-main mt-4 text-[15px] font-medium"><RichText text={questionText} /></p>

      <div className="mt-4 grid gap-2">
        {options.map((option, i) => {
          const isAnswer = i === quiz.answer;
          const isSelected = selected === i;
          let style =
            "lx-surface lx-surface-hover lx-text-body";
          if (status !== "idle") {
            if (isAnswer)
              style = "lx-success-text border border-emerald-500/50 bg-emerald-500/15 font-semibold";
            else if (isSelected)
              style = "lx-danger-text border border-rose-500/50 bg-rose-500/15";
            else style = "lx-surface opacity-55";
          } else if (isSelected) {
            style = "border border-indigo-500/70 bg-indigo-500/15 lx-text-main font-semibold";
          }
          return (
            <button
              key={i}
              type="button"
              disabled={status !== "idle" || busy}
              onClick={() => setSelected(i)}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-start text-sm transition-all ${style}`}
            >
              <span
                className={`grid h-6 w-6 shrink-0 place-items-center rounded-md text-xs font-bold ${
                  isSelected || (status !== "idle" && isAnswer)
                    ? "bg-indigo-500 text-white"
                    : "lx-surface-strong lx-text-muted"
                }`}
              >
                {LETTERS[i]}
              </span>
              <span dir="auto" className="font-mono text-[13px]">{option}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {status === "idle" ? (
          <button
            type="button"
            onClick={submit}
            disabled={selected === null || busy}
            className="rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? tr.checking : tr.checkAnswer}
          </button>
        ) : (
          <>
            {quizzes.length > 1 && (
              <button
                type="button"
                onClick={nextQuestion}
                className="rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400"
              >
                {tr.nextQuestion} →
              </button>
            )}
            <button
              type="button"
              onClick={retry}
              className="lx-surface lx-surface-hover lx-text-main rounded-xl px-5 py-2.5 text-sm font-semibold transition"
            >
              {tr.tryAgain}
            </button>
          </>
        )}
        {xpToast && (
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-500">
            {xpToast}
          </span>
        )}
      </div>

      {status !== "idle" && (
        <div
          className={`mt-4 rounded-xl border p-4 text-sm leading-relaxed ${
            status === "correct"
              ? "lx-success-text border-emerald-500/35 bg-emerald-500/10"
              : "lx-danger-text border-rose-500/35 bg-rose-500/10"
          }`}
        >
          <strong className="font-semibold">
            {status === "correct" ? tr.correct : tr.wrong}{" "}
          </strong>
          <span className="lx-text-body"><RichText text={explanation} /></span>
        </div>
      )}
    </section>
  );
}
