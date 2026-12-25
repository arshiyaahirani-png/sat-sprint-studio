import type { SessionRecord } from './storage';

export const SKILL_ACCURACY_KEY = 'satsprint:skill-accuracy';

export interface SkillMeta {
  topic: string;
  label: string;
  subject: 'Math' | 'R&W';
}

export const TRACKED_SKILLS: SkillMeta[] = [
  { topic: 'Systems of Equations', label: 'Systems', subject: 'Math' },
  { topic: 'Quadratics & Vertex', label: 'Quadratics', subject: 'Math' },
  { topic: 'Linear Equations', label: 'Linear Equations', subject: 'Math' },
  { topic: 'Ratios & Percents', label: 'Ratios/Percents', subject: 'Math' },
  { topic: 'Circles & Geometry', label: 'Circles', subject: 'Math' },
  { topic: 'Words in Context', label: 'Words in Context', subject: 'R&W' },
  { topic: 'Transitions', label: 'Transitions', subject: 'R&W' },
  { topic: 'Rhetorical Synthesis', label: 'Rhetorical Synthesis', subject: 'R&W' },
  { topic: 'Boundaries (Grammar)', label: 'Boundaries', subject: 'R&W' },
];

const EXTRA_SKILLS: SkillMeta[] = [
  { topic: 'Central Ideas', label: 'Central Ideas', subject: 'R&W' },
];

const ALL_SKILL_META: SkillMeta[] = [...TRACKED_SKILLS, ...EXTRA_SKILLS];

export interface SkillStat {
  correct: number;
  total: number;
}

export interface SkillAccuracyStore {
  bySkill: Record<string, SkillStat>;
  recordedIds: string[];
}

export interface WeakSpot {
  topic: string;
  label: string;
  subject: 'Math' | 'R&W';
  correct: number;
  total: number;
  accuracy: number;
}

function emptyStore(): SkillAccuracyStore {
  return { bySkill: {}, recordedIds: [] };
}

export function getSkillMeta(topic: string): SkillMeta {
  const found = ALL_SKILL_META.find((s) => s.topic === topic || s.label === topic);
  if (found) return found;
  const isRW =
    topic === 'Words in Context' ||
    topic === 'Transitions' ||
    topic === 'Rhetorical Synthesis' ||
    topic === 'Boundaries (Grammar)' ||
    topic === 'Boundaries' ||
    topic === 'Central Ideas';
  return { topic, label: topic, subject: isRW ? 'R&W' : 'Math' };
}

function normalizeTopicKey(topic: string): string {
  return getSkillMeta(topic).topic;
}

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function saveSkillAccuracy(data: SkillAccuracyStore): void {
  if (!canUseStorage()) return;
  try {
    localStorage.setItem(SKILL_ACCURACY_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function hydrateFromSessions(sessions: SessionRecord[]): SkillAccuracyStore {
  const data = emptyStore();
  for (const s of sessions) {
    if (!s.topic || s.total <= 0) continue;
    const key = normalizeTopicKey(s.topic);
    if (s.questionId && data.recordedIds.includes(s.questionId)) continue;
    const prev = data.bySkill[key] ?? { correct: 0, total: 0 };
    data.bySkill[key] = {
      correct: prev.correct + s.correct,
      total: prev.total + s.total,
    };
    if (s.questionId) data.recordedIds.push(s.questionId);
  }
  return data;
}

export function loadSkillAccuracy(fallbackSessions?: SessionRecord[]): SkillAccuracyStore {
  let parsed: SkillAccuracyStore | null = null;
  if (canUseStorage()) {
    try {
      const raw = localStorage.getItem(SKILL_ACCURACY_KEY);
      if (raw) {
        const value = JSON.parse(raw) as Partial<SkillAccuracyStore>;
        if (value && typeof value === 'object' && value.bySkill && typeof value.bySkill === 'object') {
          parsed = {
            bySkill: value.bySkill,
            recordedIds: Array.isArray(value.recordedIds) ? value.recordedIds : [],
          };
        }
      }
    } catch {
      parsed = null;
    }
  }
  if (parsed && Object.keys(parsed.bySkill).length > 0) return parsed;
  if (fallbackSessions && fallbackSessions.length > 0) {
    const seeded = hydrateFromSessions(fallbackSessions);
    if (Object.keys(seeded.bySkill).length > 0) {
      saveSkillAccuracy(seeded);
      return seeded;
    }
  }
  return parsed ?? emptyStore();
}

export function recordSkillAttempt(
  topic: string,
  correct: boolean,
  questionId?: string,
  fallbackSessions?: SessionRecord[],
): SkillAccuracyStore {
  const data = loadSkillAccuracy(fallbackSessions);
  if (questionId && data.recordedIds.includes(questionId)) return data;
  const key = normalizeTopicKey(topic);
  const prev = data.bySkill[key] ?? { correct: 0, total: 0 };
  const next: SkillAccuracyStore = {
    bySkill: {
      ...data.bySkill,
      [key]: {
        correct: prev.correct + (correct ? 1 : 0),
        total: prev.total + 1,
      },
    },
    recordedIds: questionId ? [...data.recordedIds, questionId] : data.recordedIds,
  };
  saveSkillAccuracy(next);
  return next;
}

export function resetSkillAccuracy(): void {
  if (!canUseStorage()) return;
  try {
    localStorage.removeItem(SKILL_ACCURACY_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getWeakSpot(data: SkillAccuracyStore): WeakSpot | null {
  let weakest: WeakSpot | null = null;
  for (const [topic, stat] of Object.entries(data.bySkill)) {
    if (!stat || stat.total < 2) continue;
    const accuracy = Math.round((stat.correct / stat.total) * 100);
    if (accuracy >= 75) continue;
    const meta = getSkillMeta(topic);
    const candidate: WeakSpot = {
      topic: meta.topic,
      label: meta.label,
      subject: meta.subject,
      correct: stat.correct,
      total: stat.total,
      accuracy,
    };
    if (
      !weakest ||
      candidate.accuracy < weakest.accuracy ||
      (candidate.accuracy === weakest.accuracy && candidate.total > weakest.total)
    ) {
      weakest = candidate;
    }
  }
  return weakest;
}
