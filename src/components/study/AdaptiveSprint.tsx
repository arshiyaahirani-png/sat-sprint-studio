import { Link } from '@tanstack/react-router';
import { ArrowRight, Target } from 'lucide-react';
import { useStudy } from './StudyProvider';
import { sprintTasks } from '@/lib/studio';
import { todayStr } from '@/lib/storage';
export function AdaptiveSprint(){const {profile,progress,saveProgress}=useStudy();const today=todayStr();const done=progress.sprintChecks[today]??[];const tasks=sprintTasks(profile,progress);
 return <section className="bento adaptive-sprint"><div className="section-heading"><h2><Target size={19}/> Your adaptive sprint</h2><span className="pill pale">{profile.dailyMinutes} min · {done.filter(id=>tasks.some(t=>t.id===id)).length}/{tasks.length} checked</span></div><p className="section-description">Your weakest section comes first. Open mistakes shape your review. These checkboxes are your own checklist—not XP rewards.</p><div>{tasks.map((t,i)=><div className="adaptive-task" key={t.id}><label className="studio-check"><input type="checkbox" aria-label={`Complete: ${t.title}`} checked={done.includes(t.id)} onChange={e=>saveProgress({...progress,sprintChecks:{...progress.sprintChecks,[today]:e.target.checked?[...done,t.id]:done.filter(id=>id!==t.id)}})}/><span><strong>{i+1}. {t.title}</strong><small>{t.detail}</small></span></label>{t.to==='/practice'?<Link to="/practice" search={{subject:t.subject,launch:'yes'}} className="text-link">Start <ArrowRight size={14}/></Link>:<Link to={t.to} className="text-link">Open <ArrowRight size={14}/></Link>}</div>)}</div></section>;
}
