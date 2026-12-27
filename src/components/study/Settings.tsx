import { useState } from 'react';
import { Bell, Send, Trash2 } from 'lucide-react';
import { ProfileFormFields } from '@/components/study/Onboarding';
import {
  NOTIF_CATEGORIES,
  fireBrowserNotification,
  getLeagueName,
  pickNotification,
  type NotifPrefs,
} from '@/lib/notifications';
import { daysUntil, DEFAULT_PROGRESS, type Profile, type ProgressState } from '@/lib/storage';
import { buildPlan } from '@/lib/plan';
import { resetSkillAccuracy } from '@/lib/weak-spots';

interface Props {
  profile: Profile;
  setProfile: (p: Profile) => void;
  progress: ProgressState;
  saveProgress: (p: ProgressState) => void;
  notifPrefs: NotifPrefs;
  setNotifPrefs: (p: NotifPrefs) => void;
  testMsg: string | null;
  onTest: () => void;
}

export function Settings({ profile, setProfile, progress, saveProgress, notifPrefs, setNotifPrefs, testMsg, onTest }: Props) {
  const days = daysUntil(profile.examDate);

  const toggleCat = (id: keyof NotifPrefs) => setNotifPrefs({ ...notifPrefs, [id]: !notifPrefs[id] });

  const fireRandom = async () => {
    const active = NOTIF_CATEGORIES.filter((c) => notifPrefs[c.id]).map((c) => c.id);
    const note = pickNotification(active, {
      topic: 'Systems of Equations',
      streak: progress.streak,
      friendName: profile.friendName,
      leagueName: getLeagueName(progress.xp),
    });
    const ok = await fireBrowserNotification('SAT Sprint', note ? note.text : 'Enable a category first!');
    setLocalMsg(ok ? (note ? note.text : 'Enable at least one category first.') : 'Allow notifications in your browser to receive reminders.');
  };

  const [localMsg, setLocalMsg] = useState<string | null>(null);

  const resetData = () => {
    if (!window.confirm('Reset all progress, goals, and mistakes? Your profile stays.')) return;
    resetSkillAccuracy();
    saveProgress({ ...structuredClone(DEFAULT_PROGRESS), remindersEnabled: progress.remindersEnabled, desmosRewarded: [] });
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="bento">
        <h2 className="font-display text-lg font-bold mb-4">Profile & Study Plan</h2>
        <ProfileFormFields profile={profile} setProfile={setProfile} />
        <button className="btn-ghost mt-4" onClick={()=>setProfile({...profile,onboarded:false})}>Re-open Welcome Flow</button>
        <p className="text-sm text-muted-foreground mt-4 font-semibold">
          {profile.examDate
            ? `${days > 0 ? `${days} days until your exam` : 'Exam day is here — good luck!'} · plan spans ${progress.goals.length} days`
            : 'Pick an exam date to generate your study plan.'}
        </p>
        <button
          className="btn-ghost mt-3"
          onClick={() => {
            if (!profile.examDate) return;
            const plan = buildPlan(profile);
            const oldDone = new Map(progress.goals.filter((g) => g.completed).map((g) => [g.date, g]));
            const merged = plan.map((g) => ({ ...g, completed: oldDone.get(g.date)?.completed ?? false }));
            saveProgress({ ...progress, goals: merged });
          }}
        >
          Regenerate study plan from exam date
        </button>
      </div>

      <div className="bento">
        <h2 className="font-display text-lg font-bold mb-4">AI SAT Tutor</h2>
        <label className="studio-field"><span>Tutor Endpoint</span><input className="studio-input" value={profile.tutorEndpoint} placeholder="/api/sat-tutor" onChange={e=>setProfile({...profile,tutorEndpoint:e.target.value})}/></label>
        <p className="studio-help">The built-in tutor uses /api/sat-tutor with keys kept securely on the server. Only endpoints on this website are allowed; leave blank for a local study guide. Custom endpoints must accept question, profile, recentMistakes and history, and return a response string.</p>
      </div>
      <div className="bento">
        <h2 className="font-display text-lg font-bold mb-4 flex items-center gap-2"><Bell size={18} /> Notification Categories</h2>
        <div className="grid gap-2.5">
          {NOTIF_CATEGORIES.map((c) => (
            <button key={c.id} onClick={() => toggleCat(c.id)}
              className={`flex items-center justify-between rounded-2xl px-4 py-3 transition-all ${notifPrefs[c.id] ? 'bg-card/80 shadow-bento' : 'bg-card/40'}`}>
              <span className="flex items-center gap-3">
                <span className="w-3.5 h-3.5 rounded-full" style={{ background: c.color }} />
                <span className="font-bold text-sm">{c.label}</span>
                <span className="text-xs text-muted-foreground">{c.templates.length} messages</span>
              </span>
              <span className={`w-11 h-6 rounded-full relative transition-all ${notifPrefs[c.id] ? 'bg-primary' : 'bg-border'}`}>
                <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-card shadow transition-all ${notifPrefs[c.id] ? 'left-[22px]' : 'left-0.5'}`} />
              </span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          <button className="btn-primary flex items-center gap-2" onClick={fireRandom}><Send size={15} /> Fire Test Notification</button>
          <button className="btn-ghost" onClick={onTest}><Bell size={15} /> Request Browser Permission</button>
        </div>
        {(testMsg || localMsg) && <p className="text-xs font-semibold text-muted-foreground mt-3">{localMsg ?? testMsg}</p>}
      </div>

      <div className="bento flex items-center justify-between gap-4">
        <div>
          <p className="font-display font-bold">Reset progress</p>
          <p className="text-sm text-muted-foreground">Clears goals, sessions, mistakes, streak, and XP. Profile settings are kept.</p>
        </div>
        <button className="btn-ghost !text-destructive hover:!bg-pink/60 flex items-center gap-2 shrink-0" onClick={resetData}>
          <Trash2 size={15} /> Reset
        </button>
      </div>
    </div>
  );
}
