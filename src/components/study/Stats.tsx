import { useState } from 'react';
import { Flame, Timer } from 'lucide-react';
import { Heatmap } from '@/components/study/widgets';
import { todayStr, addDays, type ProgressState } from '@/lib/storage';

type Range = 'Total' | 'Week' | 'Month' | 'Year';
const RANGES: Range[] = ['Total', 'Week', 'Month', 'Year'];

export function Stats({ progress }: { progress: ProgressState }) {
  const [range, setRange] = useState<Range>('Total');

  const inRange = (date: string) => {
    if (range === 'Total') return true;
    const days = range === 'Week' ? 7 : range === 'Month' ? 30 : 365;
    const from = addDays(todayStr(), -(days - 1));
    return date >= from && date <= todayStr();
  };

  const sessions = progress.sessions.filter((s) => inRange(s.date));
  const minutes = sessions.reduce((a, s) => a + s.minutes, 0);
  const total = sessions.length;
  const correct = sessions.reduce((a, s) => a + s.correct, 0);
  const answered = sessions.reduce((a, s) => a + s.total, 0);
  const completion = total > 0 ? Math.round((progress.goals.filter((g) => g.completed && inRange(g.date)).length / Math.max(progress.goals.filter((g) => inRange(g.date)).length, 1)) * 100) : 0;

  const counts: Record<string, number> = {};
  for (const s of progress.sessions) counts[s.date] = (counts[s.date] ?? 0) + s.minutes;

  const todaySessions = progress.sessions.filter((s) => s.date === todayStr());
  const todayMinutes = todaySessions.reduce((a, s) => a + s.minutes, 0);
  const todayCorrect = todaySessions.reduce((a, s) => a + s.correct, 0);
  const todayTotal = todaySessions.reduce((a, s) => a + s.total, 0);

  const kpis = [
    { icon: <Timer size={18} />, label: 'Focus Time', value: `${minutes} min` },
    { icon: <Flame size={18} />, label: 'Sessions', value: String(total) },
    { icon: <span className="text-sm font-bold">%</span>, label: 'Completion', value: `${completion}%` },
  ];

  return (
    <div className="space-y-5">
      <div className="bento flex flex-wrap items-center gap-2">
        {RANGES.map((r) => (
          <button key={r} onClick={() => setRange(r)}
            className={`pill ${range === r ? 'bg-primary text-primary-foreground' : 'bg-card/60 text-muted-foreground hover:bg-card/90'}`}>{r}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {kpis.map((k) => (
          <div key={k.label} className="bento bento-hover flex items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-secondary/70 flex items-center justify-center text-muted-foreground">{k.icon}</div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">{k.label}</p>
              <p className="font-display text-2xl font-bold">{k.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bento">
        <h2 className="font-display text-lg font-bold mb-4">Focus Calendar</h2>
        <Heatmap counts={counts} months={range === 'Year' ? 12 : range === 'Total' ? 6 : 2} />
      </div>

      <div className="bento bg-linear-to-br from-white/60 to-secondary/50">
        <h2 className="font-display text-lg font-bold mb-3">TODAY</h2>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="font-display text-3xl font-bold text-primary">{todayMinutes}</p>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">minutes focused</p>
          </div>
          <div>
            <p className="font-display text-3xl font-bold text-primary">{todayCorrect}/{todayTotal}</p>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">questions right</p>
          </div>
          <div>
            <p className="font-display text-3xl font-bold text-primary">{progress.xp}</p>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">total XP</p>
          </div>
        </div>
        {answered > 0 && (
          <p className="text-sm text-muted-foreground mt-4 text-center font-semibold">
            Accuracy this {range.toLowerCase()}: {Math.round((correct / Math.max(answered, 1)) * 100)}%
          </p>
        )}
      </div>
    </div>
  );
}
