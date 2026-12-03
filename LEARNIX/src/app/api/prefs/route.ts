import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { learners } from "@/db/schema";
import { getLearnerId } from "@/lib/learner";
import { LANG_COOKIE, THEME_COOKIE, crossSiteCookie } from "@/lib/prefs";

const ONE_YEAR = 60 * 60 * 24 * 365;

/**
 * Best-effort persistence of language/theme. The UI never depends on this:
 * the language lives in the URL and both prefs are mirrored in localStorage.
 */
export async function POST(req: Request) {
  let body: { lang?: string; theme?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const store = await cookies();
  const updates: { langPref?: string; themePref?: string } = {};

  if (body.lang === "en" || body.lang === "ar") {
    store.set(LANG_COOKIE, body.lang, crossSiteCookie(ONE_YEAR));
    updates.langPref = body.lang;
  }

  if (body.theme === "dark" || body.theme === "light") {
    store.set(THEME_COOKIE, body.theme, crossSiteCookie(ONE_YEAR));
    updates.themePref = body.theme;
  }

  const learnerId = await getLearnerId();
  if (learnerId && Object.keys(updates).length > 0) {
    await db
      .update(learners)
      .set(updates)
      .where(eq(learners.id, learnerId))
      .catch(() => {});
  }

  return NextResponse.json({ ok: true, ...updates });
}
