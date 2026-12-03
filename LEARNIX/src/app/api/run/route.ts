import { NextResponse } from "next/server";
import type { Lang } from "@/lib/highlight";
import { executeCode } from "@/lib/runner";
import { ensureLearnerId } from "@/lib/learner";
import { awardActivity } from "@/lib/progress";

const VALID_LANGS = new Set<Lang>([
  "python",
  "html",
  "javascript",
  "csharp",
  "cpp",
]);

export async function POST(req: Request) {
  let body: { lang?: string; code?: string; stdin?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const lang = body.lang as Lang;
  if (!VALID_LANGS.has(lang)) {
    return NextResponse.json({ error: "Unsupported language" }, { status: 400 });
  }

  const code = typeof body.code === "string" ? body.code : "";
  if (!code.trim()) {
    return NextResponse.json({ error: "Code is empty" }, { status: 400 });
  }
  const stdin = typeof body.stdin === "string" ? body.stdin : "";

  const result = await executeCode(lang, code, stdin);

  let reward = null;
  if (result.exitCode === 0) {
    const learnerId = await ensureLearnerId();
    if (learnerId) {
      reward = await awardActivity(learnerId, 5, {
        incrementTerminalRuns: true,
      });
    }
  }

  return NextResponse.json({ ...result, reward });
}
