// Micro-sprint runner, mistake log, and practice exam tracker.

import React, { useEffect, useMemo, useState } from 'react';
import type { SkillNode } from './OnboardingAndPath';

export interface SprintQuestion {
  id: string;
  section: 'Math' | 'R&W';
  topic: string;
  prompt: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
}

export interface MistakeEntry {
  id: string;
  createdAt: string;
  section: 'Math' | 'R&W';
  topic: string;
  prompt: string;
  yourAnswer: string;
  correctAnswer: string;
  timeSpentSec: number;
  flaggedSlow: boolean;
}

export interface PracticeExamRecord {
  id: string;
  label: string;
  date: string;
  rwScore: number;
  mathScore: number;
  notes?: string;
}

const SAMPLE_QUESTIONS: SprintQuestion[] = [
  {
    id: 'q-1',
    section: 'Math',
    topic: 'Linear Equations',
    prompt: 'If 3(2x - 4) = 18, what is the value of x?',
    choices: ['3', '5', '7', '11'],
    correctIndex: 1,
    explanation: 'Divide by 3 to get 2x - 4 = 6, add 4 to get 2x = 10, so x = 5.',
  },
  {
    id: 'q-2',
    section: 'Math',
    topic: 'Slope & Intercepts',
    prompt: 'A line passes through (0, -3) and has slope 4. What is its y-value at x = 3?',
    choices: ['1', '6', '9', '12'],
    correctIndex: 2,
    explanation: 'y = 4x - 3, so y = 4(3) - 3 = 9.',
  },
  {
    id: 'q-3',
    section: 'Math',
    topic: 'Systems of Equations',
    prompt: 'If x + y = 10 and x - y = 2, what is x?',
    choices: ['4', '5', '6', '8'],
    correctIndex: 2,
    explanation: 'Add both equations: 2x = 12, so x = 6.',
  },
  {
    id: 'q-4',
    section: 'Math',
    topic: 'Inequalities',
    prompt: 'Which value of x satisfies 2x + 1 > 9?',
    choices: ['2', '4', '5', '-5'],
    correctIndex: 2,
    explanation: '2x > 8, so x > 4. The value 5 works.',
  },
];

interface SprintAndLogProps {
  activeNode?: SkillNode | null;
  mistakes: MistakeEntry[];
  exams: PracticeExamRecord[];
  onRecordMistake: (entry: MistakeEntry) => void;
  onAddExam: (exam: PracticeExamRecord) => void;
  onAskDoubt: (prompt: string) => void;
  onFinishSprint?: () => void;
}

