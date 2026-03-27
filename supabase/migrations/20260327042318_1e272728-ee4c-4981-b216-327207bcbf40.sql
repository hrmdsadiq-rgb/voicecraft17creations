
CREATE TABLE public.speech_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  text text NOT NULL,
  voice text NOT NULL,
  speed numeric NOT NULL DEFAULT 1.0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.speech_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own history"
  ON public.speech_history FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own history"
  ON public.speech_history FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own history"
  ON public.speech_history FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
