export type WeakestSection = 'Math' | 'Reading & Writing' | 'Both Equally';

export interface Profile {
  name: string;
  weakestSection: WeakestSection;
  dailyMinutes: number;
  tutorEndpoint: string;
  examDate: string; // YYYY-MM-DD
  currentScore: number;
  targetScore: number;
  reminderTime: string; // HH:MM
  friendName: string;
  persona: PersonaId;
  onboarded: boolean;
}
export type PersonaId = 'sprinty' | 'coach-dry' | 'hype' | 'grinder' | 'desmos-nerd';

export interface Personas {
  id: PersonaId;
  name: string;
  blurb: string;
  emoji: string;
}

export const PERSONAS: Personas[] = [
  { id: 'sprinty', name: 'Sprinty', blurb: 'Sweet, gentle nudges', emoji: '🌱' },
  { id: 'coach-dry', name: 'Coach Dry', blurb: 'Deadpan, zero mercy', emoji: '😐' },
  { id: 'hype', name: 'Hype', blurb: 'ALL CAPS ENERGY', emoji: '🎉' },
  { id: 'grinder', name: 'Grinder', blurb: 'Rep after rep', emoji: '💪' },
  { id: 'desmos-nerd', name: 'Desmos Nerd', blurb: 'Sliders > feelings', emoji: '🤓' },
];

export interface DayGoal {
  date: string;
  topics: string[];
  minutes: number;
  completed: boolean;
}

export interface Mistake {
  id: string;
  date: string;
  subject: 'Math' | 'R&W';
  topic: string;
  question: string;
  choices: string[];
  answerIndex: number;
  explanation: string;
  desmosFix: boolean;
  resolved: boolean;
}

export interface SessionRecord {
  date: string; // YYYY-MM-DD
  minutes: number;
  correct: number;
  total: number;
  questionId?: string;
  subject?: 'Math' | 'R&W';
  topic?: string;
  desmosFaster?: boolean;
}

export interface TaggedMistake {
  id: string; date: string; question: string; notes: string; domain: string; strategy: string; resolved: boolean;
}

export interface PracticeExamRecord {
  id: string;
  label: string;
  date: string;
  rwScore: number;
  mathScore: number;
  notes?: string;
}

export interface ProgressState {
  sprintChecks: Record<string, string[]>;
  shortcutChecks: string[];
  taggedMistakes: TaggedMistake[];
  goals: DayGoal[];
  mistakes: Mistake[];
  practiceExams: PracticeExamRecord[];
  sessions: SessionRecord[];
  streak: number;
  lastPracticeDate: string | null;
  freezeAvailable: boolean;
  xp: number;
  remindersEnabled: boolean;
  moodByDay: Record<string, number>; // 1-4
  desmosRewarded?: string[];
  desmosChecks: string[]; // ids of "Try It" completed
}

export const DEFAULT_PROFILE: Profile = {
  name: '',
  weakestSection: 'Both Equally',
  dailyMinutes: 30,
  tutorEndpoint: '/api/sat-tutor',
  examDate: '2027-03-13',
  currentScore: 900,
  targetScore: 1400,
  reminderTime: '18:00',
  friendName: 'Alex',
  persona: 'sprinty',
  onboarded: false,
};

export const DEFAULT_PROGRESS: ProgressState = {
  sprintChecks: {},
  shortcutChecks: [],
  taggedMistakes: [],
  goals: [],
  mistakes: [],
  practiceExams: [],
  sessions: [],
  streak: 0,
  lastPracticeDate: null,
  freezeAvailable: true,
  xp: 0,
  remindersEnabled: true,
  moodByDay: {},
  desmosChecks: [],
};

const PROFILE_KEY = 'satsprint:profile';
const PROGRESS_KEY = 'satsprint:progress';
export const NOTIF_KEY = 'satsprint:notifications';

// Cloud-backed state is hydrated by StudyProvider. No study data is written to browser storage.
let profileCache: Profile = { ...DEFAULT_PROFILE };
let progressCache: ProgressState = structuredClone(DEFAULT_PROGRESS);
export const store = {
  getProfile: () => profileCache,
  setProfile: (p: Profile) => { profileCache = p; },
  getProgress: () => progressCache,
  setProgress: (p: ProgressState) => { progressCache = p; },
};

export function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function addDays(dateStr: string, delta: number): string {
  const d = new Date(dateStr + 'T12:00:00');
  d.setDate(d.getDate() + delta);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function daysUntil(dateStr: string): number {
  if (!dateStr) return 0;
  const target = new Date(dateStr + 'T12:00:00');
  const now = new Date(todayStr() + 'T12:00:00');
  return Math.round((target.getTime() - now.getTime()) / 86400000);
}