export function SprintAndLog({
  activeNode,
  mistakes,
  exams,
  onRecordMistake,
  onAddExam,
  onAskDoubt,
  onFinishSprint,
}: SprintAndLogProps) {
  const [view, setView] = useState<'sprint' | 'mistakes' | 'exams'>('sprint');
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [examLabel, setExamLabel] = useState('Bluebook Practice #1');
  const [rwScore, setRwScore] = useState('520');
  const [mathScore, setMathScore] = useState('560');

  useEffect(() => {
    if (view !== 'sprint' || completed) return;
    const timer = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [view, completed]);

  const currentQ = SAMPLE_QUESTIONS[qIndex % SAMPLE_QUESTIONS.length];

  const handleSelect = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    if (idx === currentQ.correctIndex) {
      setCorrectCount((c) => c + 1);
    } else {
      onRecordMistake({
        id: `m-${Date.now()}-${currentQ.id}`,
        createdAt: new Date().toISOString().slice(0, 10),
        section: currentQ.section,
        topic: currentQ.topic,
        prompt: currentQ.prompt,
        yourAnswer: currentQ.choices[idx],
        correctAnswer: currentQ.choices[currentQ.correctIndex],
        timeSpentSec: seconds,
        flaggedSlow: seconds > 90,
      });
    }
  };

  const handleNext = () => {
    if (qIndex + 1 >= SAMPLE_QUESTIONS.length) {
      setCompleted(true);
      onFinishSprint?.();
      return;
    }
    setQIndex((i) => i + 1);
    setSelected(null);
    setSeconds(0);
  };

  const restartSprint = () => {
    setQIndex(0);
    setSelected(null);
    setSeconds(0);
    setCorrectCount(0);
    setCompleted(false);
  };

  const totalLatestScore = useMemo(() => {
    if (!exams.length) return null;
    const latest = exams[exams.length - 1];
    return latest.rwScore + latest.mathScore;
  }, [exams]);

  const handleSaveExam = (e: React.FormEvent) => {
    e.preventDefault();
    const rw = Number(rwScore);
    const math = Number(mathScore);
    if (!Number.isFinite(rw) || !Number.isFinite(math)) return;
    onAddExam({
      id: `exam-${Date.now()}`,
      label: examLabel.trim() || 'Practice Test',
      date: new Date().toISOString().slice(0, 10),
      rwScore: Math.max(200, Math.min(800, rw)),
      mathScore: Math.max(200, Math.min(800, math)),
    });
  };

  return (
    <div className="sprint-and-log">
      <div className="page-heading">
        <div>
          <div className="eyebrow">FOCUS. ANSWER. GROW.</div>
          <h1>Micro-sprint</h1>
          <p>Four quick questions, one mistake log, and your latest practice score.</p>
        </div>
        <span className="page-icon"><span aria-hidden="true">⚡</span></span>
      </div>

      <div className="bento sprint-tabs">
        <div className="subject-toggle">
          <button type="button" onClick={() => setView('sprint')} className={view === 'sprint' ? 'active' : ''}>Micro-Sprint</button>
          <button type="button" onClick={() => setView('mistakes')} className={view === 'mistakes' ? 'active' : ''}>Mistake Log ({mistakes.length})</button>
          <button type="button" onClick={() => setView('exams')} className={view === 'exams' ? 'active' : ''}>Exams {totalLatestScore ? `(${totalLatestScore})` : ''}</button>
        </div>
        {view === 'sprint' && <span className={`pill ${seconds > 90 ? 'difficulty-hard' : 'pale'}`}>Timer: {seconds}s {seconds > 90 ? '• Slow' : ''}</span>}
      </div>

      {view === 'sprint' && (
        <section className="bento runner">
          {completed ? (
            <div className="practice-empty">
              <h2>Sprint complete</h2>
              <p>Score: {correctCount} / {SAMPLE_QUESTIONS.length}</p>
              <button type="button" onClick={restartSprint} className="btn-primary">Run Another Sprint</button>
            </div>
          ) : (
            <>
              <div className="runner-heading">
                <span className="pill pale">{activeNode?.title ?? 'Algebra Sprint'}</span>
                <span className="question-reward">Q{qIndex + 1} / {SAMPLE_QUESTIONS.length}</span>
              </div>
              <h2 className="question-prompt">{currentQ.prompt}</h2>
              <div className="answer-list" role="group" aria-label="Answer choices">
                {currentQ.choices.map((choice, idx) => (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => handleSelect(idx)}
                    className={`answer-choice ${selected === idx ? 'selected' : ''} ${selected !== null && idx === currentQ.correctIndex ? 'correct' : ''} ${selected !== null && selected === idx && idx !== currentQ.correctIndex ? 'incorrect' : ''}`}
                  >
                    <span className="answer-letter">{String.fromCharCode(65 + idx)}</span>
                    {choice}
                  </button>
                ))}
              </div>
              {selected !== null && (
                <div className="answer-feedback">
                  <div className="explanation"><strong>{selected === currentQ.correctIndex ? 'You got it!' : 'Not quite—review the why.'}</strong><p>{currentQ.explanation}</p></div>
                  <div className="sprint-actions">
                    <button type="button" onClick={() => onAskDoubt(`Explain this SAT question simply: "${currentQ.prompt}"`)} className="btn-ghost">Ask Mentor</button>
                    <button type="button" onClick={handleNext} className="btn-primary">{qIndex + 1 >= SAMPLE_QUESTIONS.length ? 'Finish Sprint' : 'Next Question'}</button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {view === 'mistakes' && (
        <div className="mistake-grid">
          {mistakes.length === 0 ? (
            <section className="bento practice-empty"><h2>No logged mistakes yet.</h2><p>Missed sprint questions automatically land here.</p></section>
          ) : mistakes.map((m) => (
            <section key={m.id} className="bento mistake-card">
              <div className="mistake-tags"><span className="pill pale">{m.topic}</span><span>{m.createdAt}</span>{m.flaggedSlow && <span className="pill difficulty-hard">&gt;90s ({m.timeSpentSec}s)</span>}</div>
              <p className="mistake-prompt">{m.prompt}</p>
              <p className="mistake-answer">Yours: <strong>{m.yourAnswer}</strong> • Correct: <strong>{m.correctAnswer}</strong></p>
            </section>
          ))}
        </div>
      )}

      {view === 'exams' && (
        <div className="sprint-exams">
          <form onSubmit={handleSaveExam} className="bento sprint-exam-form">
            <input type="text" value={examLabel} onChange={(e) => setExamLabel(e.target.value)} aria-label="Exam label" />
            <input type="number" min="200" max="800" value={rwScore} onChange={(e) => setRwScore(e.target.value)} aria-label="Reading and Writing score" />
            <input type="number" min="200" max="800" value={mathScore} onChange={(e) => setMathScore(e.target.value)} aria-label="Math score" />
            <button type="submit" className="btn-primary">Log Score</button>
          </form>
          <div className="mistake-grid">
            {exams.map((ex) => (
              <section key={ex.id} className="bento mistake-card">
                <div className="mistake-tags"><span className="pill pale">{ex.label}</span><span>{ex.date}</span></div>
                <p className="mistake-prompt">{ex.rwScore + ex.mathScore} total</p>
                <p className="mistake-answer">R&amp;W {ex.rwScore} • Math {ex.mathScore}</p>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
