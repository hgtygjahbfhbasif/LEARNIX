"use client";

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtor) return null;
  if (!ctx) ctx = new AudioCtor();
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function playTone(
  freq: number,
  duration = 0.09,
  type: OscillatorType = "triangle",
  gainPeak = 0.08,
  delay = 0,
) {
  const audio = getCtx();
  if (!audio) return;
  try {
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio context blocks
  }
}

export function playCorrect(combo = 1) {
  const base = 520 + Math.min(combo, 8) * 55;
  playTone(base, 0.08, "triangle", 0.09, 0);
  playTone(base * 1.25, 0.11, "triangle", 0.09, 0.06);
}

export function playWrong() {
  playTone(210, 0.12, "sawtooth", 0.06, 0);
  playTone(165, 0.15, "sawtooth", 0.06, 0.09);
}

export function playStreakUp() {
  playTone(587.33, 0.09, "sine", 0.09, 0);
  playTone(783.99, 0.09, "sine", 0.09, 0.07);
  playTone(1046.5, 0.18, "sine", 0.1, 0.14);
}
