import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import { db } from "@/db";
import { learners } from "@/db/schema";
import { crossSiteCookie } from "@/lib/prefs";

export const LEARNER_COOKIE = "learnix_learner";

/** Returns the current learner id if a cookie exists, else null. */
export async function getLearnerId(): Promise<string | null> {
  const store = await cookies();
  const value = store.get(LEARNER_COOKIE)?.value;
  return value && /^[0-9a-f-]{36}$/i.test(value) ? value : null;
}

/**
 * Gets the current learner id, creating the learner row and setting the
 * httpOnly cookie on first contact. Returns null only if something fails.
 */
export async function ensureLearnerId(): Promise<string | null> {
  const existing = await getLearnerId();
  if (existing) return existing;

  const id = randomUUID();
  try {
    await db.insert(learners).values({ id }).onConflictDoNothing();
    const store = await cookies();
    store.set(LEARNER_COOKIE, id, {
      httpOnly: true,
      // Works inside cross-site iframes too, so XP/streaks persist in previews.
      ...crossSiteCookie(60 * 60 * 24 * 365), // 1 year
    });
    return id;
  } catch {
    return null;
  }
}