import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { useGame } from "@/game/store";
import { fetchLeaderboard, pushLeaderboard, type LeaderboardRow } from "@/game/systems/leaderboard";
import { fmtShort } from "@/game/engine";
import { Crown, Medal, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Leaderboard() {
  const s = useGame((x) => x.state)!;
  const userId = useGame((x) => x.userId);
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    setLoading(true);
    if (userId) await pushLeaderboard(userId, s);
    setRows(await fetchLeaderboard(50));
    setLoading(false);
  };
  useEffect(() => { refresh(); /* eslint-disable-next-line */ }, []);

  return (
    <Card className="surface-card p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Trophy className="size-4 text-warning" />
          <h3 className="font-bold">Ranking — Temporada 1</h3>
        </div>
        <Button size="sm" variant="outline" onClick={refresh} disabled={loading}>Atualizar</Button>
      </div>
      <div className="space-y-1.5 max-h-[420px] overflow-y-auto">
        {rows.map((r, i) => {
          const me = r.user_id === userId;
          return (
            <div key={r.id} className={`flex items-center gap-3 p-2 rounded-md ${me ? "border border-primary/50 bg-primary/5" : "surface-card"}`}>
              <span className="w-7 text-center text-xs font-bold text-muted-foreground">
                {i === 0 ? <Crown className="size-4 text-warning inline" /> : i < 3 ? <Medal className="size-4 text-accent inline" /> : `#${i + 1}`}
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold truncate">{r.player_name} {me && <span className="text-xs text-primary">(você)</span>}</div>
                <div className="text-[11px] text-muted-foreground truncate">Nv {r.level} · {r.title ?? ""}</div>
              </div>
              <div className="text-sm font-bold text-gradient-gold number-mono">{fmtShort(r.net_worth)}</div>
            </div>
          );
        })}
        {!rows.length && <div className="text-xs text-muted-foreground text-center py-6">Nenhum dado ainda.</div>}
      </div>
    </Card>
  );
}
