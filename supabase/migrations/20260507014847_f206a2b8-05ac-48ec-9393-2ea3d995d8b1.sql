-- Rodada 4: rankings públicos e recompensas diárias

CREATE TABLE public.leaderboard_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  player_name text NOT NULL,
  net_worth bigint NOT NULL DEFAULT 0,
  level integer NOT NULL DEFAULT 1,
  title text,
  season integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, season)
);

ALTER TABLE public.leaderboard_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Leaderboard readable by everyone"
ON public.leaderboard_entries FOR SELECT
USING (true);

CREATE POLICY "Leaderboard insert by owner"
ON public.leaderboard_entries FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Leaderboard update by owner"
ON public.leaderboard_entries FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Leaderboard delete by owner"
ON public.leaderboard_entries FOR DELETE
USING (auth.uid() = user_id);

CREATE INDEX idx_leaderboard_season_networth ON public.leaderboard_entries (season, net_worth DESC);

CREATE TRIGGER update_leaderboard_updated_at
BEFORE UPDATE ON public.leaderboard_entries
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
