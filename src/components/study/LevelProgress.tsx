import { Sparkles, Trophy } from 'lucide-react';
import { getLevel } from '@/lib/progression';
export function LevelProgress({ xp, compact = false }: { xp: number; compact?: boolean }) {
  const level = getLevel(xp);
  return <section className={`level-card ${compact ? 'compact' : ''}`} aria-label="Level progression">
    <div className="level-heading"><div className="level-icon"><Trophy size={compact ? 17 : 22} /></div><div><span className="eyebrow">YOUR NEXT CHAPTER</span><h3>Level {level.number} · {level.name}</h3></div><Sparkles className="level-sparkle" size={20} /></div>
    <div className="xp-label"><span>{level.xp} XP earned</span><span>{level.needed ? `${level.earned} / ${level.needed} XP` : 'Top level unlocked!'}</span></div>
    <div role="progressbar" aria-label="Level XP" aria-valuenow={Math.round(level.percent)} aria-valuemin={0} aria-valuemax={100} className="xp-track"><div style={{ width: `${level.percent}%` }} /></div>
    {!compact && <p className="level-next">{level.next ? <><strong>{level.remaining} XP</strong> to Level {level.number + 1}: {level.next}</> : 'You’re an SAT Boss. Every question still counts.'}</p>}
  </section>;
}
