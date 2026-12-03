"use client";

import { useMemo, useState } from "react";

type Question = { prompt: string; code?: string; options: string[]; answer: number; why: string };
const rounds: { id: string; title: string; subtitle: string; questions: Question[] }[] = [
  {
    id: "logic", title: "Logic Sprint", subtitle: "Choose the best next step in a tiny programming puzzle.",
    questions: [
      { prompt: "A score starts at 0. You add 5, then multiply by 2. What is the result?", options: ["10", "7", "12", "25"], answer: 0, why: "Follow the operations in order: (0 + 5) × 2 = 10." },
      { prompt: "Which structure is best when you need to repeat a task a known number of times?", options: ["A loop", "A comment", "A variable name", "A string"], answer: 0, why: "Loops repeat instructions; a for loop is commonly used when the count is known." },
      { prompt: "A program should choose between two paths based on a condition. What do you need?", options: ["A conditional", "An image", "A file name", "A package"], answer: 0, why: "An if/else conditional selects a path based on whether a condition is true." },
    ],
  },
  {
    id: "predict", title: "Predict the Output", subtitle: "Read the snippet and predict what it prints.",
    questions: [
      { prompt: "What is printed?", code: "x = 3\nprint(x * 2 + 1)", options: ["7", "9", "6", "5"], answer: 0, why: "Multiplication happens before addition: 3 × 2 + 1 = 7." },
      { prompt: "What is printed?", code: "name = \"Ada\"\nprint(name[0])", options: ["A", "a", "Ada", "0"], answer: 0, why: "String indexes start at zero, so index 0 is the first character." },
      { prompt: "What is printed?", code: "items = [2, 4, 6]\nprint(len(items))", options: ["2", "3", "4", "6"], answer: 1, why: "The list contains three items, so len(items) returns 3." },
    ],
  },
  {
    id: "debug", title: "Debug Detective", subtitle: "Spot the mistake before the program runs.",
    questions: [
      { prompt: "What is missing from this Python line?", code: "if score > 10\n    print(\"Great!\")", options: ["A colon after the condition", "A semicolon", "A second if", "Quotation marks around score"], answer: 0, why: "Python starts an indented block with a colon after the if condition." },
      { prompt: "Which variable name is invalid in JavaScript?", code: "Choose the invalid name.", options: ["userScore", "_total", "2ndPlace", "$price"], answer: 2, why: "A JavaScript identifier cannot begin with a digit." },
      { prompt: "What is the issue with this HTML?", code: "<p>Hello</div>", options: ["The closing tag does not match", "The text needs a class", "Paragraphs cannot contain text", "HTML needs semicolons"], answer: 0, why: "The opening p element must be closed with </p>, not </div>." },
    ],
  },
];

export function ArcadeExtras() {
  const [gameId, setGameId] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const active = useMemo(() => rounds.find((r) => r.id === gameId), [gameId]);
  const question = active?.questions[step];
  const finished = !!active && step >= active.questions.length;

  function start(id: string) { setGameId(id); setStep(0); setChoice(null); setScore(0); }
  function next() { if (!active) return; setStep((s) => s + 1); setChoice(null); }
  function reset() { if (gameId) start(gameId); }

  return (
    <section className="mt-8">
      <div className="mb-4">
        <h2 className="lx-text-main text-xl font-extrabold">More ways to practice</h2>
        <p className="lx-text-muted mt-1 text-sm">Short, playable challenges that train problem-solving skills.</p>
      </div>
      {!active ? (
        <div className="grid gap-3 md:grid-cols-3">
          {rounds.map((game, i) => (
            <button key={game.id} onClick={() => start(game.id)} className="lx-surface lx-surface-hover rounded-2xl p-5 text-left transition hover:-translate-y-0.5">
              <div className="mb-3 text-2xl">{["⚡", "🔍", "🛠️"][i]}</div>
              <h3 className="lx-text-main font-bold">{game.title}</h3>
              <p className="lx-text-muted mt-1 text-sm">{game.subtitle}</p>
              <span className="lx-accent-text mt-4 inline-block text-xs font-bold">Play challenge →</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="lx-surface rounded-2xl p-5 sm:p-7">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div><p className="lx-accent-text text-xs font-bold uppercase tracking-wider">{active.title}</p><p className="lx-text-muted mt-1 text-xs">Question {Math.min(step + 1, active.questions.length)} of {active.questions.length}</p></div>
            <button onClick={() => setGameId(null)} className="lx-text-muted rounded-lg px-3 py-2 text-sm hover:bg-black/5">Exit</button>
          </div>
          {finished ? (
            <div className="py-6 text-center">
              <div className="text-4xl">🏆</div><h3 className="lx-text-main mt-3 text-2xl font-extrabold">Round complete!</h3>
              <p className="lx-text-muted mt-2">You scored {score} out of {active.questions.length}.</p>
              <button onClick={reset} className="lx-brand-fill mt-5 rounded-xl px-5 py-2.5 text-sm font-bold">Play again</button>
            </div>
          ) : question ? (
            <>
              <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-black/10"><div className="h-full rounded-full bg-violet-500 transition-all" style={{ width: `${(step / active.questions.length) * 100}%` }} /></div>
              <h3 className="lx-text-main text-lg font-bold">{question.prompt}</h3>
              {question.code && <pre className="lx-surface-strong mt-4 overflow-x-auto rounded-xl p-4 text-sm leading-6"><code>{question.code}</code></pre>}
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {question.options.map((option, i) => (
                  <button key={option} disabled={choice !== null} onClick={() => { setChoice(i); if (i === question.answer) setScore((s: number) => s + 1); }} className={`rounded-xl border p-3 text-left text-sm font-semibold transition ${choice === i ? (i === question.answer ? "border-emerald-500 bg-emerald-500/10" : "border-rose-500 bg-rose-500/10") : "lx-surface-hover lx-border lx-text-body"} disabled:cursor-default`}>
                    <span className="mr-2 opacity-60">{String.fromCharCode(65 + i)}.</span>{option}
                  </button>
                ))}
              </div>
              {choice !== null && <div className="mt-4 rounded-xl bg-black/5 p-4 text-sm"><p className="lx-text-main font-bold">{choice === question.answer ? "Correct!" : "Not quite."}</p><p className="lx-text-muted mt-1">{question.why}</p><button onClick={next} className="lx-brand-fill mt-3 rounded-lg px-4 py-2 text-xs font-bold">{step === active.questions.length - 1 ? "See results" : "Next question"}</button></div>}
            </>
          ) : null}
        </div>
      )}
    </section>
  );
}
