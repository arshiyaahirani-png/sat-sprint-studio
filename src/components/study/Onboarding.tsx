import { useState } from 'react';
import { ArrowRight, Sparkles, BookOpen, Timer, MessageCircle } from 'lucide-react';
import { PERSONAS, type PersonaId, type Profile, type WeakestSection } from '@/lib/storage';
import { profileValid } from '@/lib/studio';
import logo from '@/assets/sprinty-notebook.asset.json';
const inputCls = 'w-full rounded-2xl bg-card/80 border border-border px-4 py-2.5 font-semibold text-foreground placeholder-muted-foreground focus:ring-2 focus:ring-primary transition';
export function ProfileFormFields({profile,setProfile}: {profile:Profile;setProfile:(p:Profile)=>void}) {
 const set=<K extends keyof Profile>(k:K,v:Profile[K])=>setProfile({...profile,[k]:v});
 return <div className="grid sm:grid-cols-2 gap-4">
  <label className="studio-field"><span>Your Name</span><input className={inputCls} value={profile.name} maxLength={80} autoComplete="given-name" onChange={e=>set('name',e.target.value)} required /></label>
  <label className="studio-field"><span>Target SAT Exam Date</span><input type="date" className={inputCls} value={profile.examDate} onChange={e=>set('examDate',e.target.value)} required /></label>
  <label className="studio-field"><span>Current Score</span><input type="number" min={0} max={1600} step={10} className={inputCls} value={profile.currentScore} onChange={e=>set('currentScore',Number(e.target.value))}/><small>First time? Enter 0. Otherwise, use 400–1600.</small></label>
  <label className="studio-field"><span>Target Score</span><input type="number" min={400} max={1600} step={10} className={inputCls} value={profile.targetScore} onChange={e=>set('targetScore',Number(e.target.value))}/></label>
  <label className="studio-field"><span>Weakest Section</span><select className={inputCls} value={profile.weakestSection} onChange={e=>set('weakestSection',e.target.value as WeakestSection)}>{['Math','Reading & Writing','Both Equally'].map(v=><option key={v}>{v}</option>)}</select></label>
  <label className="studio-field"><span>Daily Study Time (minutes)</span><input type="number" min={5} max={180} className={inputCls} value={profile.dailyMinutes} onChange={e=>set('dailyMinutes',Number(e.target.value))}/></label>
  <label className="studio-field"><span>Daily Reminder Time</span><input type="time" className={inputCls} value={profile.reminderTime} onChange={e=>set('reminderTime',e.target.value)}/></label>
  <label className="studio-field"><span>Friend's Name (social reminders)</span><input className={inputCls} value={profile.friendName} onChange={e=>set('friendName',e.target.value)}/></label>
  <label className="studio-field sm:col-span-2"><span>Reminder Persona</span><select className={inputCls} value={profile.persona} onChange={e=>set('persona',e.target.value as PersonaId)}>{PERSONAS.map(p=><option value={p.id} key={p.id}>{p.emoji} {p.name} — {p.blurb}</option>)}</select></label>
 </div>;
}
export function OnboardingModal({initial,onDone}: {initial:Profile;onDone:(p:Profile)=>void}) {
 const [step,setStep]=useState(1);const [profile,setProfile]=useState(initial);
 return <div className="studio-onboarding"><section className="bento studio-welcome" aria-label="Welcome flow">
  <div className="studio-step">SAT SPRINT STUDIO <span>STEP {step} OF 2</span></div>
  {step===1?<><img src={logo.url} alt="Sprinty the cat writing in a notebook" fetchPriority="high"/><div className="eyebrow">SMALL STEPS. YOUR BIG FUTURE.</div><h1>Your next chapter starts here.</h1><p>A study space that fits you—not the other way around.</p><div className="studio-benefits"><div><Timer/><strong>Personalized study sprints</strong><span>Your goals, your focus, your daily minutes.</span></div><div><BookOpen/><strong>Desmos, made simpler</strong><span>Real practice, clever tricks, and keyboard shortcuts.</span></div><div><MessageCircle/><strong>An AI SAT study partner</strong><span>Step-by-step guidance when a question gets tricky.</span></div></div><button className="btn-primary" onClick={()=>setStep(2)}>Get Started <ArrowRight size={17}/></button></>:<><div className="eyebrow"><Sparkles size={15}/> A PLAN THAT KNOWS YOU</div><h1>Make this space yours.</h1><p>A few details, then you’re ready for your first sprint.</p><form onSubmit={e=>{e.preventDefault();if(profileValid(profile))onDone({...profile,name:profile.name.trim(),onboarded:true});}}><ProfileFormFields profile={profile} setProfile={setProfile}/><p className="studio-help">Choose a name, a valid score (0 or 400–1600), a target of 400–1600, an exam date, and 5–180 daily minutes.</p><div className="studio-actions"><button type="button" className="btn-ghost" onClick={()=>setStep(1)}>Back</button><button type="submit" className="btn-primary" disabled={!profileValid(profile)}>Launch My Study Space <ArrowRight size={16}/></button></div></form></>}
 </section></div>;
}
