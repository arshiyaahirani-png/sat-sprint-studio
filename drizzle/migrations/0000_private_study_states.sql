CREATE TABLE public.study_states (
 user_id uuid PRIMARY KEY,
 profile jsonb NOT NULL DEFAULT '{}'::jsonb,
 progress jsonb NOT NULL DEFAULT '{}'::jsonb,
 notification_prefs jsonb NOT NULL DEFAULT '{}'::jsonb,
 revision integer NOT NULL DEFAULT 0,
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.study_states TO authenticated;
GRANT ALL ON public.study_states TO service_role;
ALTER TABLE public.study_states ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Learners read own study state" ON public.study_states FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Learners create own study state" ON public.study_states FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Learners update own study state" ON public.study_states FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Learners delete own study state" ON public.study_states FOR DELETE TO authenticated USING (user_id = (select auth.uid()));