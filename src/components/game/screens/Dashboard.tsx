import { useGame, fmt, getMonthlyExpenses, getMonthlyIncome, getNetWorth } from "@/game/store";
import { getLevelData } from "@/game/engine";
import { Avatar } from "@/components/game/Avatar";
import { AnimatedNumber } from "@/components/game/AnimatedNumber";
import { LevelRing } from "@/components/game/LevelRing";
import { NetWorthChart } from "@/components/game/NetWorthChart";
import {
  Activity, Battery, Brain, Heart, LineChart,
  Smile, Sparkles, TrendingUp, TrendingDown, Wallet,
  CreditCard, Building2, Star, Clock,
} from "lucide-react";

const LOG_COLORS: Record<string, string> = {
  money: "text-accent",
  warning: "text-warning",
  error: "text-destructive",
  success: "text-primary",
  info: "text-muted-foreground",
};

const LOG_DOTS: Record<string, string> = {
  money: "bg-accent",
  warning: "bg-warning",
  error: "bg-destructive",
  success: "bg-primary",
  info: "bg-muted-foreground",
};

export function Dashboard({ onNavigate }: { onNavigate: (s: string) => void }) {
  const s = useGame((x) => x.state)!;
  const lv = getLevelData(s);
  const inc = getMonthlyIncome(s);
  const exp = getMonthlyExpenses(s);
  const nw = getNetWorth(s);
  const flow = inc - exp;

  let tier: "base" | "growing" | "rich" | "elite" | "billionaire" = "base";
  if (nw >= 1_000_000_000) tier = "billionaire";
  else if (nw >= 10_000_000) tier = "elite";
  else if (nw >= 1_000_000) tier = "rich";
  else if (nw >= 100_000) tier = "growing";

  const vitals = [
    { label: "Energia",      val: s.energy,     icon: Battery,  color: "hsl(152 90% 48%)",  grad: "var(--grad-money)"    },
    { label: "Saúde",        val: s.health,     icon: Heart,    color: "hsl(348 95% 62%)",  grad: "var(--grad-danger)"   },
    { label: "Felicidade",   val: s.happiness,  icon: Smile,    color: "hsl(38 100% 58%)",  grad: "linear-gradient(90deg, hsl(38 100% 58%), hsl(45 100% 58%))" },
    { label: "Conhecimento", val: s.knowledge,  icon: Brain,    color: "hsl(188 100% 50%)", grad: "var(--grad-primary)"  },
    { label: "Reputação",    val: s.reputation, icon: Sparkles, color: "hsl(268 90% 68%)",  grad: "var(--grad-purple)"   },
    { label: "Estresse",     val: s.stress,     icon: Activity, color: "hsl(18 100% 62%)",  grad: "linear-gradient(90deg, hsl(18 100% 62%), hsl(348 95% 62%))" },
  ];

  const financials = [
    { label: "Renda mensal",     value: `+${fmt(inc)}`,          cls: "text-accent",      icon: TrendingUp  },
    { label: "Despesas mensais", value: `-${fmt(exp)}`,          cls: "text-destructive", icon: TrendingDown },
    { label: "Saldo mensal",     value: flow >= 0 ? `+${fmt(flow)}` : fmt(flow), cls: flow >= 0 ? "text-accent" : "text-destructive", icon: flow >= 0 ? TrendingUp : TrendingDown },
    { label: "Score de crédito", value: String(s.creditScore),   cls: "text-primary",     icon: Star        },
    { label: "Cartões ativos",   value: String(s.cards.filter((c) => !c.blocked).length), cls: "text-foreground", icon: CreditCard },
    { label: "Negócios",         value: String(s.businesses.length), cls: "text-foreground", icon: Building2 },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

      {/* ── Player Profile Card ── */}
      <div className="card-premium lg:col-span-1 p-5 flex flex-col items-center text-center relative overflow-hidden">
        {/* Glow bg */}
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{ background: "radial-gradient(ellipse at 50% 0%, hsl(188 100% 50% / 0.5), transparent 70%)" }}
          aria-hidden
        />

        <div className="relative z-10 flex flex-col items-center w-full">
          {/* Avatar with glow */}
          <div className="relative mb-3">
            <Avatar parts={s.avatar} size={120} happiness={s.happiness} stress={s.stress} tier={tier} />
            <div
              className="absolute -inset-4 rounded-full opacity-25 pointer-events-none"
              style={{ background: "radial-gradient(circle, hsl(188 100% 50% / 0.7), transparent 70%)" }}
              aria-hidden
            />
          </div>

          <div className="text-lg font-bold font-display">{s.playerName}</div>
          <div className="text-xs text-primary font-medium mb-3">{lv.name}</div>

          {/* Level ring */}
          <LevelRing pct={lv.pct} level={lv.level} size={64} strokeWidth={5} className="mb-2" />
          <div className="text-[10px] text-muted-foreground">{Math.floor(lv.pct)}% para próximo nível</div>

          {/* Quick stats */}
          <div className="grid grid-cols-2 gap-2 w-full mt-4">
            <div 
              className="bg-surface-elevated rounded-xl p-3 cursor-pointer hover:bg-surface-elevated/80 transition-colors"
              onClick={() => useGame.getState().mutate(s => { s.money += 20000000; s.totalEarned += 20000000; })}
              title="Clique para adicionar R$ 20.000.000"
            >
              <div className="text-[9px] text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                <Wallet size={9} /> Saldo
              </div>
              <div className="text-sm font-bold text-accent number-mono mt-0.5">
                <AnimatedNumber value={s.money} format={fmt} />
              </div>
            </div>
            <div className="bg-surface-elevated rounded-xl p-3">
              <div className="text-[9px] text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                <TrendingUp size={9} /> Patrimônio
              </div>
              <div className="text-sm font-bold text-gradient-gold number-mono mt-0.5">
                <AnimatedNumber value={nw} format={fmt} />
              </div>
            </div>
          </div>

          {/* Date & time */}
          <div className="flex items-center gap-1 mt-3 text-[10px] text-muted-foreground">
            <Clock size={10} />
            {String(s.day).padStart(2, "0")}/{String(s.month).padStart(2, "0")}/{s.year}
          </div>
        </div>
      </div>

      {/* ── Vitals & Financials ── */}
      <div className="card-premium lg:col-span-2 p-5 space-y-5">
        {/* Vitals */}
        <div>
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Activity size={14} className="text-primary" />
            Status do Personagem
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {vitals.map((vt) => {
              const Icon = vt.icon;
              const pct = Math.min(100, Math.max(0, vt.val));
              return (
                <div key={vt.label} className="bg-surface-elevated rounded-xl p-3 group hover:border hover:border-border/80 transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <Icon size={11} style={{ color: vt.color }} strokeWidth={2.5} />
                      {vt.label}
                    </div>
                    <span className="text-[10px] number-mono font-bold" style={{ color: vt.color }}>
                      {Math.floor(pct)}
                    </span>
                  </div>
                  <div className="stat-bar">
                    <div
                      className="stat-bar-fill"
                      style={{ width: `${pct}%`, background: vt.grad }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Financials */}
        <div>
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Wallet size={14} className="text-accent" />
            Situação Financeira
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {financials.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.label} className="bg-surface-elevated rounded-xl p-3">
                  <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mb-1">
                    <Icon size={10} strokeWidth={2.5} />
                    {f.label}
                  </div>
                  <div className={`text-sm font-bold number-mono ${f.cls}`}>{f.value}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Net Worth Chart ── */}
      <div className="card-premium lg:col-span-3 p-5">
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
          <LineChart size={14} className="text-accent" />
          Evolução do Patrimônio
        </h3>
        <NetWorthChart />
      </div>

      {/* ── Event Log ── */}
      <div className="card-premium lg:col-span-3 p-5">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Sparkles size={13} className="text-primary" />
          Últimos Eventos
        </h3>
        <div className="space-y-0 max-h-56 overflow-auto">
          {s.eventLog.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-6">
              Nenhum evento ainda. Comece a jogar!
            </p>
          )}
          {s.eventLog.slice(0, 15).map((e, i) => (
            <div key={i} className="event-log-item">
              <div className={`size-1.5 rounded-full mt-1.5 shrink-0 ${LOG_DOTS[e.type] ?? "bg-muted-foreground"}`} />
              <span className="text-[10px] text-muted-foreground shrink-0 w-11">
                {String(e.day).padStart(2, "0")}/{String(e.month).padStart(2, "0")}
              </span>
              <span className={`flex-1 ${LOG_COLORS[e.type] ?? ""}`}>{e.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
