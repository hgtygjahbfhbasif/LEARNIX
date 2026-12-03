"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import type { Lang } from "@/lib/highlight";
import { t, type Locale } from "@/lib/i18n";
import {
  OUTPUT_CHALLENGES,
  BUG_CHALLENGES,
  SCRAMBLE_CHALLENGES,
  type OutputChallenge,
  type BugChallenge,
  type ScrambleChallenge,
} from "@/data/games";
import type { GameScoreInfo } from "@/lib/progress";
import { playCorrect, playWrong, playStreakUp } from "@/lib/sound";
import { RichText } from "@/components/RichText";

type GameId = "output-rush" | "bug-hunter" | "syntax-scramble";

interface Props {
  locale: Locale;
  initialScores: Record<string, GameScoreInfo>;
}

const LANG_FILTERS: { id: Lang | "all"; label: string; labelAr: string; color: string }[] = [
  { id: "all", label: "All Languages", labelAr: "كل اللغات", color: "#6366f1" },
  { id: "python", label: "Python", labelAr: "بايثون", color: "#4B8BBE" },
  { id: "html", label: "HTML", labelAr: "HTML", color: "#E44D26" },
  { id: "javascript", label: "JavaScript", labelAr: "جافاسكريبت", color: "#EAB308" },
  { id: "csharp", label: "C#", labelAr: "C#", color: "#A855F7" },
  { id: "cpp", label: "C++", labelAr: "C++", color: "#3B82F6" },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function CodingArcade({ locale, initialScores }: Props) {
  const tr = t(locale);
  const router = useRouter();
  const [filter, setFilter] = useState<Lang | "all">("all");
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [scores, setScores] = useState<Record<string, GameScoreInfo>>(initialScores);

  const saveResult = useCallback(
    async (gameId: GameId, score: number, combo: number, xpGain: number) => {
      try {
        const res = await fetch("/api/games/score", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ gameId, score, combo, xpGain }),
        });
        if (res.ok) {
          const data = await res.json();
          setScores((prev) => ({
            ...prev,
            [gameId]: {
              highScore: data.highScore,
              bestCombo: data.bestCombo,
              plays: data.plays,
            },
          }));
          router.refresh();
          return data as {
            highScore: number;
            bestCombo: number;
            isNewHigh: boolean;
            reward?: { streakDays: number; streakExtended: boolean };
          };
        }
      } catch {
        // Ignore network transient
      }
      return null;
    },
    [router],
  );

  if (activeGame === "output-rush") {
    return (
      <OutputRushGame
        locale={locale}
        filter={filter}
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((s) => !s)}
        onExit={() => setActiveGame(null)}
        onSave={(s, c, x) => saveResult("output-rush", s, c, x)}
      />
    );
  }

  if (activeGame === "bug-hunter") {
    return (
      <BugHunterGame
        locale={locale}
        filter={filter}
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((s) => !s)}
        onExit={() => setActiveGame(null)}
        onSave={(s, c, x) => saveResult("bug-hunter", s, c, x)}
      />
    );
  }

  if (activeGame === "syntax-scramble") {
    return (
      <SyntaxScrambleGame
        locale={locale}
        filter={filter}
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((s) => !s)}
        onExit={() => setActiveGame(null)}
        onSave={(s, c, x) => saveResult("syntax-scramble", s, c, x)}
      />
    );
  }

  const cards: {
    id: GameId;
    icon: string;
    title: string;
    desc: string;
    accent: string;
    badge: string;
  }[] = [
    {
      id: "output-rush",
      icon: "⚡",
      title: tr.gameOutputRush,
      desc: tr.gameOutputRushDesc,
      accent: "#f59e0b",
      badge: tr.badgeRush,
    },
    {
      id: "bug-hunter",
      icon: "🐛",
      title: tr.gameBugHunter,
      desc: tr.gameBugHunterDesc,
      accent: "#ef4444",
      badge: tr.badgeBug,
    },
    {
      id: "syntax-scramble",
      icon: "🧩",
      title: tr.gameScramble,
      desc: tr.gameScrambleDesc,
      accent: "#10b981",
      badge: tr.badgeScramble,
    },
  ];

  return (
    <div>
      {/* Filter & Sound bar */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {LANG_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                filter === f.id
                  ? "text-white shadow-md"
                  : "lx-surface lx-surface-hover lx-text-body"
              }`}
              style={filter === f.id ? { background: f.color } : undefined}
            >
              {locale === "ar" ? f.labelAr : f.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setSoundOn((s) => !s)}
          className="lx-surface lx-surface-hover lx-text-main rounded-xl px-3.5 py-2 text-xs font-semibold transition"
        >
          {soundOn ? `🔊 ${tr.soundOn}` : `🔇 ${tr.soundOff}`}
        </button>
      </div>

      {/* 3 Game Cards */}
      <div className="grid gap-5 md:grid-cols-3">
        {cards.map((card) => {
          const stat = scores[card.id] ?? { highScore: 0, bestCombo: 0, plays: 0 };
          return (
            <div
              key={card.id}
              className="lx-surface lx-surface-hover flex flex-col rounded-2xl p-6 transition-all"
            >
              <div className="flex items-center justify-between">
                <span
                  className="grid h-12 w-12 place-items-center rounded-2xl text-2xl shadow-md"
                  style={{ background: `${card.accent}22`, border: `1px solid ${card.accent}55` }}
                >
                  {card.icon}
                </span>
                <span
                  className="rounded-full px-2.5 py-1 text-[11px] font-bold"
                  style={{ color: card.accent, background: `${card.accent}18` }}
                >
                  {card.badge}
                </span>
              </div>

              <h2 className="lx-text-main mt-4 text-xl font-bold">{card.title}</h2>
              <p className="lx-text-muted mt-2 flex-1 text-sm leading-relaxed">
                {card.desc}
              </p>

              <div className="lx-surface-strong mt-5 grid grid-cols-3 gap-2 rounded-xl p-3 text-center">
                <div>
                  <div className="lx-text-dim text-[11px]">{tr.highScore}</div>
                  <div className="lx-text-main font-mono text-sm font-bold">
                    {stat.highScore}
                  </div>
                </div>
                <div>
                  <div className="lx-text-dim text-[11px]">{tr.bestCombo}</div>
                  <div className="font-mono text-sm font-bold text-amber-500">
                    x{stat.bestCombo}
                  </div>
                </div>
                <div>
                  <div className="lx-text-dim text-[11px]">{tr.plays}</div>
                  <div className="lx-text-main font-mono text-sm font-bold">
                    {stat.plays}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveGame(card.id)}
                className="mt-5 w-full rounded-xl py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110"
                style={{
                  background: `linear-gradient(135deg, ${card.accent}, ${card.accent}cc)`,
                }}
              >
                {tr.playNow} {tr.arrow}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
 * GAME 1: OUTPUT RUSH (60s Timed Combo Blitz)
 * ========================================================================== */
function OutputRushGame({
  locale,
  filter,
  soundOn,
  onToggleSound,
  onExit,
  onSave,
}: {
  locale: Locale;
  filter: Lang | "all";
  soundOn: boolean;
  onToggleSound: () => void;
  onExit: () => void;
  onSave: (
    score: number,
    combo: number,
    xp: number,
  ) => Promise<{
    highScore: number;
    bestCombo: number;
    isNewHigh: boolean;
    reward?: { streakDays: number; streakExtended: boolean };
  } | null>;
}) {
  const tr = t(locale);
  const pool =
    filter === "all"
      ? OUTPUT_CHALLENGES
      : OUTPUT_CHALLENGES.filter((c) => c.lang === filter);
  const [deck, setDeck] = useState<OutputChallenge[]>(() => shuffle(pool));
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [lives, setLives] = useState(3);
  const [seconds, setSeconds] = useState(60);
  const [feedback, setFeedback] = useState<"idle" | "hit" | "miss">("idle");
  const [picked, setPicked] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [summary, setSummary] = useState<{
    isNewHigh: boolean;
    highScore: number;
    xpEarned: number;
  } | null>(null);

  const current = deck[idx % deck.length];
  const multiplier = Math.min(5, 1 + Math.floor(combo / 2));

  useEffect(() => {
    if (finished) return;
    const id = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          setFinished(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [finished]);

  useEffect(() => {
    if (!finished || summary) return;
    const xpEarned = Math.max(10, Math.min(120, Math.round(score / 8) + maxCombo * 3));
    if (soundOn) playStreakUp();
    onSave(score, maxCombo, xpEarned).then((res) => {
      setSummary({
        isNewHigh: Boolean(res?.isNewHigh),
        highScore: res?.highScore ?? score,
        xpEarned,
      });
    });
  }, [finished, summary, score, maxCombo, soundOn, onSave]);

  const answer = useCallback(
    (choice: number) => {
      if (finished || feedback !== "idle") return;
      setPicked(choice);
      const ok = choice === current.answer;
      if (ok) {
        const nextCombo = combo + 1;
        const mult = Math.min(5, 1 + Math.floor(nextCombo / 2));
        setScore((s) => s + 20 * mult);
        setCombo(nextCombo);
        setMaxCombo((m) => Math.max(m, nextCombo));
        if (nextCombo % 3 === 0) setSeconds((t) => Math.min(60, t + 2));
        setFeedback("hit");
        if (soundOn) playCorrect(nextCombo);
      } else {
        setCombo(0);
        setLives((l) => {
          const next = l - 1;
          if (next <= 0) setTimeout(() => setFinished(true), 500);
          return next;
        });
        setFeedback("miss");
        if (soundOn) playWrong();
      }
      setTimeout(() => {
        setFeedback("idle");
        setPicked(null);
        setIdx((i) => {
          const next = i + 1;
          if (next >= deck.length) setDeck(shuffle(pool));
          return next % deck.length;
        });
      }, ok ? 550 : 1200);
    },
    [finished, feedback, current, combo, soundOn, deck.length, pool],
  );

  // Keyboard 1-4 shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (["1", "2", "3", "4"].includes(e.key)) {
        answer(Number(e.key) - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answer]);

  function restart() {
    setDeck(shuffle(pool));
    setIdx(0);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setLives(3);
    setSeconds(60);
    setFeedback("idle");
    setPicked(null);
    setFinished(false);
    setSummary(null);
  }

  return (
    <div className="lx-surface mx-auto max-w-2xl rounded-2xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="lx-text-muted hover:lx-text-main text-sm font-semibold"
        >
          {tr.backArrow} {tr.changeGame}
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            className="lx-surface-strong rounded-lg px-2.5 py-1 text-xs"
          >
            {soundOn ? "🔊" : "🔇"}
          </button>
          <span className="rounded-full bg-rose-500/15 px-3 py-1 text-xs font-bold text-rose-500">
            {"❤️".repeat(Math.max(0, lives)) || "💔"}
          </span>
        </div>
      </div>

      {/* HUD */}
      <div className="mt-5 grid grid-cols-3 gap-3 text-center">
        <div className="lx-surface-strong rounded-xl p-3">
          <div className="lx-text-dim text-xs">{tr.score}</div>
          <div className="lx-text-main font-mono text-2xl font-extrabold">{score}</div>
        </div>
        <div
          className={`rounded-xl border p-3 transition ${
            multiplier >= 3
              ? "border-amber-500/60 bg-amber-500/15"
              : "lx-surface-strong"
          }`}
        >
          <div className="lx-text-dim text-xs">{tr.combo}</div>
          <div className="font-mono text-2xl font-extrabold text-amber-500">
            {combo > 0 ? `🔥 ${combo} (x${multiplier})` : "x1"}
          </div>
        </div>
        <div className="lx-surface-strong rounded-xl p-3">
          <div className="lx-text-dim text-xs">{tr.timeLeft}</div>
          <div
            className={`font-mono text-2xl font-extrabold ${
              seconds <= 10 ? "text-rose-500 animate-pulse" : "lx-text-main"
            }`}
          >
            {seconds}s
          </div>
        </div>
      </div>

      {/* Timer bar */}
      <div
        className="mt-3 h-2 w-full overflow-hidden rounded-full"
        style={{ background: "var(--ring-track)" }}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-500 transition-all duration-300"
          style={{ width: `${(seconds / 60) * 100}%` }}
        />
      </div>

      {finished ? (
        <div className="mt-8 text-center">
          <p className="text-4xl">🏆</p>
          <h2 className="lx-text-main mt-2 text-2xl font-extrabold">
            {tr.gameOver}
          </h2>
          {summary?.isNewHigh && (
            <span className="mt-2 inline-block rounded-full bg-amber-500/20 px-4 py-1 text-xs font-bold text-amber-500">
              {tr.newHighScore}
            </span>
          )}
          <div className="mt-5 flex justify-center gap-6 text-sm">
            <div>
              <span className="lx-text-muted block">{tr.score}</span>
              <strong className="lx-text-main font-mono text-xl">{score}</strong>
            </div>
            <div>
              <span className="lx-text-muted block">{tr.bestCombo}</span>
              <strong className="font-mono text-xl text-amber-500">x{maxCombo}</strong>
            </div>
            <div>
              <span className="lx-text-muted block">XP</span>
              <strong className="font-mono text-xl text-emerald-500">
                +{summary?.xpEarned ?? 15}
              </strong>
            </div>
          </div>
          <div className="mt-7 flex justify-center gap-3">
            <button
              type="button"
              onClick={restart}
              className="rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-400"
            >
              {tr.playAgain}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="lx-surface lx-surface-hover lx-text-main rounded-xl px-6 py-3 text-sm font-semibold"
            >
              {tr.changeGame}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6">
          <div className="flex items-center justify-between text-xs">
            <span className="rounded-full bg-indigo-500/15 px-2.5 py-1 font-bold uppercase text-indigo-400">
              {current.lang}
            </span>
            <span className="lx-text-dim">{tr.keysHint}</span>
          </div>

          <pre
            dir="ltr"
            className="mt-3 overflow-x-auto rounded-xl border border-slate-800 bg-[#0d1117] p-4 font-mono text-sm leading-relaxed text-slate-100"
          >
            {current.code}
          </pre>

          <p className="lx-text-main mt-4 text-base font-bold">
            <RichText text={locale === "ar" ? current.questionAr : current.question} />
          </p>

          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {current.options.map((opt, i) => {
              let cls = "lx-surface lx-surface-hover lx-text-main";
              if (feedback !== "idle") {
                if (i === current.answer) {
                  cls = "border border-emerald-500 bg-emerald-500/20 text-emerald-400 font-bold";
                } else if (i === picked) {
                  cls = "border border-rose-500 bg-rose-500/20 text-rose-400";
                }
              }
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => answer(i)}
                  className={`flex items-center gap-2.5 rounded-xl px-4 py-3 text-start font-mono text-sm transition ${cls}`}
                >
                  <span className="lx-surface-strong lx-text-dim grid h-6 w-6 shrink-0 place-items-center rounded text-xs font-bold">
                    {i + 1}
                  </span>
                  <span dir="ltr">{opt}</span>
                </button>
              );
            })}
          </div>

          {feedback === "miss" && (
            <p className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400">
              <RichText text={locale === "ar" ? current.explainAr : current.explain} />
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * GAME 2: BUG HUNTER (Click Buggy Line -> Pick Fix)
 * ========================================================================== */
function BugHunterGame({
  locale,
  filter,
  soundOn,
  onToggleSound,
  onExit,
  onSave,
}: {
  locale: Locale;
  filter: Lang | "all";
  soundOn: boolean;
  onToggleSound: () => void;
  onExit: () => void;
  onSave: (score: number, combo: number, xp: number) => Promise<{ isNewHigh: boolean } | null>;
}) {
  const tr = t(locale);
  const pool =
    filter === "all"
      ? BUG_CHALLENGES
      : BUG_CHALLENGES.filter((c) => c.lang === filter);
  const [deck, setDeck] = useState<BugChallenge[]>(() => shuffle(pool));
  const [idx, setIdx] = useState(0);
  const [step, setStep] = useState<"find-line" | "pick-fix" | "result">("find-line");
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [lives, setLives] = useState(3);
  const [roundResult, setRoundResult] = useState<"ok" | "bad" | null>(null);
  const [finished, setFinished] = useState(false);
  const [xpEarned, setXpEarned] = useState(15);

  const cur = deck[idx % deck.length];
  const totalRounds = Math.min(8, deck.length);

  function finishGame(finalScore: number, best: number) {
    setFinished(true);
    const xp = Math.max(10, Math.min(120, Math.round(finalScore / 8) + best * 4));
    setXpEarned(xp);
    if (soundOn) playStreakUp();
    onSave(finalScore, best, xp);
  }

  function clickLine(lineIndex: number) {
    if (step !== "find-line" || finished) return;
    if (lineIndex === cur.bugLine) {
      if (soundOn) playCorrect(combo + 1);
      setStep("pick-fix");
    } else {
      if (soundOn) playWrong();
      setCombo(0);
      const nextLives = lives - 1;
      setLives(nextLives);
      if (nextLives <= 0) finishGame(score, maxCombo);
    }
  }

  function pickFix(fixIdx: number) {
    if (step !== "pick-fix" || finished) return;
    const ok = fixIdx === cur.correctFix;
    setStep("result");
    if (ok) {
      const nextCombo = combo + 1;
      const mult = Math.min(5, 1 + Math.floor(nextCombo / 2));
      const nextScore = score + 30 * mult;
      const nextBest = Math.max(maxCombo, nextCombo);
      setScore(nextScore);
      setCombo(nextCombo);
      setMaxCombo(nextBest);
      setRoundResult("ok");
      if (soundOn) playCorrect(nextCombo);
      setTimeout(() => advance(nextScore, nextBest, lives), 900);
    } else {
      setCombo(0);
      setRoundResult("bad");
      if (soundOn) playWrong();
      const nextLives = lives - 1;
      setLives(nextLives);
      setTimeout(() => advance(score, maxCombo, nextLives), 1400);
    }
  }

  function advance(curScore: number, curBest: number, curLives: number) {
    if (curLives <= 0 || idx + 1 >= totalRounds) {
      finishGame(curScore, curBest);
      return;
    }
    setIdx((i) => i + 1);
    setStep("find-line");
    setRoundResult(null);
  }

  function restart() {
    setDeck(shuffle(pool));
    setIdx(0);
    setStep("find-line");
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setLives(3);
    setRoundResult(null);
    setFinished(false);
  }

  return (
    <div className="lx-surface mx-auto max-w-2xl rounded-2xl p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onExit}
          className="lx-text-muted hover:lx-text-main text-sm font-semibold"
        >
          {tr.backArrow} {tr.changeGame}
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            className="lx-surface-strong rounded-lg px-2.5 py-1 text-xs"
          >
            {soundOn ? "🔊" : "🔇"}
          </button>
          <span className="rounded-full bg-rose-500/15 px-3 py-1 text-xs font-bold text-rose-500">
            {"❤️".repeat(Math.max(0, lives)) || "💔"}
          </span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3 text-center">
        <div className="lx-surface-strong rounded-xl p-3">
          <div className="lx-text-dim text-xs">{tr.score}</div>
          <div className="lx-text-main font-mono text-2xl font-extrabold">{score}</div>
        </div>
        <div className="lx-surface-strong rounded-xl p-3">
          <div className="lx-text-dim text-xs">{tr.combo}</div>
          <div className="font-mono text-2xl font-extrabold text-amber-500">
            🔥 {combo}
          </div>
        </div>
        <div className="lx-surface-strong rounded-xl p-3">
          <div className="lx-text-dim text-xs">{tr.bugLabel}</div>
          <div className="lx-text-main font-mono text-2xl font-extrabold">
            {Math.min(idx + 1, totalRounds)}/{totalRounds}
          </div>
        </div>
      </div>

      {finished ? (
        <div className="mt-8 text-center">
          <p className="text-4xl">🐛✨</p>
          <h2 className="lx-text-main mt-2 text-2xl font-extrabold">{tr.gameOver}</h2>
          <p className="mt-2 font-mono text-lg text-emerald-500">
            {score} {tr.pts} · +{xpEarned} XP
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={restart}
              className="rounded-xl bg-rose-500 px-6 py-3 text-sm font-bold text-white hover:bg-rose-400"
            >
              {tr.playAgain}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="lx-surface lx-text-main rounded-xl px-6 py-3 text-sm font-semibold"
            >
              {tr.changeGame}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <h3 className="lx-text-main font-bold">
              {locale === "ar" ? cur.titleAr : cur.title}
            </h3>
            <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-bold uppercase text-rose-400">
              {cur.lang}
            </span>
          </div>
          <p className="lx-text-muted mt-1 text-xs">
            {step === "find-line"
              ? locale === "ar"
                ? "الخطوة 1: انقر على السطر الذي يحتوي الخطأ:"
                : "Step 1: Click the line that contains the bug:"
              : locale === "ar"
                ? "الخطوة 2: اختر الإصلاح الصحيح:"
                : "Step 2: Pick the correct patch:"}
          </p>

          <div
            dir="ltr"
            className="mt-3 overflow-hidden rounded-xl border border-slate-800 bg-[#0d1117] py-2 font-mono text-[13px]"
          >
            {cur.lines.map((line, i) => {
              const isBugFound = step !== "find-line" && i === cur.bugLine;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => clickLine(i)}
                  className={`flex w-full items-center gap-3 px-3 py-1.5 text-left transition ${
                    isBugFound
                      ? "bg-amber-500/20 text-amber-200"
                      : step === "find-line"
                        ? "text-slate-200 hover:bg-white/10"
                        : "text-slate-400"
                  }`}
                >
                  <span className="w-5 select-none text-right text-slate-600">
                    {i + 1}
                  </span>
                  <span className="whitespace-pre">{line}</span>
                  {isBugFound && (
                    <span className="ml-auto text-xs font-bold text-amber-400">
                      ← BUG
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {step !== "find-line" && (
            <div className="mt-4 grid gap-2">
              {cur.fixes.map((fix, i) => (
                <button
                  key={i}
                  type="button"
                  disabled={step === "result"}
                  onClick={() => pickFix(i)}
                  className={`rounded-xl border px-4 py-3 text-left font-mono text-xs transition ${
                    step === "result" && i === cur.correctFix
                      ? "border-emerald-500 bg-emerald-500/20 text-emerald-400 font-bold"
                      : "lx-surface lx-surface-hover lx-text-main"
                  }`}
                  dir="ltr"
                >
                  {fix}
                </button>
              ))}
            </div>
          )}

          {step === "result" && (
            <div
              className={`mt-3 rounded-xl border p-3 text-xs ${
                roundResult === "ok"
                  ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-400"
                  : "border-rose-500/35 bg-rose-500/10 text-rose-400"
              }`}
            >
              <RichText text={locale === "ar" ? cur.explainAr : cur.explain} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * GAME 3: SYNTAX SCRAMBLE (Code Token Assembly)
 * ========================================================================== */
function SyntaxScrambleGame({
  locale,
  filter,
  soundOn,
  onToggleSound,
  onExit,
  onSave,
}: {
  locale: Locale;
  filter: Lang | "all";
  soundOn: boolean;
  onToggleSound: () => void;
  onExit: () => void;
  onSave: (score: number, combo: number, xp: number) => Promise<{ isNewHigh: boolean } | null>;
}) {
  const tr = t(locale);
  const pool =
    filter === "all"
      ? SCRAMBLE_CHALLENGES
      : SCRAMBLE_CHALLENGES.filter((c) => c.lang === filter);
  const [deck, setDeck] = useState<ScrambleChallenge[]>(() => shuffle(pool));
  const [idx, setIdx] = useState(0);
  const [tray, setTray] = useState<{ token: string; id: number }[]>([]);
  const [picked, setPicked] = useState<{ token: string; id: number }[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [status, setStatus] = useState<"idle" | "ok" | "bad">("idle");
  const [finished, setFinished] = useState(false);

  const cur = deck[idx % deck.length];
  const total = Math.min(8, deck.length);

  useEffect(() => {
    const items = cur.tokens.map((token, id) => ({ token, id }));
    setTray(shuffle(items));
    setPicked([]);
    setStatus("idle");
  }, [cur]);

  function addToken(item: { token: string; id: number }) {
    if (status !== "idle") return;
    setTray((t) => t.filter((x) => x.id !== item.id));
    setPicked((p) => [...p, item]);
  }

  function removeToken(item: { token: string; id: number }) {
    if (status !== "idle") return;
    setPicked((p) => p.filter((x) => x.id !== item.id));
    setTray((t) => [...t, item]);
  }

  function checkAnswer() {
    if (picked.length !== cur.tokens.length || status !== "idle") return;
    const isExact = picked.every((p, i) => p.token === cur.tokens[i]);
    if (isExact) {
      const nextCombo = combo + 1;
      const mult = Math.min(5, 1 + Math.floor(nextCombo / 2));
      const nextScore = score + 25 * mult;
      const nextBest = Math.max(maxCombo, nextCombo);
      setScore(nextScore);
      setCombo(nextCombo);
      setMaxCombo(nextBest);
      setStatus("ok");
      if (soundOn) playCorrect(nextCombo);
      setTimeout(() => {
        if (idx + 1 >= total) {
          setFinished(true);
          if (soundOn) playStreakUp();
          onSave(nextScore, nextBest, Math.max(15, Math.round(nextScore / 7)));
        } else {
          setIdx((i) => i + 1);
        }
      }, 700);
    } else {
      setCombo(0);
      setStatus("bad");
      if (soundOn) playWrong();
      setTimeout(() => setStatus("idle"), 900);
    }
  }

  function restart() {
    setDeck(shuffle(pool));
    setIdx(0);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setFinished(false);
  }

  return (
    <div className="lx-surface mx-auto max-w-2xl rounded-2xl p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onExit}
          className="lx-text-muted hover:lx-text-main text-sm font-semibold"
        >
          {tr.backArrow} {tr.changeGame}
        </button>
        <button
          type="button"
          onClick={onToggleSound}
          className="lx-surface-strong rounded-lg px-2.5 py-1 text-xs"
        >
          {soundOn ? "🔊" : "🔇"}
        </button>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3 text-center">
        <div className="lx-surface-strong rounded-xl p-3">
          <div className="lx-text-dim text-xs">{tr.score}</div>
          <div className="lx-text-main font-mono text-2xl font-extrabold">{score}</div>
        </div>
        <div className="lx-surface-strong rounded-xl p-3">
          <div className="lx-text-dim text-xs">{tr.combo}</div>
          <div className="font-mono text-2xl font-extrabold text-amber-500">
            🔥 {combo}
          </div>
        </div>
        <div className="lx-surface-strong rounded-xl p-3">
          <div className="lx-text-dim text-xs">{tr.puzzleLabel}</div>
          <div className="lx-text-main font-mono text-2xl font-extrabold">
            {Math.min(idx + 1, total)}/{total}
          </div>
        </div>
      </div>

      {finished ? (
        <div className="mt-8 text-center">
          <p className="text-4xl">🧩🎉</p>
          <h2 className="lx-text-main mt-2 text-2xl font-extrabold">{tr.gameOver}</h2>
          <p className="mt-2 font-mono text-lg text-emerald-500">
            {score} {tr.pts} · {tr.bestCombo} x{maxCombo}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={restart}
              className="rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400"
            >
              {tr.playAgain}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="lx-surface lx-text-main rounded-xl px-6 py-3 text-sm font-semibold"
            >
              {tr.changeGame}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <p className="lx-text-main font-bold">
              <RichText text={locale === "ar" ? cur.promptAr : cur.prompt} />
            </p>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold uppercase text-emerald-400">
              {cur.lang}
            </span>
          </div>

          {/* Target code tray */}
          <div
            dir="ltr"
            className={`mt-4 flex min-h-[68px] flex-wrap items-center gap-2 rounded-xl border p-3.5 font-mono text-sm ${
              status === "ok"
                ? "border-emerald-500 bg-emerald-500/15"
                : status === "bad"
                  ? "border-rose-500 bg-rose-500/15"
                  : "border-slate-700 bg-[#0d1117]"
            }`}
          >
            {picked.length === 0 ? (
              <span className="text-xs text-slate-500">
                {locale === "ar"
                  ? "اضغط على القطع بالأسفل بالترتيب الصحيح…"
                  : "Tap tokens below in the right order…"}
              </span>
            ) : (
              picked.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => removeToken(item)}
                  className="rounded-lg bg-indigo-500 px-2.5 py-1.5 text-xs font-bold text-white shadow transition hover:bg-indigo-400"
                >
                  {item.token}
                </button>
              ))
            )}
          </div>

          {/* Available tokens */}
          <div dir="ltr" className="mt-4 flex flex-wrap gap-2">
            {tray.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => addToken(item)}
                className="lx-surface lx-surface-hover lx-text-main rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition"
              >
                {item.token}
              </button>
            ))}
          </div>

          <div className="mt-5 flex gap-3">
            <button
              type="button"
              onClick={checkAnswer}
              disabled={picked.length !== cur.tokens.length}
              className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-40"
            >
              {tr.checkAnswer}
            </button>
            <button
              type="button"
              onClick={() => {
                setTray(shuffle([...tray, ...picked]));
                setPicked([]);
                setStatus("idle");
              }}
              className="lx-surface lx-text-muted rounded-xl px-4 py-2.5 text-sm font-semibold"
            >
              {tr.resetCode}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
