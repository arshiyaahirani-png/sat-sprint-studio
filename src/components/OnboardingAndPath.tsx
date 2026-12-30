// src/components/OnboardingAndPath.tsx
// One-time onboarding, duck-mascot algebra path, and micro-sprint hub.

import React, { useState } from 'react';
import {
  SAT_EXAM_DATES,
  type StudentProfile,
  type ScoreMode,
  createDefaultProfile,
} from '../lib/studioCore';

export interface SkillNode {
  id: string;
  title: string;
  subtitle: string;
  x: number;
  y: number;
  questionsCount: number;
  status: 'locked' | 'current' | 'done';
}

export const ALGEBRA_PATH_NODES: SkillNode[] = [
  { id: 'alg-1', title: 'Linear Equations', subtitle: '1-variable & word setups', x: 50, y: 50, questionsCount: 4, status: 'current' },
  { id: 'alg-2', title: 'Slope & Intercepts', subtitle: 'Lines & graphs fast', x: 24, y: 155, questionsCount: 5, status: 'locked' },
  { id: 'alg-3', title: 'Systems of Equations', subtitle: 'Elimination vs. Desmos', x: 76, y: 260, questionsCount: 4, status: 'locked' },
  { id: 'alg-4', title: 'Inequalities', subtitle: 'Shading & boundary traps', x: 30, y: 365, questionsCount: 3, status: 'locked' },
  { id: 'alg-5', title: 'Boss: Mixed Sprint', subtitle: '5-question timed check', x: 50, y: 470, questionsCount: 5, status: 'locked' },
];

function DuckMascot({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-label="Duck mascot">
      <ellipse cx="60" cy="40" rx="44" ry="12" fill="#8D5A3B" />
      <path d="M26 40 C26 16, 94 16, 94 40 Z" fill="#A06A47" />
      <ellipse cx="60" cy="70" rx="36" ry="34" fill="#FFF9E6" stroke="#5C4033" strokeWidth="3" />
      <ellipse cx="38" cy="70" rx="7" ry="4.5" fill="#F8A5A5" opacity="0.7" />
      <ellipse cx="82" cy="70" rx="7" ry="4.5" fill="#F8A5A5" opacity="0.7" />
      <circle cx="46" cy="60" r="4.5" fill="#4A3228" />
      <circle cx="74" cy="60" r="4.5" fill="#4A3228" />
      <path d="M51 67 Q60 60 69 67 Q60 76 51 67 Z" fill="#F7C948" stroke="#D97706" strokeWidth="2" />
      <path d="M31 85 Q60 98 86 78" fill="none" stroke="#8AB060" strokeWidth="7" strokeLinecap="round" />
      <circle cx="42" cy="92" r="9" fill="#8AB060" stroke="#5C4033" strokeWidth="2.5" />
    </svg>
  );
}

interface OnboardingGateProps {
  initialProfile?: StudentProfile | null;
  onComplete: (profile: StudentProfile) => void;
}

export function OnboardingGate({ initialProfile, onComplete }: OnboardingGateProps) {
  const [displayName, setDisplayName] = useState(initialProfile?.displayName ?? '');
  const [countryOrRegion, setCountryOrRegion] = useState(initialProfile?.countryOrRegion ?? '');
  const [scoreMode, setScoreMode] = useState<ScoreMode>(initialProfile?.scoreMode ?? 'no_test_yet');
  const [priorTotal, setPriorTotal] = useState<string>(
    initialProfile?.priorScore?.total ? String(initialProfile.priorScore.total) : '',
  );
  const [examDateId, setExamDateId] = useState(
    initialProfile?.examDateId ?? SAT_EXAM_DATES[0].id,
  );
  const [error, setError] = useState('');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!displayName.trim()) {
      setError('Add a short name or nickname first.');
      return;
    }

    const parsedTotal = Number(priorTotal);
    const profile = createDefaultProfile({
      ...initialProfile,
      onboardingCompleted: true,
      displayName: displayName.trim(),
      countryOrRegion: countryOrRegion.trim() || 'Global',
      scoreMode,
      priorScore:
        scoreMode === 'scored' && !Number.isNaN(parsedTotal) && parsedTotal >= 400 && parsedTotal <= 1600
          ? { total: parsedTotal }
          : undefined,
      examDateId,
      lastActiveDate: new Date().toISOString().slice(0, 10),
    });
    onComplete(profile);
  };

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-amber-200 bg-amber-50/70 p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <DuckMascot className="h-14 w-14 shrink-0" />
        <div>
          <h1 className="text-xl font-bold text-stone-900">SAT Sprint Studio</h1>
          <p className="text-sm text-stone-600">One-time setup. Then straight to your first 4-question rep.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-stone-700">
            Name / Nickname
          </label>
          <input
            type="text"
            value={displayName}
            onChange={(event) => {
              setDisplayName(event.target.value);
              setError('');
            }}
            placeholder="e.g., Ary"
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-stone-700">
            Country / Region
          </label>
          <input
            type="text"
            value={countryOrRegion}
            onChange={(event) => setCountryOrRegion(event.target.value)}
            placeholder="e.g., India, USA"
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-stone-700">
            Target SAT Date
          </label>
          <select
            value={examDateId}
            onChange={(event) => setExamDateId(event.target.value)}
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
          >
            {SAT_EXAM_DATES.filter((date) => date.status !== 'past').map((date) => (
              <option key={date.id} value={date.id}>
                {date.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-stone-700">
            Have you taken a scored SAT / Bluebook test?
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setScoreMode('no_test_yet')}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                scoreMode === 'no_test_yet'
                  ? 'border-amber-500 bg-amber-100 text-amber-900'
                  : 'border-stone-200 bg-white text-stone-600'
              }`}
            >
              No test yet
            </button>
            <button
              type="button"
              onClick={() => setScoreMode('scored')}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                scoreMode === 'scored'
                  ? 'border-amber-500 bg-amber-100 text-amber-900'
                  : 'border-stone-200 bg-white text-stone-600'
              }`}
            >
              Yes, I have a score
            </button>
          </div>
          {scoreMode === 'scored' && (
            <input
              type="number"
              min={400}
              max={1600}
              value={priorTotal}
              onChange={(event) => setPriorTotal(event.target.value)}
              placeholder="Total score (400–1600)"
              className="mt-2 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
            />
          )}
        </div>

        {error && <p className="text-xs font-medium text-red-600">{error}</p>}

        <button
          type="submit"
          className="w-full rounded-xl bg-amber-500 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-amber-600"
        >
          Lock Profile & Start First Sprint
        </button>
      </form>
    </div>
  );
}

