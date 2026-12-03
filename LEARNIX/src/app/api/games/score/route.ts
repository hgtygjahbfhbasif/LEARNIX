import { NextResponse } from "next/server";
import { ensureLearnerId } from "@/lib/learner";
import { recordGameScore } from "@/lib/progress";

const VALID_GAMES = new Set([
  "output-rush",
  "bug-hunter",
  "syntax-scramble",
]);

export async function POST(req: Request) {
  let body: {
    gameId?: string;
    score?: number;
    combo?: number;
    xpGain?: number;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const gameId = body.gameId ?? "";
  if (!VALID_GAMES.has(gameId)) {
    return NextResponse.json({ error: "Unknown game" }, { status: 400 });
  }

  const score = Math.max(0, Math.min(50_000, Math.round(Number(body.score) || 0)));
  const combo = Math.max(0, Math.min(500, Math.round(Number(body.combo) || 0)));
  const xpGain = Math.max(5, Math.min(200, Math.round(Number(body.xpGain) || 10)));

  const learnerId = await ensureLearnerId();
  if (!learnerId) {
    return NextResponse.json(
      { error: "Could not identify learner" },
      { status: 500 },
    );
  }

  const result = await recordGameScore(learnerId, gameId, score, combo, xpGain);
  return NextResponse.json(result);
}
