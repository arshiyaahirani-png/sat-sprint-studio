import { addDays, daysUntil, todayStr, type Profile, type DayGoal } from './storage';

export interface SatTopic {
  id: string;
  subject: 'Math' | 'R&W';
  name: string;
  khanUrl: string;
}

export const MATH_TOPICS: SatTopic[] = [
  { id: 'm-linear', subject: 'Math', name: 'Linear Equations', khanUrl: 'https://www.khanacademy.org/sat/sat-math/x06169db1:linear-equations-and-inequalities' },
  { id: 'm-systems', subject: 'Math', name: 'Systems of Equations', khanUrl: 'https://www.khanacademy.org/sat/sat-math/x06169db1:linear-equations-and-graphs' },
  { id: 'm-quadratic', subject: 'Math', name: 'Quadratics & Vertex', khanUrl: 'https://www.khanacademy.org/sat/sat-math/x06169db1:quadratic-and-exponential' },
  { id: 'm-ratio', subject: 'Math', name: 'Ratios & Percents', khanUrl: 'https://www.khanacademy.org/sat/sat-math/x06169db1:ratios-rates-proportions' },
  { id: 'm-circle', subject: 'Math', name: 'Circles & Geometry', khanUrl: 'https://www.khanacademy.org/sat/sat-math/x06169db1:geometry-and-trigonometry' },
];

export const RW_TOPICS: SatTopic[] = [
  { id: 'rw-words', subject: 'R&W', name: 'Words in Context', khanUrl: 'https://www.khanacademy.org/sat/sat-reading-writing/x06169db1:standard-english-conventions' },
  { id: 'rw-transitions', subject: 'R&W', name: 'Transitions', khanUrl: 'https://www.khanacademy.org/sat/sat-reading-writing/x06169db1:expression-of-ideas' },
  { id: 'rw-synthesis', subject: 'R&W', name: 'Rhetorical Synthesis', khanUrl: 'https://www.khanacademy.org/sat/sat-reading-writing/x06169db1:expression-of-ideas' },
  { id: 'rw-central', subject: 'R&W', name: 'Central Ideas', khanUrl: 'https://www.khanacademy.org/sat/sat-reading-writing/x06169db1:information-and-ideas' },
  { id: 'rw-boundaries', subject: 'R&W', name: 'Boundaries (Grammar)', khanUrl: 'https://www.khanacademy.org/sat/sat-reading-writing/x06169db1:standard-english-conventions' },
];

export const ALL_TOPICS: SatTopic[] = [...MATH_TOPICS, ...RW_TOPICS];

// High-yield rotation: math-heavy front-loaded, R&W interleaved.
const PLAN_ROTATION: string[] = [
  'm-linear', 'm-linear', 'rw-boundaries', 'm-systems',
  'rw-words', 'm-quadratic', 'rw-transitions', 'm-ratio',
  'm-quadratic', 'rw-central', 'm-circle', 'rw-synthesis',
  'm-systems', 'rw-words', 'm-linear', 'rw-boundaries',
  'm-ratio', 'rw-transitions', 'm-circle', 'rw-central',
];

export function buildPlan(profile: Profile): DayGoal[] {
  const daysLeft = Math.max(daysUntil(profile.examDate), 7);
  const goals: DayGoal[] = [];
  // Start from today, work forward; daily minutes adapt to how far out the exam is.
  const dailyMinutes = daysLeft > 120 ? 30 : daysLeft > 45 ? 45 : 60;
  for (let i = 0; i < daysLeft; i++) {
    const date = addDays(todayStr(), i);
    const t1 = ALL_TOPICS.find((t) => t.id === PLAN_ROTATION[i % PLAN_ROTATION.length]);
    const t2 = ALL_TOPICS.find((t) => t.id === PLAN_ROTATION[(i * 7 + 5) % PLAN_ROTATION.length]);
    const topics = Array.from(new Set([t1!.name, t2!.name]));
    goals.push({ date, topics, minutes: dailyMinutes, completed: false });
  }
  return goals;
}
