import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';
import { DEFAULT_PROFILE, DEFAULT_PROGRESS, NOTIF_KEY, store, type Profile, type ProgressState } from '@/lib/storage';
import { DEFAULT_NOTIF_PREFS, saveNotifPrefs, type NotifPrefs } from '@/lib/notifications';
import { getLevel } from '@/lib/progression';

const PROFILE_KEY = 'satsprint:profile';
const PROGRESS_KEY = 'satsprint:progress';
const SUPABASE_CONFIGURED = Boolean(
  import.meta.env['VITE_SUPABASE_URL'] && import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'],
);

type State = {
  profile: Profile;
  progress: ProgressState;
  prefs: NotifPrefs;
  userId: string;
  revision: number;
};

type StudyContext = State & {
  saveProgress: (p: ProgressState) => void;
  setProfile: (p: Profile) => void;
  setPrefs: (p: NotifPrefs) => void;
  saving: boolean;
  saveError: boolean;
  retrySave: () => void;
};

const Context = createContext<StudyContext | null>(null);

function object(value: Json): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

function normalizeProgress(value: Json): ProgressState {
  const data = object(value);
  return {
    ...structuredClone(DEFAULT_PROGRESS),
    ...data,
    goals: Array.isArray(data['goals']) ? data['goals'] : [],
    sessions: Array.isArray(data['sessions']) ? data['sessions'] : [],
    mistakes: Array.isArray(data['mistakes']) ? data['mistakes'] : [],
    practiceExams: Array.isArray(data['practiceExams']) ? data['practiceExams'] : [],
    xp: typeof data['xp'] === 'number' ? Math.max(0, data['xp']) : 0,
    desmosChecks: Array.isArray(data['desmosChecks']) ? data['desmosChecks'] : [],
    shortcutChecks: Array.isArray(data['shortcutChecks']) ? data['shortcutChecks'] : [],
    taggedMistakes: Array.isArray(data['taggedMistakes']) ? data['taggedMistakes'] : [],
    sprintChecks: data['sprintChecks'] && typeof data['sprintChecks'] === 'object' && !Array.isArray(data['sprintChecks']) ? data['sprintChecks'] : {},
  } as ProgressState;
}

function json(value: unknown): NonNullable<Json> {
  return JSON.parse(JSON.stringify(value)) as NonNullable<Json>;
}

function readLocalJson(key: string): Json {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '{}') as Json;
  } catch {
    return {};
  }
}

function loadLocalState(): State {
  return {
    profile: { ...DEFAULT_PROFILE, ...object(readLocalJson(PROFILE_KEY)) } as Profile,
    progress: normalizeProgress(readLocalJson(PROGRESS_KEY)),
    prefs: { ...DEFAULT_NOTIF_PREFS, ...object(readLocalJson(NOTIF_KEY)) } as NotifPrefs,
    userId: 'local-study-space',
    revision: 0,
  };
}

let initialization: Promise<State> | undefined;

async function initialize(): Promise<State> {
  if (!SUPABASE_CONFIGURED) {
    throw new Error('Your private study space is not configured.');
  }
  const sessionResult = await supabase.auth.getSession();
  const { error } = sessionResult;
  let session = sessionResult.data.session;
  if (error) throw error;
  if (!session) {
    const signed = await supabase.auth.signInAnonymously();
    if (signed.error) throw signed.error;
    session = signed.data.session;
  }
  if (!session) throw new Error('Your private study session could not be opened.');
  const userId = session.user.id;
  const result = await supabase.from('study_states').select('*').eq('user_id', userId).maybeSingle();
  if (result.error) throw result.error;
  if (result.data) {
    return {
      profile: { ...DEFAULT_PROFILE, ...object(result.data.profile) } as Profile,
      progress: normalizeProgress(result.data.progress),
      prefs: { ...DEFAULT_NOTIF_PREFS, ...object(result.data.notification_prefs) } as NotifPrefs,
      userId,
      revision: result.data.revision,
    };
  }
  const state: State = { ...loadLocalState(), userId, revision: 0 };
  const inserted = await supabase.from('study_states').insert({
    user_id: userId,
    profile: json(state.profile),
    progress: json(state.progress),
    notification_prefs: json(state.prefs),
  });
  if (inserted.error) throw inserted.error;
  return state;
}

