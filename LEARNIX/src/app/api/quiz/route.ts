import { NextResponse } from "next/server";
import { ensureLearnerId } from "@/lib/learner";
import { recordQuiz } from "@/lib/progress";
import { getCourse, lessonKey } from "@/data/courses";

export async function POST(req: Request) {
  let body: { course?: string; lesson?: string; correct?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const course = getCourse(body.course ?? "");
  if (!course) {
    return NextResponse.json({ error: "Unknown course" }, { status: 400 });
  }
  const lesson = course.lessons.find((l) => l.slug === body.lesson);
  if (!lesson) {
    return NextResponse.json({ error: "Unknown lesson" }, { status: 400 });
  }
  if (typeof body.correct !== "boolean") {
    return NextResponse.json(
      { error: "correct must be a boolean" },
      { status: 400 },
    );
  }

  const learnerId = await ensureLearnerId();
  if (!learnerId) {
    return NextResponse.json(
      { error: "Could not identify learner" },
      { status: 500 },
    );
  }

  const res = await recordQuiz(
    learnerId,
    lessonKey(course.slug, lesson.slug),
    body.correct,
  );
  return NextResponse.json(res);
}
