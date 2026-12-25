import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { PERSONAS, type PersonaId, type Profile } from '@/lib/storage';

const inputCls =
  'w-full rounded-2xl bg-card/80 border border-border px-4 py-2.5 font-semibold text-foreground placeholder-muted-foreground focus:ring-2 focus:ring-primary transition';

export function ProfileFormFields({
  profile, setProfile,
}: { profile: Profile; setProfile: (p: Profile) => void }) {
  const set = <K extends keyof Profile>(key: K, value: Profile[K]) => setProfile({ ...profile, [key]: value });
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-bold text-muted-foreground">Target SAT Exam Date</span>
        <input type="date" className={inputCls} value={profile.examDate} onChange={(e) => set('examDate', e.target.value)} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-bold text-muted-foreground">Current Score</span>
        <input type="number" min={400} max={1600} step={10} className={inputCls} value={profile.currentScore} onChange={(e) => set('currentScore', Number(e.target.value))} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-bold text-muted-foreground">Target Score</span>
        <input type="number" min={400} max={1600} step={10} className={inputCls} value={profile.targetScore} onChange={(e) => set('targetScore', Number(e.target.value))} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-bold text-muted-foreground">Daily Reminder Time</span>
        <input type="time" className={inputCls} value={profile.reminderTime} onChange={(e) => set('reminderTime', e.target.value)} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-bold text-muted-foreground">Friend's Name (social reminders)</span>
        <input type="text" placeholder="Alex" className={inputCls} value={profile.friendName} onChange={(e) => set('friendName', e.target.value)} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-bold text-muted-foreground">Reminder Persona</span>
        <select className={inputCls} value={profile.persona} onChange={(e) => set('persona', e.target.value as PersonaId)}>
          {PERSONAS.map((p) => <option key={p.id} value={p.id}>{p.emoji} {p.name} — {p.blurb}</option>)}
        </select>
      </label>
    </div>
  );
}

export function OnboardingModal({ initial, onDone }: { initial: Profile; onDone: (p: Profile) => void }) {
  const [profile, setProfile] = useState<Profile>({ ...initial, currentScore: initial.currentScore || 900, targetScore: initial.targetScore || 1400 });
  const valid = profile.examDate !== '';
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 backdrop-blur-sm p-4">
      <div className="bento max-w-2xl w-full max-h-[90vh] overflow-y-auto bg-card/85">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-11 h-11 rounded-2xl bg-linear-to-br from-accent to-accent flex items-center justify-center">
            <Sparkles className="text-primary-foreground" size={22} />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold">Welcome to SAT Sprint</h1>
            <p className="text-sm text-muted-foreground">Let's build your reverse study plan — it takes 30 seconds.</p>
          </div>
        </div>
        <div className="my-4 h-px bg-card/80" />
        <ProfileFormFields profile={profile} setProfile={setProfile} />
        <button
          className="btn-primary w-full mt-5 disabled:opacity-40 disabled:cursor-not-allowed"
          disabled={!valid}
          onClick={() => onDone({ ...profile, onboarded: true })}
        >
          Generate My 30-Min-a-Day Study Plan
        </button>
        {!valid && <p className="text-xs text-center text-muted-foreground mt-2">Pick your exam date to continue — the plan counts down from it.</p>}
      </div>
    </div>
  );
}