export function StudyProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State | null>(null);
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const current = useRef<State | null>(null);
  const pending = useRef(false);
  const working = useRef(false);
  const version = useRef(0);

  const hydrate = () => {
    setError(false);
    initialization ??= initialize().catch((e) => {
      initialization = undefined;
      throw e;
    });
    initialization
      .then((s) => {
        current.current = s;
        store.setProfile(s.profile);
        store.setProgress(s.progress);
        saveNotifPrefs(s.prefs);
        setState(s);
      })
      .catch(() => setError(true));
  };

  useEffect(hydrate, []);

  const persist = async () => {
    if (!SUPABASE_CONFIGURED) {
      setSaveError(true);
      return;
    }
    if (working.current || !current.current) return;
    working.current = true;
    setSaving(true);
    setSaveError(false);
    try {
      while (pending.current && current.current) {
        pending.current = false;
        const snapshot: State = current.current;
        const sentVersion = version.current;
        const result = await supabase
          .from('study_states')
          .update({
            profile: json(snapshot.profile),
            progress: json(snapshot.progress),
            notification_prefs: json(snapshot.prefs),
            revision: snapshot.revision + 1,
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', snapshot.userId)
          .eq('revision', snapshot.revision)
          .select('revision')
          .single();
        if (result.error || !result.data) throw new Error('Save failed');
        current.current = { ...current.current, revision: result.data.revision };
        setState(current.current);
        if (sentVersion !== version.current) pending.current = true;
      }
    } catch {
      pending.current = true;
      setSaveError(true);
      toast.error('Progress has not synced. Keep this tab open and choose Retry save.');
    } finally {
      working.current = false;
      setSaving(false);
    }
  };

  const update = (patch: Partial<State>) => {
    if (!current.current) return;
    const previous = current.current;
    const next = { ...previous, ...patch };
    current.current = next;
    version.current += 1;
    setState(next);
    store.setProfile(next.profile);
    store.setProgress(next.progress);
    saveNotifPrefs(next.prefs);
    if (getLevel(next.progress.xp).number > getLevel(previous.progress.xp).number) {
      toast.success(`Level up! You're a ${getLevel(next.progress.xp).name}.`, {
        description: `Level ${getLevel(next.progress.xp).number} unlocked. Keep your sprint going!`,
      });
    }
    if (!SUPABASE_CONFIGURED) {
      setSaveError(true);
      return;
    }
    pending.current = true;
    void persist();
  };

  useEffect(() => {
    const protect = (e: BeforeUnloadEvent) => {
      if (pending.current || working.current) e.preventDefault();
    };
    window.addEventListener('beforeunload', protect);
    return () => window.removeEventListener('beforeunload', protect);
  }, []);

  if (error) {
    return (
      <div className="loading-screen">
        <h1>Your study space couldn’t connect</h1>
        <p>Check your connection, then try again. Your saved progress is safe.</p>
        <button className="btn-primary" onClick={hydrate}>
          Try again
        </button>
      </div>
    );
  }
  if (!state) {
    return (
      <div className="loading-screen">
        <div className="loading-orbit" />
        <p>Opening your private study space…</p>
      </div>
    );
  }

  return (
    <Context.Provider
      value={{
        ...state,
        saving,
        saveError,
        retrySave: () => {
          void persist();
        },
        saveProgress: (p) => update({ progress: p }),
        setProfile: (p) => update({ profile: p }),
        setPrefs: (p) => update({ prefs: p }),
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function useStudy() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error('StudyProvider is required');
  return ctx;
}
