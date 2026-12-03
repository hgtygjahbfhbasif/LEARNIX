"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { t, type Locale } from "@/lib/i18n";
import { playStreakUp } from "@/lib/sound";

interface Props {
  course: string;
  lesson: string;
  completed: boolean;
  accent?: string;
  locale: Locale;
}

export function MarkCompleteButton({
  course,
  lesson,
  completed,
  accent,
  locale,
}: Props) {
  const tr = t(locale);
  const [done, setDone] = useState(completed);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const router = useRouter();

  async function toggle() {
    setBusy(true);
    setToast(null);
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ course, lesson }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          completed: boolean;
          reward?: { streakDays: number; streakExtended: boolean };
        };
        setDone(data.completed);
        if (data.completed) {
          playStreakUp();
          setToast(
            data.reward?.streakExtended
              ? `+25 XP · 🔥 ${data.reward.streakDays}d`
              : "+25 XP",
          );
        }
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="inline-flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all disabled:opacity-60 ${
          done
            ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500/25"
            : "text-white hover:brightness-110 shadow-lg"
        }`}
        style={
          done
            ? undefined
            : { background: accent ?? "linear-gradient(135deg,#818cf8,#6366f1)" }
        }
      >
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden>
          {done ? (
            <path
              d="M4 10.5l4 4 8-9"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <circle
              cx="10"
              cy="10"
              r="7.2"
              stroke="currentColor"
              strokeWidth="2"
            />
          )}
        </svg>
        {done ? tr.completedUndo : tr.markComplete}
      </button>
      {toast && (
        <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-500">
          {toast}
        </span>
      )}
    </div>
  );
}