interface SkillPathHubProps {
  profile: StudentProfile;
  nodes?: SkillNode[];
  onStartSprint: (node: SkillNode) => void;
  onOpenDoubtDuck: () => void;
}

export function SkillPathHub({
  profile,
  nodes = ALGEBRA_PATH_NODES,
  onStartSprint,
  onOpenDoubtDuck,
}: SkillPathHubProps) {
  const activeNode = nodes.find((node) => node.status === 'current') ?? nodes[0];
  const selectedDate = SAT_EXAM_DATES.find((date) => date.id === profile.examDateId);

  return (
    <div className="mx-auto max-w-2xl space-y-5 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <DuckMascot className="h-12 w-12" />
          <div>
            <p className="text-sm font-bold text-stone-900">
              Hey {profile.displayName || 'Sprinter'}
            </p>
            <p className="text-xs text-stone-500">
              Target: {selectedDate?.label ?? 'Not set'} • Comeback streak: {profile.comebackStreak}d
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenDoubtDuck}
          className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          Ask Duck Agent
        </button>
      </div>

      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-amber-800">Next Rep Lock</p>
            <h2 className="text-base font-bold text-stone-900">{activeNode.title}</h2>
            <p className="text-xs text-stone-600">
              {activeNode.questionsCount} quick questions • ~3 mins • zero setup
            </p>
          </div>
          <button
            type="button"
            onClick={() => onStartSprint(activeNode)}
            className="shrink-0 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-amber-600"
          >
            Start Sprint
          </button>
        </div>
      </div>

      <div className="relative rounded-3xl border border-stone-200 bg-white p-4 shadow-sm">
        <h3 className="mb-2 text-sm font-bold text-stone-800">Algebra Path</h3>
        <div className="relative mx-auto h-[540px] max-w-md">
          <svg
            viewBox="0 0 100 520"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <path
              d="M50 50 C50 100, 24 100, 24 155 C24 210, 76 210, 76 260 C76 315, 30 315, 30 365 C30 420, 50 420, 50 470"
              fill="none"
              stroke="#E7E5E4"
              strokeWidth="4"
              strokeDasharray="6 6"
            />
          </svg>

          {nodes.map((node) => {
            const isLocked = node.status === 'locked';
            const isCurrent = node.status === 'current';
            return (
              <button
                key={node.id}
                type="button"
                disabled={isLocked}
                onClick={() => onStartSprint(node)}
                style={{ left: `${node.x}%`, top: `${node.y}px` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-2xl border px-3 py-2 text-left transition ${
                  isCurrent
                    ? 'w-40 border-amber-500 bg-amber-100 shadow-md hover:scale-105'
                    : isLocked
                      ? 'w-36 cursor-not-allowed border-stone-200 bg-stone-50 opacity-60'
                      : 'w-36 border-emerald-400 bg-emerald-50 hover:scale-105'
                }`}
              >
                <p className="text-xs font-bold text-stone-900">{node.title}</p>
                <p className="text-[11px] text-stone-600">{node.subtitle}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
