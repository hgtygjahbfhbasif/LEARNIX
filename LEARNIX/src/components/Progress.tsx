interface BarProps {
  done: number;
  total: number;
  accent?: string;
  className?: string;
}

export function ProgressBar({
  done,
  total,
  accent = "var(--accent-text)",
  className = "",
}: BarProps) {
  const pct = total === 0 ? 0 : Math.min(100, Math.round((done / total) * 100));
  return (
    <div
      className={`h-2 w-full overflow-hidden rounded-full ${className}`}
      style={{ backgroundColor: "var(--ring-track)" }}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full transition-[width] duration-500"
        style={{
          width: `${pct}%`,
          background: accent,
        }}
      />
    </div>
  );
}

export function ProgressRing({
  done,
  total,
  accent = "var(--accent-text)",
  size = 88,
}: BarProps & { size?: number }) {
  const pct = total === 0 ? 0 : Math.min(1, done / total);
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--ring-track)"
          strokeWidth="7"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={accent}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <span className="lx-text-main text-lg font-bold">
          {Math.round(pct * 100)}
          <span className="lx-text-muted text-xs font-medium">%</span>
        </span>
      </div>
    </div>
  );
}
