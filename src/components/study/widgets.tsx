import { useMemo, useState } from 'react';

export function ProgressRing({ percent, label, sub, color = '#8B6E8C', size = 108 }: {
  percent: number; label: string; sub?: string; color?: string; size?: number;
}) {
  const radius = (size - 14) / 2;
  const circ = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#E9E4F5" strokeWidth="10" />
          <circle
            cx={size / 2} cy={size / 2} r={radius} fill="none"
            stroke={color} strokeWidth="10" strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ - (clamped / 100) * circ}
            style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(.4,0,.2,1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-display font-bold text-lg" style={{ color: '#5C4E6E' }}>{Math.round(clamped)}%</span>
        </div>
      </div>
      <div className="text-center">
        <p className="font-display font-bold text-sm text-foreground">{label}</p>
        {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      </div>
    </div>
  );
}

const LEVELS = ['bg-card/40', 'bg-secondary', 'bg-accent', 'bg-primary', 'bg-primary'];

export function Heatmap({ counts, months = 1 }: { counts: Record<string, number>; months?: number }) {
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);
  const weeks = useMemo(() => {
    const cols: { date: string; level: number }[][] = [];
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1);
    // start on Sunday
    start.setDate(start.getDate() - start.getDay());
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    let cur = new Date(start);
    let col: { date: string; level: number }[] = [];
    while (cur <= end || col.length > 0) {
      const key = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(cur.getDate()).padStart(2, '0')}`;
      const c = counts[key] ?? 0;
      const level = c === 0 ? 0 : c < 15 ? 1 : c < 30 ? 2 : c < 45 ? 3 : 4;
      col.push({ date: key, level });
      if (col.length === 7) {
        cols.push(col);
        col = [];
      }
      cur.setDate(cur.getDate() + 1);
      if (cur > end && col.length === 0) break;
      if (cur > end && col.length > 0) { cols.push(col); col = []; break; }
    }
    return cols;
  }, [counts, months]);

  return (
    <div className="relative overflow-x-auto">
      <div className="flex gap-1.5 min-w-max">
        {weeks.map((col, i) => (
          <div key={i} className="flex flex-col gap-1.5">
            {col.map((d) => (
              <div
                key={d.date}
                className={`w-3.5 h-3.5 rounded-[4px] ${LEVELS[d.level]} border border-border/40 cursor-pointer hover:ring-2 hover:ring-primary/40 transition-all`}
                onMouseEnter={(e) => setTip({ x: e.nativeEvent.offsetX, y: 0, text: `${d.date}: ${counts[d.date] ?? 0} min` })}
                onMouseLeave={() => setTip(null)}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-end gap-1 mt-2 text-xs text-muted-foreground">
        Less
        {LEVELS.map((l, i) => <div key={i} className={`w-3 h-3 rounded-[3px] ${l} border border-border/40`} />)}
        More
      </div>
      {tip && (
        <div className="absolute -top-1 left-0 bg-foreground text-primary-foreground text-xs rounded-full px-3 py-1 pointer-events-none">
          {tip.text}
        </div>
      )}
    </div>
  );
}

export const MOODS = [
  { icon: '😊', label: 'Great' },
  { icon: '🙂', label: 'Okay' },
  { icon: '😔', label: 'Low' },
  { icon: '😴', label: 'Drained' },
];

export function MoodPicker({ value, onChange }: { value?: number | undefined; onChange: (m: number) => void }) {
  return (
    <div className="flex gap-3 justify-center">
      {MOODS.map((m, i) => (
        <button
          key={m.label}
          onClick={() => onChange(i + 1)}
          className={`flex flex-col items-center gap-1 rounded-2xl px-4 py-3 transition-all duration-200 active:scale-90 ${
            value === i + 1
              ? 'bg-card shadow-bento scale-105 ring-2 ring-sky'
              : 'bg-card/50 hover:bg-card/80'
          }`}
        >
          <span className="text-2xl">{m.icon}</span>
          <span className="text-xs font-bold text-muted-foreground">{m.label}</span>
        </button>
      ))}
    </div>
  );
}
