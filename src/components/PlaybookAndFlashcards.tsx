// Desmos playbook (Math-only with >90s time-waste flags) and flashcards.

import React, { useMemo, useState } from 'react';

export interface DesmosPlaybookItem {
  id: string;
  title: string;
  section: 'Math';
  avgSeconds: number;
  summary: string;
  desmosSyntax: string;
  trapWarning: string;
}

export const DESMOS_PLAYBOOK_ITEMS: DesmosPlaybookItem[] = [
  {
    id: 'desmos-sys-linear',
    title: 'Systems of Linear Equations (Intersection)',
    section: 'Math',
    avgSeconds: 38,
    summary: 'Plot both equations together and click the intersection point instead of manual elimination.',
    desmosSyntax: 'y = 2x + 3\ny = -x + 9',
    trapWarning: 'Watch for "no solution" (parallel lines) or "infinitely many" (same line).',
  },
  {
    id: 'desmos-regression',
    title: 'Table Regression for Constants (k, a, b)',
    section: 'Math',
    avgSeconds: 64,
    summary: 'Use a table x1, y1 and tilde regression when parameters block clean algebra.',
    desmosSyntax: 'y1 ~ a * x1^2 + b * x1 + c',
    trapWarning: 'Check domain restrictions before accepting a parameter value.',
  },
  {
    id: 'desmos-roots',
    title: 'Quadratic Zeros & Vertex Check',
    section: 'Math',
    avgSeconds: 105,
    summary: 'Graph the parabola to verify x-intercepts, then confirm exact radical form by hand.',
    desmosSyntax: 'f(x) = x^2 - 5x + 6',
    trapWarning: 'If the question asks for exact sum/product of roots, Vieta formulas beat decimal reading.',
  },
];

export interface FlashcardItem {
  id: string;
  category: 'Algebra' | 'Geometry' | 'R&W Traps' | 'Desmos';
  front: string;
  back: string;
}

export const SAT_FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-1',
    category: 'Algebra',
    front: 'When is a system of two linear equations inconsistent (no solution)?',
    back: 'Same slope (m1 = m2), different y-intercepts (b1 ≠ b2).',
  },
  {
    id: 'fc-2',
    category: 'R&W Traps',
    front: 'Comma splice check',
    back: 'Two independent clauses cannot be joined by only a comma—use a period, semicolon, or FANBOYS + comma.',
  },
  {
    id: 'fc-3',
    category: 'Desmos',
    front: 'Fastest check for equivalent expressions',
    back: 'Graph both expressions on separate lines; if one curve hides the other across the domain, they match.',
  },
];

interface PlaybookAndFlashcardsProps {
  onAskDoubt: (prompt: string) => void;
}

export function PlaybookAndFlashcards({ onAskDoubt }: PlaybookAndFlashcardsProps) {
  const [tab, setTab] = useState<'playbook' | 'flashcards'>('playbook');
  const [onlyTimeWaste, setOnlyTimeWaste] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const visibleItems = useMemo(() => {
    const mathOnly = DESMOS_PLAYBOOK_ITEMS.filter((item) => item.section === 'Math');
    return onlyTimeWaste ? mathOnly.filter((item) => item.avgSeconds > 90) : mathOnly;
  }, [onlyTimeWaste]);

  const currentCard = SAT_FLASHCARDS[cardIndex];

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-stone-200 bg-white p-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('playbook')}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
              tab === 'playbook' ? 'bg-amber-500 text-white' : 'bg-stone-100 text-stone-700'
            }`}
          >
            Desmos Playbook (Math)
          </button>
          <button
            type="button"
            onClick={() => setTab('flashcards')}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
              tab === 'flashcards' ? 'bg-amber-500 text-white' : 'bg-stone-100 text-stone-700'
            }`}
          >
            Flashcards
          </button>
        </div>

        {tab === 'playbook' && (
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-stone-700">
            <input
              type="checkbox"
              checked={onlyTimeWaste}
              onChange={(event) => setOnlyTimeWaste(event.target.checked)}
              className="rounded border-stone-300"
            />
            Flag &gt;90s time-waste only
          </label>
        )}
      </div>

      {tab === 'playbook' ? (
        <div className="space-y-3">
          {visibleItems.map((item) => {
            const isTimeWaste = item.avgSeconds > 90;
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-stone-900">{item.title}</h3>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-700">
                      {item.section} • ~{item.avgSeconds}s
                    </span>
                    {isTimeWaste && (
                      <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                        &gt;90s Time-Waste Flag
                      </span>
                    )}
                  </div>
                </div>
                <p className="mt-1.5 text-xs text-stone-600">{item.summary}</p>
                <pre className="mt-2 overflow-x-auto rounded-xl bg-stone-900 p-2.5 text-xs text-amber-200">
                  {item.desmosSyntax}
                </pre>
                <p className="mt-2 text-xs text-amber-800">Trap: {item.trapWarning}</p>
                <button
                  type="button"
                  onClick={() => onAskDoubt(`Walk me through this Desmos trick: ${item.title}`)}
                  className="mt-3 rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-50"
                >
                  Practice with AI Agent
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-3xl border border-amber-200 bg-amber-50/60 p-6 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
            {currentCard.category} • {cardIndex + 1} / {SAT_FLASHCARDS.length}
          </p>
          <button
            type="button"
            onClick={() => setFlipped((value) => !value)}
            aria-label={flipped ? 'Show flashcard question' : 'Show flashcard answer'}
            className="mt-4 flex min-h-[160px] w-full cursor-pointer items-center justify-center rounded-2xl border border-stone-200 bg-white p-6 text-base font-semibold text-stone-900 shadow-sm"
          >
            {flipped ? currentCard.back : currentCard.front}
          </button>
          <p className="mt-2 text-xs text-stone-500">Click card to flip</p>
          <div className="mt-4 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIndex((index) => (index - 1 + SAT_FLASHCARDS.length) % SAT_FLASHCARDS.length);
              }}
              className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => setFlipped((value) => !value)}
              className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-white"
            >
              {flipped ? 'Show Question' : 'Show Answer'}
            </button>
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIndex((index) => (index + 1) % SAT_FLASHCARDS.length);
              }}
              className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
