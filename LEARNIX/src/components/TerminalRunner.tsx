"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import type { Lang } from "@/lib/highlight";
import { t, type Locale } from "@/lib/i18n";
import { PLAYGROUND_PRESETS } from "@/data/courses";
import { playCorrect, playWrong } from "@/lib/sound";

interface Props {
  initialLang: Lang;
  initialCode: string;
  initialStdin?: string;
  locale: Locale;
  showLangSwitcher?: boolean;
  title?: string;
}

const LANG_META: { id: Lang; label: string; ext: string; color: string }[] = [
  { id: "python", label: "Python", ext: "main.py", color: "#4B8BBE" },
  { id: "html", label: "HTML", ext: "index.html", color: "#E44D26" },
  { id: "javascript", label: "JavaScript", ext: "main.js", color: "#EAB308" },
  { id: "csharp", label: "C#", ext: "Program.cs", color: "#A855F7" },
  { id: "cpp", label: "C++", ext: "main.cpp", color: "#3B82F6" },
];

export function TerminalRunner({
  initialLang,
  initialCode,
  initialStdin = "",
  locale,
  showLangSwitcher = false,
  title,
}: Props) {
  const tr = t(locale);
  const router = useRouter();
  const [lang, setLang] = useState<Lang>(initialLang);
  const [code, setCode] = useState(initialCode);
  const [stdin, setStdin] = useState(initialStdin);
  const [showStdin, setShowStdin] = useState(Boolean(initialStdin));
  const [busy, setBusy] = useState(false);
  const [runStreak, setRunStreak] = useState(0);
  const [xpFlash, setXpFlash] = useState<string | null>(null);
  const [htmlPreview, setHtmlPreview] = useState<string | null>(
    initialLang === "html" ? initialCode : null,
  );
  const [result, setResult] = useState<{
    stdout: string;
    stderr: string;
    exitCode: number;
    timeMs: number;
    command: string;
  } | null>(null);

  const areaRef = useRef<HTMLTextAreaElement | null>(null);
  const meta = LANG_META.find((m) => m.id === lang) ?? LANG_META[0];
  const lineCount = Math.max(6, code.split("\n").length);

  function switchLanguage(next: Lang) {
    setLang(next);
    const first = PLAYGROUND_PRESETS[next][0];
    setCode(first.code);
    setStdin(first.stdin ?? "");
    setShowStdin(Boolean(first.stdin));
    setResult(null);
    setHtmlPreview(next === "html" ? first.code : null);
  }

  function loadPreset(presetIdx: number) {
    const preset = PLAYGROUND_PRESETS[lang][presetIdx];
    if (!preset) return;
    setCode(preset.code);
    setStdin(preset.stdin ?? "");
    setShowStdin(Boolean(preset.stdin));
    setResult(null);
    if (lang === "html") setHtmlPreview(preset.code);
  }

  async function run() {
    if (busy || !code.trim()) return;
    setBusy(true);
    setXpFlash(null);
    try {
      if (lang === "html") {
        setHtmlPreview(code);
      }
      const res = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang, code, stdin }),
      });
      const data = await res.json();
      setResult({
        stdout: data.stdout ?? "",
        stderr: data.stderr ?? data.error ?? "",
        exitCode: typeof data.exitCode === "number" ? data.exitCode : 1,
        timeMs: data.timeMs ?? 0,
        command: data.command ?? lang,
      });
      if (data.exitCode === 0) {
        const nextStreak = runStreak + 1;
        setRunStreak(nextStreak);
        playCorrect(nextStreak);
        setXpFlash(
          data.reward?.streakExtended
            ? `+5 XP · 🔥 ${data.reward.streakDays}d`
            : "+5 XP",
        );
        router.refresh();
      } else {
        setRunStreak(0);
        playWrong();
      }
    } catch {
      setResult({
        stdout: "",
        stderr: "Network error running code.",
        exitCode: 1,
        timeMs: 0,
        command: lang,
      });
    } finally {
      setBusy(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      run();
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const el = areaRef.current;
      if (!el) return;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const nextVal = code.slice(0, start) + "    " + code.slice(end);
      setCode(nextVal);
      requestAnimationFrame(() => {
        if (areaRef.current) {
          areaRef.current.selectionStart = start + 4;
          areaRef.current.selectionEnd = start + 4;
        }
      });
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1117] text-slate-200 shadow-[0_18px_50px_-15px_rgba(0,0,0,0.65)]">
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/[0.04] px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="flex gap-1.5" aria-hidden>
            <i className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <i className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <i className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </span>
          <span className="font-mono text-xs font-semibold text-slate-300">
            {title ?? meta.ext}
          </span>
          {runStreak > 0 && (
            <span className="rounded-full border border-amber-400/35 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
              🔥 {runStreak}
            </span>
          )}
          {xpFlash && (
            <span className="animate-bounce rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
              {xpFlash}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {showLangSwitcher && (
            <div className="flex flex-wrap gap-1">
              {LANG_META.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => switchLanguage(m.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    lang === m.id
                      ? "text-white shadow"
                      : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                  }`}
                  style={lang === m.id ? { background: m.color } : undefined}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}

          {lang !== "html" && (
            <button
              type="button"
              onClick={() => setShowStdin((v) => !v)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                showStdin
                  ? "border-indigo-400/40 bg-indigo-500/15 text-indigo-300"
                  : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
              }`}
            >
              stdin
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setCode(initialCode);
              setResult(null);
              if (lang === "html") setHtmlPreview(initialCode);
            }}
            className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            {tr.resetCode}
          </button>

          <button
            type="button"
            onClick={run}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
          >
            <span aria-hidden>▶</span>
            {busy ? tr.running : tr.runCode}
          </button>
        </div>
      </div>

      {/* Preset examples bar (in playground mode) */}
      {showLangSwitcher && (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-white/[0.06] bg-white/[0.02] px-4 py-2 text-xs">
          <span className="text-slate-500">{tr.examplesLabel}:</span>
          {PLAYGROUND_PRESETS[lang].map((p, idx) => (
            <button
              key={p.label}
              type="button"
              onClick={() => loadPreset(idx)}
              className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-slate-300 transition hover:border-indigo-400/50 hover:text-white"
            >
              {locale === "ar" ? p.labelAr : p.label}
            </button>
          ))}
        </div>
      )}

      {/* Split Editor + Terminal Output */}
      <div dir="ltr" className="grid lg:grid-cols-2">
        {/* Code Editor */}
        <div className="flex border-b border-white/10 lg:border-b-0 lg:border-r">
          <div
            aria-hidden
            className="select-none border-r border-white/[0.06] bg-white/[0.02] px-2.5 py-3 text-right font-mono text-xs leading-6 text-slate-600"
          >
            {Array.from({ length: lineCount }, (_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <textarea
            ref={areaRef}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={onKeyDown}
            spellCheck={false}
            rows={Math.max(8, Math.min(18, lineCount + 1))}
            className="w-full resize-y bg-transparent p-3 font-mono text-[13px] leading-6 text-slate-100 outline-none placeholder:text-slate-600"
            aria-label="Code editor"
          />
        </div>

        {/* Output / Preview Pane */}
        <div className="flex min-h-[220px] flex-col bg-[#080b11]">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-3.5 py-2 text-xs">
            <span className="font-mono text-slate-400">
              {lang === "html" ? tr.previewLabel : tr.outputLabel}
            </span>
            <div className="flex items-center gap-2">
              {result && (
                <>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                      result.exitCode === 0
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-rose-500/15 text-rose-300"
                    }`}
                  >
                    {tr.exitCode} {result.exitCode}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">
                    {result.timeMs}ms
                  </span>
                </>
              )}
              {result && (
                <button
                  type="button"
                  onClick={() => setResult(null)}
                  className="text-[11px] text-slate-500 hover:text-slate-300"
                >
                  {tr.clearOutput}
                </button>
              )}
            </div>
          </div>

          {lang === "html" && htmlPreview !== null ? (
            <div className="flex flex-1 flex-col">
              <iframe
                title="HTML Live Preview"
                sandbox="allow-scripts"
                srcDoc={htmlPreview}
                className="min-h-[200px] w-full flex-1 bg-white"
              />
              {result?.stdout && (
                <div className="border-t border-white/10 px-3.5 py-1.5 font-mono text-[11px] text-emerald-300">
                  $ {result.command} — {result.stdout}
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 overflow-auto p-3.5 font-mono text-[13px] leading-relaxed">
              {!result ? (
                <p className="text-slate-500">{tr.readyPrompt}</p>
              ) : (
                <>
                  <p className="mb-2 text-xs text-slate-500">
                    $ {result.command}
                  </p>
                  {result.stdout && (
                    <pre className="whitespace-pre-wrap text-emerald-200">
                      {result.stdout}
                    </pre>
                  )}
                  {result.stderr && (
                    <pre className="mt-2 whitespace-pre-wrap text-rose-300">
                      {result.stderr}
                    </pre>
                  )}
                  {!result.stdout && !result.stderr && (
                    <p className="text-slate-500 italic">
                      {tr.noOutput}
                    </p>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Collapsible stdin input drawer */}
      {showStdin && lang !== "html" && (
        <div
          dir="ltr"
          className="border-t border-white/10 bg-white/[0.02] px-4 py-2.5"
        >
          <label className="mb-1 block text-xs font-medium text-slate-400">
            {tr.stdinLabel}
          </label>
          <textarea
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            rows={2}
            placeholder={tr.stdinPlaceholder}
            className="w-full rounded-lg border border-white/10 bg-[#080b11] px-3 py-1.5 font-mono text-xs text-slate-200 outline-none focus:border-indigo-400"
          />
        </div>
      )}
    </div>
  );
}
