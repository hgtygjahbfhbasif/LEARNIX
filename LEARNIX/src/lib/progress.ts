import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  gameScores,
  learners,
  lessonProgress,
  quizResults,
} from "@/db/schema";

export interface GameScoreInfo {
  highScore: number;
  bestCombo: number;
  plays: number;
}

export interface ProgressData {
  completed: Set<string>;
  passed: Set<string>;
  xp: number;
  streakDays: number;
  longestStreak: number;
  lastActiveDate: string | null;
  activeToday: boolean;
  dailyXp: number;
  dailyGoal: number;
  terminalRuns: number;
  quizStreak: number;
  bestQuizStreak: number;
  activeDays: string[];
  games: Record<string, GameScoreInfo>;
}

export function utcDayOffset(offsetDays = 0): string {
  const d = new Date(Date.now() + offsetDays * 86_400_000);
  return d.toISOString().slice(0, 10);
}

export const emptyProgress = (): ProgressData => ({
  completed: new Set(),
  passed: new Set(),
  xp: 0,
  streakDays: 0,
  longestStreak: 0,
  lastActiveDate: null,
  activeToday: false,
  dailyXp: 0,
  dailyGoal: 50,
  terminalRuns: 0,
  quizStreak: 0,
  bestQuizStreak: 0,
  activeDays: [],
  games: {},
});

function parseDays(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr)
      ? arr.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

/** Loads completion, quizzes, streak, XP, and game scores for a learner. */
export async function loadProgress(
  learnerId: string | null,
): Promise<ProgressData> {
  if (!learnerId) return emptyProgress();
  try {
    const [learnerRows, rows, quizzes, scores] = await Promise.all([
      db.select().from(learners).where(eq(learners.id, learnerId)).limit(1),
      db
        .select({ lessonKey: lessonProgress.lessonKey })
        .from(lessonProgress)
        .where(eq(lessonProgress.learnerId, learnerId)),
      db
        .select({ lessonKey: quizResults.lessonKey })
        .from(quizResults)
        .where(
          and(
            eq(quizResults.learnerId, learnerId),
            eq(quizResults.passed, true),
          ),
        ),
      db
        .select()
        .from(gameScores)
        .where(eq(gameScores.learnerId, learnerId)),
    ]);

    const l = learnerRows[0];
    const today = utcDayOffset(0);
    const yesterday = utcDayOffset(-1);

    let effectiveStreak = l?.streakDays ?? 0;
    const lastDate = l?.lastActiveDate ?? null;
    if (lastDate && lastDate !== today && lastDate !== yesterday) {
      effectiveStreak = 0;
    }

    const activeToday = lastDate === today;
    const dailyXp = activeToday ? (l?.dailyXp ?? 0) : 0;

    const games: Record<string, GameScoreInfo> = {};
    for (const g of scores) {
      games[g.gameId] = {
        highScore: g.highScore,
        bestCombo: g.bestCombo,
        plays: g.plays,
      };
    }

    return {
      completed: new Set(rows.map((r) => r.lessonKey)),
      passed: new Set(quizzes.map((r) => r.lessonKey)),
      xp: l?.xp ?? 0,
      streakDays: effectiveStreak,
      longestStreak: l?.longestStreak ?? 0,
      lastActiveDate: lastDate,
      activeToday,
      dailyXp,
      dailyGoal: l?.dailyGoal ?? 50,
      terminalRuns: l?.terminalRuns ?? 0,
      quizStreak: l?.quizStreak ?? 0,
      bestQuizStreak: l?.bestQuizStreak ?? 0,
      activeDays: parseDays(l?.activeDays),
      games,
    };
  } catch {
    return emptyProgress();
  }
}

export interface StreakRewardResult {
  xp: number;
  streakDays: number;
  longestStreak: number;
  dailyXp: number;
  dailyGoal: number;
  streakExtended: boolean;
}

/**
 * Awards XP and updates the daily streak + active days calendar atomically.
 */
