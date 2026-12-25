import { useEffect, useRef, useState } from 'react';
import { Check, X, ArrowRight, ExternalLink, Clock3 } from 'lucide-react';
import type { Question } from '@/lib/mathgen';
import { recordAnswer } from '@/lib/progression';
import { recordSkillAttempt } from '@/lib/weak-spots';
import { useStudy } from './StudyProvider';
import { ALL_TOPICS } from '@/lib/plan';

function formatPaceTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function QuestionRunner({ question, next }: { question: Question; next: () => void }) {
  const { progress, saveProgress } = useStudy();
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [desmosFaster, setDesmosFaster] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const start = useRef(Date.now());
  const locked = useRef(false);

  const targetSec = question.subject === 'Math' ? 90 : 60;

  useEffect(() => {
    start.current = Date.now();
    locked.current = false;
    setSelected(null);
    setSubmitted(false);
    setDesmosFaster(false);
    setElapsedSec(0);
  }, [question.id]);

  useEffect(() => {
    if (submitted) return;
    const id = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - start.current) / 1000));
    }, 250);
    return () => window.clearInterval(id);
  }, [question.id, submitted]);

  const paceState: 'ahead' | 'on' | 'over' =
    elapsedSec > targetSec ? 'over' : elapsedSec > targetSec * 0.6 ? 'on' : 'ahead';
  const paceLabel =
    paceState === 'over' ? 'Over target' : paceState === 'on' ? 'On pace' : 'Ahead of pace';
  const pacePercent = Math.min(100, (elapsedSec / targetSec) * 100);

  const correct = selected === question.answerIndex;
  const submit = () => {
    if (selected === null || locked.current) return;
    locked.current = true;
    const finalElapsed = Math.floor((Date.now() - start.current) / 1000);
    setElapsedSec(finalElapsed);
    setSubmitted(true);
    recordSkillAttempt(question.topic, selected === question.answerIndex, question.id, progress.sessions);
    saveProgress(
      recordAnswer(
        progress,
        question,
        selected,
        Math.max(1, Math.round(finalElapsed / 60)),
      ),
    );
  };
  const toggleDesmos = () => {
    const value = !desmosFaster;
    setDesmosFaster(value);
    saveProgress({
      ...progress,
      sessions: progress.sessions.map((s) =>
        s.questionId === question.id ? { ...s, desmosFaster: value } : s,
      ),
      mistakes: progress.mistakes.map((m) =>
        m.id === `mistake-${question.id}` ? { ...m, desmosFix: value } : m,
      ),
    });
  };
  const sentences = question.explanation.split(/(?<=[.!?])\s+/);
  const line1 = sentences[0] ?? question.explanation;
  const line2 =
    sentences.slice(1).join(' ') ||
    (question.subject === 'Math'
      ? 'Check your result in the original equation or formula.'
      : 'The other choices don’t match the sentence’s meaning or structure.');

  return (
    <section className="bento runner" aria-label="Question Runner">
      <div className="runner-heading">
        <div>
          <span className="pill pale">{question.topic}</span>
          <span className={`pill difficulty-${question.difficulty.toLowerCase()}`}>
            {question.difficulty}
          </span>
        </div>
        <span className="question-reward">+10 XP per question</span>
      </div>

      <div className={`pace-timer pace-${paceState}`} aria-label="Question pace timer">
        <div className="pace-timer-meta">
          <span className="pace-timer-clock">
            <Clock3 size={14} />
            <strong>{formatPaceTime(elapsedSec)}</strong>
            <span className="pace-target">/ {formatPaceTime(targetSec)} target</span>
          </span>
          <span className={`pace-badge pace-${paceState}`}>{paceLabel}</span>
        </div>
        <div className="pace-track" role="progressbar" aria-valuemin={0} aria-valuemax={targetSec} aria-valuenow={Math.min(elapsedSec, targetSec)}>
          <div className="pace-fill" style={{ width: `${pacePercent}%` }} />
        </div>
      </div>

      <h2 className="question-prompt">{question.prompt}</h2>
      <div className="answer-list" role="group" aria-label="Answer choices">
        {question.choices.map((choice, i) => (
          <button
            key={i}
            disabled={submitted}
            aria-pressed={selected === i}
            onClick={() => setSelected(i)}
            className={`answer-choice ${selected === i ? 'selected' : ''} ${
              submitted && i === question.answerIndex
                ? 'correct'
                : submitted && selected === i
                  ? 'incorrect'
                  : ''
            }`}
          >
            <span className="answer-letter">{String.fromCharCode(65 + i)}</span>
            <span>{choice}</span>
            {submitted && i === question.answerIndex ? (
              <Check size={20} />
            ) : submitted && selected === i ? (
              <X size={20} />
            ) : null}
          </button>
        ))}
      </div>
      {!submitted ? (
        <div className="runner-submit">
          <span>Choose your answer, then check it.</span>
          <button className="btn-primary" disabled={selected === null} onClick={submit}>
            Submit Answer <Check size={16} />
          </button>
        </div>
      ) : (
        <div className="answer-feedback" aria-live="polite">
          <div className={`result-title ${correct ? 'success' : 'try-again'}`}>
            {correct ? <Check size={18} /> : <NotebookMark />}
            <strong>{correct ? 'You got it! +10 XP' : 'A learning moment. +10 XP for showing up.'}</strong>
          </div>
          {!correct && <p className="mistake-saved">Saved to your Mistake Log automatically.</p>}
          <div className="explanation">
            <span className="eyebrow">THE WHY</span>
            <p>
              {line1}
              <br />
              {line2}
            </p>
          </div>
          {question.desmosTrick && (
            <div className="desmos-shortcut">
              <strong>Desmos shortcut</strong>
              <p>{question.desmosTrick}</p>
            </div>
          )}
          <div className="desmos-question">
            <div>
              <strong>Was Desmos faster?</strong>
              <span>
                {question.subject === 'Math'
                  ? 'Keep track of your calculator wins.'
                  : 'Usually not needed for Reading & Writing.'}
              </span>
            </div>
            <button
              role="switch"
              aria-label="Was Desmos faster?"
              aria-checked={desmosFaster}
              className={`switch ${desmosFaster ? 'on' : ''}`}
              onClick={toggleDesmos}
            >
              <span />
            </button>
          </div>
          <div className="runner-actions">
            <button className="btn-primary" onClick={next}>
              Next Question <ArrowRight size={17} />
            </button>
            <a
              href={
                ALL_TOPICS.find((t) => t.name === question.topic)?.khanUrl ??
                'https://www.khanacademy.org/sat'
              }
              target="_blank"
              rel="noreferrer"
              className="text-link"
            >
              Practice on Khan Academy <ExternalLink size={14} />
            </a>
          </div>
        </div>
      )}
    </section>
  );
}

function NotebookMark() {
  return <span>✦</span>;
}
