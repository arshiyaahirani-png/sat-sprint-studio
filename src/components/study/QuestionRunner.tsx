import { useRef, useState } from 'react';
import { Check, X, ArrowRight, ExternalLink } from 'lucide-react';
import type { Question } from '@/lib/mathgen';
import { recordAnswer } from '@/lib/progression';
import { useStudy } from './StudyProvider';
import { ALL_TOPICS } from '@/lib/plan';
export function QuestionRunner({ question, next }: { question: Question; next: () => void }) {
  const { progress, saveProgress } = useStudy();
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [desmosFaster, setDesmosFaster] = useState(false);
  const start = useRef(Date.now());
  const locked = useRef(false);
  const correct = selected === question.answerIndex;
  const submit = () => {
    if (selected === null || locked.current) return;
    locked.current = true; setSubmitted(true);
    saveProgress(recordAnswer(progress, question, selected, Math.max(1, Math.round((Date.now()-start.current)/60000))));
  };
  const toggleDesmos = () => {
    const value = !desmosFaster; setDesmosFaster(value);
    saveProgress({ ...progress, sessions: progress.sessions.map(s => s.questionId === question.id ? { ...s, desmosFaster: value } : s), mistakes: progress.mistakes.map(m => m.id === `mistake-${question.id}` ? { ...m, desmosFix: value } : m) });
  };
  const sentences = question.explanation.split(/(?<=[.!?])\s+/);
  const line1 = sentences[0] ?? question.explanation;
  const line2 = sentences.slice(1).join(' ') || (question.subject === 'Math' ? 'Check your result in the original equation or formula.' : 'The other choices don’t match the sentence’s meaning or structure.');
  return <section className="bento runner" aria-label="Question Runner"><div className="runner-heading"><div><span className="pill pale">{question.topic}</span><span className={`pill difficulty-${question.difficulty.toLowerCase()}`}>{question.difficulty}</span></div><span className="question-reward">+10 XP per question</span></div><h2 className="question-prompt">{question.prompt}</h2><div className="answer-list" role="group" aria-label="Answer choices">{question.choices.map((choice,i) => <button key={i} disabled={submitted} aria-pressed={selected===i} onClick={() => setSelected(i)} className={`answer-choice ${selected===i ? 'selected' : ''} ${submitted && i===question.answerIndex ? 'correct' : submitted && selected===i ? 'incorrect' : ''}`}><span className="answer-letter">{String.fromCharCode(65+i)}</span><span>{choice}</span>{submitted && i===question.answerIndex ? <Check size={20} /> : submitted && selected===i ? <X size={20} /> : null}</button>)}</div>
    {!submitted ? <div className="runner-submit"><span>Choose your answer, then check it.</span><button className="btn-primary" disabled={selected===null} onClick={submit}>Submit Answer <Check size={16} /></button></div> : <div className="answer-feedback" aria-live="polite"><div className={`result-title ${correct ? 'success' : 'try-again'}`}>{correct ? <Check size={18} /> : <NotebookMark />}<strong>{correct ? 'You got it! +10 XP' : 'A learning moment. +10 XP for showing up.'}</strong></div>{!correct && <p className="mistake-saved">Saved to your Mistake Log automatically.</p>}<div className="explanation"><span className="eyebrow">THE WHY</span><p>{line1}<br />{line2}</p></div>{question.desmosTrick && <div className="desmos-shortcut"><strong>Desmos shortcut</strong><p>{question.desmosTrick}</p></div>}<div className="desmos-question"><div><strong>Was Desmos faster?</strong><span>{question.subject==='Math' ? 'Keep track of your calculator wins.' : 'Usually not needed for Reading & Writing.'}</span></div><button role="switch" aria-label="Was Desmos faster?" aria-checked={desmosFaster} className={`switch ${desmosFaster ? 'on' : ''}`} onClick={toggleDesmos}><span /></button></div><div className="runner-actions"><button className="btn-primary" onClick={next}>Next Question <ArrowRight size={17} /></button><a href={ALL_TOPICS.find(t=>t.name===question.topic)?.khanUrl ?? 'https://www.khanacademy.org/sat'} target="_blank" rel="noreferrer" className="text-link">Practice on Khan Academy <ExternalLink size={14} /></a></div></div>}
  </section>;
}
function NotebookMark() { return <span>✦</span>; }
