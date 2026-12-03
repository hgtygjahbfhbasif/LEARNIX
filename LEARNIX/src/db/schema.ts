import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  boolean,
  primaryKey,
} from "drizzle-orm/pg-core";

/** An anonymous learner, identified by an httpOnly cookie. */
export const learners = pgTable("learners", {
  id: uuid("id").primaryKey(),
  xp: integer("xp").notNull().default(0),
  streakDays: integer("streak_days").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastActiveDate: text("last_active_date"),
  dailyXp: integer("daily_xp").notNull().default(0),
  dailyGoal: integer("daily_goal").notNull().default(50),
  terminalRuns: integer("terminal_runs").notNull().default(0),
  quizStreak: integer("quiz_streak").notNull().default(0),
  bestQuizStreak: integer("best_quiz_streak").notNull().default(0),
  activeDays: text("active_days").notNull().default("[]"),
  langPref: text("lang_pref").notNull().default("en"),
  themePref: text("theme_pref").notNull().default("dark"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/** One row per (learner, completed lesson). lessonKey = "<course>/<lesson>". */
export const lessonProgress = pgTable(
  "lesson_progress",
  {
    learnerId: uuid("learner_id")
      .notNull()
      .references(() => learners.id, { onDelete: "cascade" }),
    lessonKey: text("lesson_key").notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.learnerId, t.lessonKey] })],
);

/** Quiz tracking per (learner, lesson). */
export const quizResults = pgTable(
  "quiz_results",
  {
    learnerId: uuid("learner_id")
      .notNull()
      .references(() => learners.id, { onDelete: "cascade" }),
    lessonKey: text("lesson_key").notNull(),
    attempts: integer("attempts").notNull().default(0),
    passed: boolean("passed").notNull().default(false),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.learnerId, t.lessonKey] })],
);

/** Personal bests & combo streaks per mini-game. */
export const gameScores = pgTable(
  "game_scores",
  {
    learnerId: uuid("learner_id")
      .notNull()
      .references(() => learners.id, { onDelete: "cascade" }),
    gameId: text("game_id").notNull(),
    highScore: integer("high_score").notNull().default(0),
    bestCombo: integer("best_combo").notNull().default(0),
    plays: integer("plays").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.learnerId, t.gameId] })],
);
