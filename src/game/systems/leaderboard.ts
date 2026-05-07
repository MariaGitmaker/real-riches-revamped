// Sincroniza entrada do jogador no ranking público da temporada atual.
import { supabase } from "@/integrations/supabase/client";
import type { GameState } from "@/game/types";
import { getNetWorth, getLevelData } from "@/game/engine";

export const CURRENT_SEASON = 1;

export async function pushLeaderboard(userId: string, s: GameState) {
  const lv = getLevelData(s);
  await supabase.from("leaderboard_entries").upsert({
    user_id: userId,
    player_name: s.playerName,
    net_worth: getNetWorth(s),
    level: lv.level,
    title: lv.name,
    season: CURRENT_SEASON,
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id,season" });
}

export interface LeaderboardRow {
  id: string;
  user_id: string;
  player_name: string;
  net_worth: number;
  level: number;
  title: string | null;
  season: number;
}

export async function fetchLeaderboard(limit = 50): Promise<LeaderboardRow[]> {
  const { data } = await supabase
    .from("leaderboard_entries")
    .select("id,user_id,player_name,net_worth,level,title,season")
    .eq("season", CURRENT_SEASON)
    .order("net_worth", { ascending: false })
    .limit(limit);
  return (data ?? []) as LeaderboardRow[];
}
