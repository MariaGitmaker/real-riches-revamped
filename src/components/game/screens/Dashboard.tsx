import { useGame, fmt, getMonthlyExpenses, getMonthlyIncome, getNetWorth } from "@/game/store";
import { getLevelData } from "@/game/engine";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/game/Avatar";
import { Progress } from "@/components/ui/progress";
import { NetWorthChart } from "@/components/game/NetWorthChart";
import { Activity, Battery, Brain, Heart, LineChart, Smile, Sparkles, TrendingUp, Wallet } from "lucide-react";

export function Dashboard({ onNavigate }: { onNavigate: (s: string) => void }) {
  const s = useGame((x) => x.state)!;
  const lv = getLevelData(s);
  const inc = getMonthlyIncome(s);
  const exp = getMonthlyExpenses(s);
  const stats = [
    { label: "Energia", val: s.energy, icon: Battery, color: "text-accent" },
    { label: "Saúde", val: s.health, icon: Heart, color: "text-destructive" },
    { label: "Felicidade", val: s.happiness, icon: Smile, color: "text-warning" },
    { label: "Conhecimento", val: s.knowledge, icon: Brain, color: "text-primary" },
    { label: "Reputação", val: s.reputation, icon: Sparkles, color: "text-purple-400" },
    { label: "Estresse", val: s.stress, icon: Activity, color: "text-destructive" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card className="surface-card p-5 lg:col-span-1 flex flex-col items-center text-center">
        <Avatar parts={s.avatar} size={140} />
        <div className="mt-3 text-lg font-bold">{s.playerName}</div>
        <div className="text-xs text-primary uppercase tracking-wider">Nv {lv.level} · {lv.name}</div>
        <div className="w-full mt-3">
          <Progress value={lv.pct} />
          <div className="text-xs text-muted-foreground mt-1">{Math.floor(lv.pct)}% para próximo nível</div>
        </div>
        <div className="grid grid-cols-2 gap-2 w-full mt-4 text-xs">
          <div className="surface-card p-2"><Wallet className="size-3 inline mr-1" /> {fmt(s.money)}</div>
          <div className="surface-card p-2"><TrendingUp className="size-3 inline mr-1" /> {fmt(getNetWorth(s))}</div>
        </div>
      </Card>

      <Card className="surface-card p-5 lg:col-span-2">
        <h3 className="font-semibold mb-3 flex items-center gap-2"><Activity className="size-4 text-primary" /> Status do personagem</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {stats.map((st) => (
            <div key={st.label} className="surface-card p-3">
              <div className="flex items-center gap-2 mb-1 text-xs text-muted-foreground">
                <st.icon className={`size-3.5 ${st.color}`} /> {st.label}
              </div>
              <Progress value={st.val} />
              <div className="text-xs mt-1 number-mono">{Math.floor(st.val)}/100</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">
          <Stat label="Renda mensal" value={`+${fmt(inc)}`} className="text-accent" />
          <Stat label="Despesas mensais" value={`-${fmt(exp)}`} className="text-destructive" />
          <Stat label="Saldo mensal" value={fmt(inc - exp)} className={inc - exp >= 0 ? "text-accent" : "text-destructive"} />
          <Stat label="Score de crédito" value={`${s.creditScore}`} className="text-primary" />
          <Stat label="Cartões ativos" value={`${s.cards.filter((c) => !c.blocked).length}`} />
          <Stat label="Negócios" value={`${s.businesses.length}`} />
        </div>
      </Card>

      <Card className="surface-card p-5 lg:col-span-3">
        <h3 className="font-semibold mb-3 flex items-center gap-2"><LineChart className="size-4 text-accent" /> Evolução do patrimônio</h3>
        <NetWorthChart />
      </Card>

      <Card className="surface-card p-5 lg:col-span-3">
        <h3 className="font-semibold mb-3">Últimos eventos</h3>
        <div className="space-y-1 max-h-60 overflow-auto">
          {s.eventLog.length === 0 && <p className="text-sm text-muted-foreground">Nenhum evento ainda. Comece a jogar!</p>}
          {s.eventLog.slice(0, 12).map((e, i) => (
            <div key={i} className="text-sm flex items-center gap-2 py-1 border-b border-border/30 last:border-0">
              <span className="text-xs text-muted-foreground w-12">{String(e.day).padStart(2, "0")}/{String(e.month).padStart(2, "0")}</span>
              <span className={
                e.type === "money" ? "text-accent" :
                e.type === "warning" ? "text-warning" :
                e.type === "error" ? "text-destructive" :
                e.type === "success" ? "text-primary" : ""
              }>{e.text}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Stat({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className="surface-card p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={`text-base font-bold number-mono ${className ?? ""}`}>{value}</div>
    </div>
  );
}
