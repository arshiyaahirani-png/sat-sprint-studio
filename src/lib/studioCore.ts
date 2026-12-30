// Part 1: Real SAT Dates and Studio Types

export type ScoreMode = 'scored' | 'no_test_yet';

export interface SatExamDateOption {
  id: string;
  date: string; // ISO YYYY-MM-DD
  label: string;
  status: 'confirmed' | 'anticipated' | 'past';
  registrationDeadline?: string;
  lateDeadline?: string;
}

export const SAT_EXAM_DATES: SatExamDateOption[] = [
  // Confirmed 2027 Weekend Dates (U.S. & International)
  {
    id: 'sat-2027-03-06',
    date: '2027-03-06',
    label: 'March 6, 2027 (Confirmed)',
    status: 'confirmed',
    registrationDeadline: '2027-02-19',
    lateDeadline: '2027-02-23',
  },
  {
    id: 'sat-2027-05-01',
    date: '2027-05-01',
    label: 'May 1, 2027 (Confirmed)',
    status: 'confirmed',
    registrationDeadline: '2027-04-16',
    lateDeadline: '2027-04-20',
  },
  {
    id: 'sat-2027-06-05',
    date: '2027-06-05',
    label: 'June 5, 2027 (Confirmed)',
    status: 'confirmed',
    registrationDeadline: '2027-05-21',
    lateDeadline: '2027-05-25',
  },
  // Anticipated 2027-28 Dates
  { id: 'sat-2027-08-28', date: '2027-08-28', label: 'August 28, 2027 (Anticipated)', status: 'anticipated' },
  { id: 'sat-2027-09-18', date: '2027-09-18', label: 'September 18, 2027 (Anticipated)', status: 'anticipated' },
  { id: 'sat-2027-10-09', date: '2027-10-09', label: 'October 9, 2027 (Anticipated)', status: 'anticipated' },
  { id: 'sat-2027-11-06', date: '2027-11-06', label: 'November 6, 2027 (Anticipated)', status: 'anticipated' },
  { id: 'sat-2027-12-04', date: '2027-12-04', label: 'December 4, 2027 (Anticipated)', status: 'anticipated' },
  { id: 'sat-2028-03-04', date: '2028-03-04', label: 'March 4, 2028 (Anticipated)', status: 'anticipated' },
  { id: 'sat-2028-05-06', date: '2028-05-06', label: 'May 6, 2028 (Anticipated)', status: 'anticipated' },
  { id: 'sat-2028-06-03', date: '2028-06-03', label: 'June 3, 2028 (Anticipated)', status: 'anticipated' },
  // Recent 2026 Dates
  { id: 'sat-2026-10-03', date: '2026-10-03', label: 'October 3, 2026 (Past)', status: 'past' },
  { id: 'sat-2026-11-07', date: '2026-11-07', label: 'November 7, 2026 (Past)', status: 'past' },
  { id: 'sat-2026-12-05', date: '2026-12-05', label: 'December 5, 2026 (Past)', status: 'past' },
];

export interface StudentProfile {
  version: 1;
  onboardingCompleted: boolean;
  displayName: string;
  countryOrRegion: string;
  timezone: string;
  scoreMode: ScoreMode;
  priorScore?: { total: number; rw?: number; math?: number };
  examDateId?: string;
  customExamDate?: string;
  nextRepCommitment?: string;
  comebackStreak: number;
  lastActiveDate?: string;
}

export function createDefaultProfile(overrides: Partial<StudentProfile> = {}): StudentProfile {
  return {
    version: 1,
    onboardingCompleted: false,
    displayName: '',
    countryOrRegion: '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    scoreMode: 'no_test_yet',
    comebackStreak: 0,
    ...overrides,
  };
}