export async function awardActivity(
  learnerId: string,
  xpGain: number,
  extra?: {
    incrementTerminalRuns?: boolean;
    quizCorrect?: boolean;
  },
): Promise<StreakRewardResult> {
  const rows = await db
    .select()
    .from(learners)
    .where(eq(learners.id, learnerId))
    .limit(1);

  const cur = rows[0];
  const today = utcDayOffset(0);
  const yesterday = utcDayOffset(-1);

  const prevLast = cur?.lastActiveDate ?? null;
  let streakDays = cur?.streakDays ?? 0;
  let dailyXp = cur?.dailyXp ?? 0;
  let streakExtended = false;

  if (prevLast === today) {
    dailyXp += xpGain;
    if (streakDays === 0) {
      streakDays = 1;
      streakExtended = true;
    }
  } else if (prevLast === yesterday) {
    streakDays = Math.max(1, streakDays + 1);
    dailyXp = xpGain;
    streakExtended = true;
  } else {
    streakDays = 1;
    dailyXp = xpGain;
    streakExtended = true;
  }

  const longestStreak = Math.max(cur?.longestStreak ?? 0, streakDays);
  const xp = Math.max(0, (cur?.xp ?? 0) + xpGain);
  const dailyGoal = cur?.dailyGoal ?? 50;

  const days = new Set(parseDays(cur?.activeDays));
  days.add(today);
  const recentDays = Array.from(days).sort().slice(-14);

  let terminalRuns = cur?.terminalRuns ?? 0;
  if (extra?.incrementTerminalRuns) {
    terminalRuns += 1;
  }

  let quizStreak = cur?.quizStreak ?? 0;
  let bestQuizStreak = cur?.bestQuizStreak ?? 0;
  if (extra?.quizCorrect === true) {
    quizStreak += 1;
    bestQuizStreak = Math.max(bestQuizStreak, quizStreak);
  } else if (extra?.quizCorrect === false) {
    quizStreak = 0;
  }

  await db
    .update(learners)
    .set({
      xp,
      streakDays,
      longestStreak,
      lastActiveDate: today,
      dailyXp,
      terminalRuns,
      quizStreak,
      bestQuizStreak,
      activeDays: JSON.stringify(recentDays),
    })
    .where(eq(learners.id, learnerId));

  return {
    xp,
    streakDays,
    longestStreak,
    dailyXp,
    dailyGoal,
    streakExtended,
  };
}

/** Toggles a lesson's completed state. Awards +25 XP on completion. */
export async function toggleLesson(
  learnerId: string,
  key: string,
): Promise<{ completed: boolean; reward?: StreakRewardResult }> {
  const existing = await db
    .select({ lessonKey: lessonProgress.lessonKey })
    .from(lessonProgress)
    .where(
      and(
        eq(lessonProgress.learnerId, learnerId),
        eq(lessonProgress.lessonKey, key),
      ),
    )
    .limit(1);

  if (existing.length > 0) {
    await db
      .delete(lessonProgress)
      .where(
        and(
          eq(lessonProgress.learnerId, learnerId),
          eq(lessonProgress.lessonKey, key),
        ),
      );
    return { completed: false };
  }

  await db
    .insert(lessonProgress)
    .values({ learnerId, lessonKey: key })
    .onConflictDoNothing();
  const reward = await awardActivity(learnerId, 25);
  return { completed: true, reward };
}

/** Records a quiz attempt. Returns passed status, quiz streak & reward. */
export async function recordQuiz(
  learnerId: string,
  key: string,
  correct: boolean,
): Promise<{
  passed: boolean;
  quizStreak: number;
  reward: StreakRewardResult;
}> {
  const rows = await db
    .select({
      attempts: quizResults.attempts,
      passed: quizResults.passed,
    })
    .from(quizResults)
    .where(
      and(eq(quizResults.learnerId, learnerId), eq(quizResults.lessonKey, key)),
    )
    .limit(1);

  const alreadyPassed = rows[0]?.passed ?? false;
  const attempts = (rows[0]?.attempts ?? 0) + 1;
  const passed = alreadyPassed || correct;

  await db
    .insert(quizResults)
    .values({
      learnerId,
      lessonKey: key,
      attempts,
      passed,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [quizResults.learnerId, quizResults.lessonKey],
      set: { attempts, passed, updatedAt: new Date() },
    });

  const xpAward = correct ? (alreadyPassed ? 5 : 15) : 0;
  const reward = await awardActivity(learnerId, xpAward, {
    quizCorrect: correct,
  });

  const learnerRow = await db
    .select({ quizStreak: learners.quizStreak })
    .from(learners)
    .where(eq(learners.id, learnerId))
    .limit(1);

  return {
    passed,
    quizStreak: learnerRow[0]?.quizStreak ?? 0,
    reward,
  };
}

/** Records an arcade game score and awards XP + streak. */
export async function recordGameScore(
  learnerId: string,
  gameId: string,
  score: number,
  combo: number,
  xpGain: number,
): Promise<{
  highScore: number;
  bestCombo: number;
  plays: number;
  isNewHigh: boolean;
  reward: StreakRewardResult;
}> {
  const existing = await db
    .select()
    .from(gameScores)
    .where(
      and(eq(gameScores.learnerId, learnerId), eq(gameScores.gameId, gameId)),
    )
    .limit(1);

  const prevHigh = existing[0]?.highScore ?? 0;
  const prevCombo = existing[0]?.bestCombo ?? 0;
  const prevPlays = existing[0]?.plays ?? 0;

  const isNewHigh = score > prevHigh;
  const highScore = Math.max(prevHigh, score);
  const bestCombo = Math.max(prevCombo, combo);
  const plays = prevPlays + 1;

  await db
    .insert(gameScores)
    .values({
      learnerId,
      gameId,
      highScore,
      bestCombo,
      plays,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [gameScores.learnerId, gameScores.gameId],
      set: { highScore, bestCombo, plays, updatedAt: new Date() },
    });

  const reward = await awardActivity(learnerId, Math.max(5, xpGain));

  return { highScore, bestCombo, plays, isNewHigh, reward };
}
