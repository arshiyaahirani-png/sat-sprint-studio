import { Link, createFileRoute } from '@tanstack/react-router';
import { useRef, useState } from 'react';
import { Check, ArrowDownToLine, ExternalLink, FlaskConical, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { TRICKS } from '@/lib/desmos-presets';
import { markTrick } from '@/lib/progression';
import { useStudy } from '@/components/study/StudyProvider';
import { DesmosCalculator, type CalculatorHandle } from '@/components/study/DesmosCalculator';
import { pageHead } from '@/lib/page-head';
export const Route=createFileRoute('/desmos')({ validateSearch:(raw:Record<string,unknown>):{trick?:string}=>typeof raw['trick']==='string'?{trick:raw['trick']}:{},head:()=>pageHead('Desmos Lab'),component:DesmosPage });
function DesmosPage(){
  const {progress,saveProgress}=useStudy();const {trick}=Route.useSearch();const navigate=Route.useNavigate();const active=TRICKS.find(t=>t.id===trick)??TRICKS[0]!;const calculator=useRef<CalculatorHandle>(null);const [loaded,setLoaded]=useState(active.id);
  const load=()=>{calculator.current?.load(active.expressions);setLoaded(active.id);toast.success(`${active.title} loaded into Desmos.`);};
  const copy=async()=>{try{await navigator.clipboard.writeText(active.expressions.map(e=>e.latex).join('\n'));toast.success('Expressions copied. Paste them into Desmos.');}catch{toast.error('Copy isn’t available. Select the expressions below to copy them.');}};
  const done=progress.desmosChecks.includes(active.id);
  return <div className="desmos-page"><div className="page-heading"><div><div className="eyebrow">MEET YOUR TEST-DAY SUPERPOWER</div><h1>Less calculating. More confidence.</h1><p>Five clever tricks. A whole lot of time saved.</p></div><span className="page-icon green"><FlaskConical size={27}/></span></div>
    <div className="studio-actions shortcut-count"><Link className="btn-ghost" to="/shortcuts">Browse keyboard shortcuts</Link></div>
    <div className="desmos-tabs">{TRICKS.map((t,i)=><button key={t.id} className={active.id===t.id?'active':''} onClick={()=>{void navigate({search:{trick:t.id}});}}><span>{progress.desmosChecks.includes(t.id)?<Check size={13}/>:i+1}</span>{t.title}</button>)}</div>
    <div className="desmos-workspace"><section className="bento trick-detail"><span className="eyebrow">TRICK {TRICKS.indexOf(active)+1} OF 5</span><h2>{active.subtitle}</h2><p>{active.description}</p><pre>{active.syntax}</pre><button className="btn-primary" onClick={load}><ArrowDownToLine size={16}/> Load into Desmos</button><button className="text-muted-link" onClick={copy}><Copy size={14}/>Copy expressions</button><div className="trick-takeaway"><span>✦ WHAT TO LOOK FOR</span><p>{active.takeaway}</p></div><button className={`btn-ghost mark-trick ${done?'done':''}`} onClick={()=>saveProgress(markTrick(progress,active.id))}><Check size={16}/>{done?'Trick mastered!':'Mark trick done · +20 XP'}</button><p className="reward-note">XP is awarded once per trick. You can revisit anytime.</p></section><section className="bento sandbox"><div className="section-heading"><h2>Desmos sandbox</h2><span className="live-label"><span className="status-dot"/>Interactive</span></div><div className="sandbox-subhead"><span>Loaded: {TRICKS.find(t=>t.id===loaded)?.title}</span><a className="text-link" href="https://www.desmos.com/calculator" target="_blank" rel="noreferrer">Open in desmos.com <ExternalLink size={14}/></a></div><DesmosCalculator ref={calculator} expressions={active.expressions}/><p className="sandbox-note">Type, drag, scroll to zoom, or pinch. It’s your space to experiment.</p></section></div><section className="desmos-summary"><strong>{progress.desmosChecks.length} / 5 tricks mastered</strong><div className="xp-track"><div style={{width:`${progress.desmosChecks.length/5*100}%`}}/></div><span>Progress, not perfection. You’re getting there.</span></section>
  </div>;
}
