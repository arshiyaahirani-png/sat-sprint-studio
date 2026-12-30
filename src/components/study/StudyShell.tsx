import { Link, useRouterState } from '@tanstack/react-router';
import { LayoutDashboard, BookOpen, ChartNoAxesCombined, NotebookPen, FlaskConical, Settings, Flame, ArrowUpRight, CloudCheck, LoaderCircle, Keyboard, MessageCircle, Zap } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { OnboardingModal } from './Onboarding';
import { buildPlan } from '@/lib/plan';
import { StudioTools } from './StudioTools';
import { TutorDrawer } from './TutorDrawer';
import logo from '@/assets/sprinty-notebook.asset.json';
import { useStudy } from './StudyProvider';
import { LevelProgress } from './LevelProgress';
const NAV = [
  { to: '/', name: 'Dashboard', icon: LayoutDashboard },
  { to: '/practice', name: 'Practice', icon: BookOpen },
  { to: '/sprint', name: 'Micro-Sprint', icon: Zap },
  { to: '/desmos', name: 'Desmos Lab', icon: FlaskConical },
  { to: '/shortcuts', name: 'Shortcuts', icon: Keyboard },
  { to: '/mistakes', name: 'Mistake Log', icon: NotebookPen },
  { to: '/stats', name: 'Stats', icon: ChartNoAxesCombined },
  { to: '/settings', name: 'Settings', icon: Settings },
] as const;
export function StudyShell({ children }: { children: ReactNode }) {
  const { profile, setProfile, progress, saveProgress, saving, saveError, retrySave } = useStudy();
  const [tutorOpen, setTutorOpen] = useState(false);
  const pathname = useRouterState({ select: s => s.location.pathname });
  const active = NAV.find(n => n.to === pathname) ?? NAV[0];
  if (!profile.onboarded) return <OnboardingModal initial={profile} onDone={p=>{setProfile(p);const old=new Map(progress.goals.map(g=>[g.date,g.completed]));saveProgress({...progress,goals:buildPlan(p).map(g=>({...g,completed:old.get(g.date)??false}))});}}/>;
  return <div className="study-app">
    <aside className="sidebar"><Link to="/" className="brand"><img src={logo.url} alt="Sprinty the cat writing in a notebook" fetchPriority="high" /><div><strong>SAT Sprint<span className="brand-dot">.</span></strong><span>A little better, every day.</span></div></Link>
      <div className="nav-label">YOUR STUDY SPACE</div><nav aria-label="Main navigation">{NAV.map(n => <Link key={n.to} to={n.to} className={`nav-item ${pathname === n.to ? 'active' : ''}`}><n.icon size={19} /><span>{n.name}</span>{n.to === '/mistakes' && progress.mistakes.some(m => !m.resolved) && <span className="nav-count">{progress.mistakes.filter(m => !m.resolved).length}</span>}</Link>)}</nav>
      <div className="sidebar-bottom"><LevelProgress xp={progress.xp} compact /><a href="https://www.khanacademy.org/sat" target="_blank" rel="noreferrer" className="official-link">Official SAT practice <ArrowUpRight size={15} /></a><div className="sidebar-foot"><span className="status-dot" /> YOUR POTENTIAL IS UNLIMITED</div></div>
    </aside>
    <div className="main-area"><header className="topbar"><div className="breadcrumb studio-greeting"><strong>Welcome back, {profile.name || 'friend'}</strong><span>{active.name} · Target {profile.targetScore} · {profile.examDate}</span></div><Link className="mobile-brand" to="/"><img src={logo.url} alt="SAT Sprint" /><strong>SAT Sprint</strong></Link><div className="topbar-right"><button className="btn-primary small" onClick={()=>setTutorOpen(true)}><MessageCircle size={15}/>Ask AI SAT Tutor</button><StudioTools/><span className="sync-status">{saving ? <><LoaderCircle size={15} className="animate-spin" /> Saving</> : saveError ? <button onClick={retrySave}>Retry save</button> : <><CloudCheck size={15} /> Saved</>}</span><span className="streak-chip"><Flame size={17} /> {progress.streak} day streak</span></div></header>
      <main className="page-content">{saveError && <div className="save-warning" role="alert">Your latest progress hasn’t synced. Keep this tab open. <button onClick={retrySave}>Retry save</button></div>}{children}<footer className="page-footer">Made for your next big leap.<span>One question at a time. <span className="heart">♡</span></span></footer></main>
    </div><TutorDrawer open={tutorOpen} onOpenChange={setTutorOpen}/><nav className="mobile-nav" aria-label="Mobile navigation">{NAV.map(n => <Link key={n.to} to={n.to} className={pathname === n.to ? 'active' : ''}><n.icon size={20} /><span>{n.name}</span></Link>)}</nav>
  </div>;
}
