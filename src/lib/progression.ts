import { addDays, todayStr, type ProgressState } from './storage';
import type { Question } from './mathgen';

export const LEVELS = [
  { name: 'Warmup', threshold: 0 },
  { name: 'Graph Scout', threshold: 100 },
  { name: 'Slider Smith', threshold: 300 },
  { name: 'Regression Pro', threshold: 600 },
  { name: 'SAT Boss', threshold: 1000 },
] as const;
export function getLevel(xp: number) {
  const safe = Math.max(0, xp);
  const index = LEVELS.reduce((best, level, i) => safe >= level.threshold ? i : best, 0);
  const current = LEVELS[index] ?? LEVELS[0];
  const next = LEVELS[index + 1];
  return { number: index + 1, name: current.name, next: next?.name, xp: safe,
    earned: safe - current.threshold, needed: next ? next.threshold - current.threshold : 0,
    remaining: next ? Math.max(0, next.threshold - safe) : 0,
    percent: next ? Math.min(100, (safe - current.threshold) / (next.threshold - current.threshold) * 100) : 100 };
}
export function recordAnswer(progress: ProgressState, q: Question, selected: number, minutes = 1): ProgressState {
  if (progress.sessions.some(s => s.questionId === q.id)) return progress;
  const correct = selected === q.answerIndex;
  const today = todayStr();
  const streak = progress.lastPracticeDate === today ? progress.streak : progress.lastPracticeDate === addDays(today, -1) ? progress.streak + 1 : 1;
  return { ...progress, xp: progress.xp + 10, streak, lastPracticeDate: today,
    sessions: [...progress.sessions, { date: today, minutes: Math.max(1, minutes), correct: correct ? 1 : 0, total: 1, questionId: q.id, subject: q.subject, topic: q.topic }],
    mistakes: correct ? progress.mistakes : [{ id: `mistake-${q.id}`, date: today, subject: q.subject, topic: q.topic, question: q.prompt, choices: q.choices, answerIndex: q.answerIndex, explanation: q.explanation, desmosFix: false, resolved: false }, ...progress.mistakes] };
}
export function markTrick(progress: ProgressState, id: string): ProgressState {
  const done = progress.desmosChecks.includes(id);
  const rewarded = progress.desmosRewarded ?? progress.desmosChecks;
  return { ...progress, desmosChecks: done ? progress.desmosChecks.filter(c => c !== id) : [...progress.desmosChecks, id],
    desmosRewarded: !done && !rewarded.includes(id) ? [...rewarded, id] : rewarded,
    xp: progress.xp + (!done && !rewarded.includes(id) ? 20 : 0) };
}
export function clearMistake(progress: ProgressState, id: string): ProgressState {
  const item = progress.mistakes.find(m => m.id === id);
  if (!item || item.resolved) return progress;
  return { ...progress, xp: progress.xp + 15, mistakes: progress.mistakes.map(m => m.id === id ? { ...m, resolved: true } : m) };
}
