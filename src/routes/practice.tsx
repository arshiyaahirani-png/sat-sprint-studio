import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Calculator, Shuffle } from 'lucide-react';
import { MATH_TOPICS, RW_TOPICS } from '@/lib/plan';
import { generateMathQuestion, type Question } from '@/lib/mathgen';
import { getRWQuestions } from '@/lib/rwbank';
import { QuestionRunner } from '@/components/study/QuestionRunner';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/practice')({
  validateSearch: (raw: Record<string, unknown>): { subject?: string; topic?: string; difficulty?: string; launch?: string } => ({ ...(typeof raw['subject']==='string' ? {subject:raw['subject']} : {}), ...(typeof raw['topic']==='string' ? {topic:raw['topic']} : {}), ...(typeof raw['difficulty']==='string' ? {difficulty:raw['difficulty']} : {}), ...(typeof raw['launch']==='string' ? {launch:raw['launch']} : {}) }),
  head: () => pageHead('Practice'), component: PracticePage,
});
function PracticePage() {
  const search = Route.useSearch(); const navigate = Route.useNavigate();
  const subject = search.subject === 'R&W' ? 'R&W' : 'Math';
  const topics = subject === 'Math' ? MATH_TOPICS : RW_TOPICS;
  const topic = topics.some(t=>t.name===search.topic) ? search.topic! : 'All';
  const difficulty = search.difficulty==='Easy' || search.difficulty==='Hard' || search.difficulty==='All' ? search.difficulty : 'Medium';
  const [question,setQuestion] = useState<Question|null>(null);
  const [fallback,setFallback] = useState(false);
  const makeQuestion = () => {
    if (subject === 'Math') { const name = topic==='All' ? (topics[Math.floor(Math.random()*topics.length)]?.name ?? 'Linear Equations') : topic; setQuestion(generateMathQuestion(name,difficulty==='All' ? ['Easy','Medium','Hard'][Math.floor(Math.random()*3)] as 'Easy'|'Medium'|'Hard' : difficulty)); setFallback(false); }
    else { const bank=getRWQuestions().filter(q=>topic==='All'||q.topic===topic); const exact=bank.filter(q=>difficulty==='All'||q.difficulty===difficulty); const pool=exact.length ? exact : bank; const alternatives=pool.filter(q=>q.prompt!==question?.prompt); const selected=(alternatives.length ? alternatives : pool)[Math.floor(Math.random()*(alternatives.length ? alternatives.length : pool.length))]; if (selected) { setQuestion({...selected,id:crypto.randomUUID()}); setFallback(!exact.length); } }
  };
  useEffect(()=>{ if (search.launch==='yes') makeQuestion(); },[subject,topic,difficulty,search.launch]);
  const filter=(patch: { subject?: string; topic?: string; difficulty?: string })=>{ void navigate({ search: prev=>({...prev,...patch,launch:'yes'}) }); if ((patch.topic??topic)===topic && (patch.difficulty??difficulty)===difficulty && (patch.subject??subject)===subject) makeQuestion(); };
  return <div className="practice-page"><div className="page-heading"><div><div className="eyebrow">ONE QUESTION. ONE STEP FORWARD.</div><h1>Your practice, your pace.</h1><p>Build confidence with every answer. Mistakes are welcome here.</p></div><span className="page-icon"><BookOpen size={27} /></span></div>
    <section className="bento practice-filters"><div className="subject-toggle">{(['Math','R&W'] as const).map(s=><button key={s} className={subject===s?'active':''} onClick={()=>filter({subject:s,topic:'All'})}>{s==='Math'?<Calculator size={17}/>:<BookOpen size={17}/>} {s==='R&W'?'Reading & Writing':s}</button>)}</div><div className="filter-row"><span className="eyebrow">DIFFICULTY</span><div>{['All','Easy','Medium','Hard'].map(d=><button key={d} className={`pill ${difficulty===d?'active':'neutral'}`} onClick={()=>filter({difficulty:d})}>{d}</button>)}</div></div><div className="filter-row"><span className="eyebrow">YOUR TOPIC</span><div><button className={`pill ${topic==='All'?'active':'neutral'}`} onClick={()=>filter({topic:'All'})}><Shuffle size={13}/> All topics</button>{topics.map(t=><button key={t.id} className={`pill ${topic===t.name?'active':'neutral'}`} onClick={()=>filter({topic:t.name})}>{t.name}</button>)}</div></div><div className="practice-filter-bottom"><p>{subject==='Math'?'Freshly generated questions. Never just the same numbers.':'Original SAT-style passages, vocabulary and grammar questions.'}</p><button className="btn-primary" onClick={makeQuestion}>{question?'New Question':'Start Practicing'} <ArrowRight size={16}/></button></div></section>
    {fallback && <div className="bank-note" role="status">This topic has no {difficulty.toLowerCase()} question yet. Here’s an available question so your practice keeps moving.</div>}
    {question ? <QuestionRunner key={question.id} question={question} next={makeQuestion}/> : <section className="practice-empty"><div className="empty-icon"><SparkleBook/></div><h2>A little practice goes a long way.</h2><p>Choose a topic or hit Start Practicing.<br/>Your next question is ready when you are.</p><div className="practice-benefits"><span>✓ Instant explanations</span><span>✓ Mistakes saved for you</span><span>✓ XP with every question</span></div></section>}
  </div>;
}
function SparkleBook(){return <BookOpen size={32}/>;}
