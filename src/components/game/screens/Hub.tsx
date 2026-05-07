import { useEffect, useState } from "react";
import { useGame, fmt, getMonthlyExpenses, getMonthlyIncome, getNetWorth } from "@/game/store";
import { fmtShort, getLevelData } from "@/game/engine";
import { AnimatedNumber } from "@/components/game/AnimatedNumber";
import { StatCard } from "@/components/game/StatCard";
import { LiveNumber } from "@/components/game/premium/LiveNumber";
import { NewsTicker } from "@/components/game/premium/NewsTicker";
import { BehaviorPanel } from "@/components/game/premium/BehaviorPanel";
import { spawnMoney } from "@/components/game/premium/MoneyParticles";
import {
  activateBoost, claimDailyStreak, clickWork, collectIdle,
  passiveIncomePerHour, startIdleLoop, stopIdleLoop,
} from "@/game/systems/idle";
import { sound } from "@/game/sound";
import { Progress } from "@/components/ui/progress";
import {
  Briefcase, Coins, Flame, Gift, PieChart, Rocket,
  ShoppingBag, Sparkles, TrendingUp, Wallet, Zap,
  ChevronRight, Clock, Star,
} from "lucide-react";
import { toast } from "sonner";

export function Hub({ onNavigate }: { onNavigate: (s: string) => void }) {
  const s = useGame((x) => x.state)!;
  const [, setTick] = useState(0);

  useEffect(() => {
    startIdleLoop();
    const id = setInterval(() => setTick((n) => n + 1), 1000);
    return () => { stopIdleLoop(); clearInterval(id); };
  }, []);

  const inc = getMonthlyIncome(s);
  const exp = getMonthlyExpenses(s);
  const lv = getLevelData(s);
  const passive = passiveIncomePerHour();
  const idleAmt = Math.floor(s.idleAccumulated ?? 0);
  const combo = s.comboCount ?? 0;
  const mult = s.comboMultiplier ?? 1;
  const boostActive = (s.boostUntil ?? 0) > Date.now();
  const boostRemaining = boostActive ? Math.ceil(((s.boostUntil ?? 0) - Date.now()) / 1000) : 0;
  const baseClick = Math.max(2, Math.floor(5 + s.level * 2 + s.knowledge / 5));
  const gain = Math.floor(baseClick * mult);

  const onClickWork = (e: React.MouseEvent) => {
    const r = clickWork(baseClick);
    spawnMoney(r.gained, e.clientX, e.clientY);
    sound.coin();
  };

  const onCollectIdle = () => {
    const got = collectIdle();
    if (got > 0) { spawnMoney(got); sound.success(); toast.success(`Coletado ${fmt(got)} de renda passiva`); }
    else toast("Sem renda acumulada ainda.");
  };

  const onClaimDaily = () => {
    const r = claimDailyStreak();
    if (!r) return toast("Volte amanhã (avance o tempo) para resgatar.");
    spawnMoney(r.reward);
    sound.levelUp?.();
    toast.success(`Streak ${r.streak} dia(s)! +${fmt(r.reward)}`);
  };

  const onBoost = () => {
    activateBoost(30, 3);
    sound.success();
    toast.success("Boost ×3 ativado por 30s!");
  };

  const SHORTCUTS = [
    { label: "Carreira",   icon: Briefcase, screen: "career",      color: "hsl(188 100% 50%)" },
    { label: "Investir",   icon: PieChart,  screen: "investments", color: "hsl(152 90% 48%)" },
    { label: "Loja",       icon: ShoppingBag, screen: "shop",      color: "hsl(268 90% 68%)" },
    { label: "Banco",      icon: Wallet,    screen: "bank",         color: "hsl(45 100% 58%)"  },
    { label: "Imóveis",    icon: TrendingUp, screen: "properties", color: "hsl(18 100% 62%)"  },
    { label: "Luxo",       icon: Star,      screen: "luxury",       color: "hsl(320 95% 62%)"  },
  ];

  return (
    <div className="space-y-4">
      {/* News ticker */}
      <NewsTicker />

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard
          label="Patrimônio"
          value={<AnimatedNumber value={getNetWorth(s)} format={fmtShort} className="text-gradient-gold" />}
          icon={Wallet}
          accentColor="hsl(45 100% 58%)"
          gradientVar="var(--grad-gold)"
        />
        <StatCard
          label="Saldo"
          value={<AnimatedNumber value={s.money} format={fmt} className="text-accent" />}
          icon={Coins}
          accentColor="hsl(152 90% 48%)"
          gradientVar="var(--grad-money)"
        />
        <StatCard
          label="Renda / hora"
          value={<LiveNumber value={passive} format={fmt} className="text-primary" />}
          icon={TrendingUp}
          accentColor="hsl(188 100% 50%)"
          gradientVar="var(--grad-primary)"
        />
        <StatCard
          label="Score"
          value={<LiveNumber value={s.creditScore} format={(n) => String(Math.floor(n))} className="text-purple-DEFAULT" />}
          icon={Sparkles}
          accentColor="hsl(268 90% 68%)"
          gradientVar="var(--grad-purple)"
        />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* ── Work Button Card ── */}
        <div
          className="lg:col-span-2 card-premium p-6 flex flex-col items-center text-center relative overflow-hidden"
          style={{ minHeight: 380 }}
        >
          {/* Ambient glow */}
          <div
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{ background: "var(--grad-hero)" }}
            aria-hidden
          />

          <div className="relative z-10 w-full flex flex-col items-center">
            <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1">Centro de Comando</div>
            <h2 className="text-2xl font-black font-display">Trabalhe & Cresça</h2>

            {/* THE WORK BUTTON */}
            <div className="mt-8 mb-6 relative">
              {/* Outer rings */}
              <div
                className="absolute inset-0 rounded-full opacity-20 animate-pulse"
                style={{ background: "var(--grad-primary)", transform: "scale(1.3)" }}
                aria-hidden
              />
              <div
                className="absolute inset-0 rounded-full opacity-10"
                style={{ background: "var(--grad-primary)", transform: "scale(1.6)" }}
                aria-hidden
              />

              <button
                id="btn-trabalhar"
                onClick={onClickWork}
                className="work-button relative size-48 rounded-full font-bold text-xl text-primary-foreground select-none"
                style={{
                  background: "var(--grad-primary)",
                  boxShadow: "var(--shadow-glow), 0 8px 40px hsl(0 0% 0% / 0.5)",
                  animation: boostActive ? "work-pulse 1s ease-in-out infinite" : "work-pulse 2.5s ease-in-out infinite",
                }}
                aria-label={`Trabalhar e ganhar ${fmt(gain)}`}
              >
                <Coins
                  className="absolute inset-0 m-auto opacity-80"
                  size={52}
                  strokeWidth={1.5}
                />
                <span className="absolute bottom-8 left-0 right-0 text-base font-black">
                  +{fmt(gain)}
                </span>
                {boostActive && (
                  <span className="absolute top-8 left-0 right-0 text-xs font-bold animate-pulse">
                    ⚡ {boostRemaining}s
                  </span>
                )}
              </button>
            </div>

            {/* Combo display */}
            <div className="flex items-center gap-4 text-xs mb-3 text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Flame size={13} className={combo > 10 ? "text-warning animate-bounce-subtle" : "text-muted-foreground"} />
                Combo <b className={`${combo > 0 ? "text-warning" : ""}`}>{combo}×</b>
              </span>
              <span>
                Mult: <b className="text-accent number-mono">{mult.toFixed(2)}×</b>
              </span>
            </div>

            {/* Combo bar */}
            <div className="w-72 h-2 bg-surface-elevated rounded-full overflow-hidden mb-4">
              <div
                className="combo-bar-fill h-full rounded-full"
                style={{ width: `${Math.min(100, combo * 2)}%` }}
              />
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-3 gap-2 w-full max-w-xs">
              <button
                id="btn-coletar-idle"
                onClick={onCollectIdle}
                className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold border transition-all hover:border-accent/50 hover:-translate-y-0.5 ${idleAmt > 0 ? "border-accent/40 text-accent bg-accent/5" : "border-border text-muted-foreground"}`}
              >
                <Gift size={12} />
                {idleAmt > 0 ? fmtShort(idleAmt) : "Coletar"}
              </button>
              <button
                id="btn-daily-streak"
                onClick={onClaimDaily}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold border border-border text-muted-foreground hover:border-warning/50 hover:text-warning hover:-translate-y-0.5 transition-all"
              >
                <Sparkles size={12} />
                Daily {s.streakDays ? `(${s.streakDays})` : ""}
              </button>
              <button
                id="btn-boost"
                onClick={onBoost}
                disabled={boostActive}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold text-primary-foreground transition-all hover:opacity-90 hover:-translate-y-0.5 disabled:opacity-40 disabled:translate-y-0 disabled:cursor-not-allowed"
                style={{ background: "var(--grad-primary)" }}
              >
                <Rocket size={12} />
                Boost ×3
              </button>
            </div>
          </div>
        </div>

        {/* ── Side Panel ── */}
        <div className="space-y-3">
          {/* Level & Financial flow */}
          <div className="card-premium p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Nível {lv.level}</div>
                <div className="text-sm font-bold font-display text-gradient-primary">{lv.name}</div>
              </div>
              <div className="text-[10px] text-muted-foreground">{Math.floor(lv.pct)}%</div>
            </div>
            <div className="h-1.5 bg-surface-elevated rounded-full overflow-hidden mb-4">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${lv.pct}%`, background: "var(--grad-primary)" }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { l: "Renda/mês",   v: `+${fmtShort(inc)}`,   c: "text-accent" },
                { l: "Despesas",    v: `-${fmtShort(exp)}`,   c: "text-destructive" },
                { l: "Saldo/mês",   v: fmtShort(inc - exp),   c: inc - exp >= 0 ? "text-accent" : "text-destructive" },
                { l: "Streak",      v: `${s.streakDays ?? 0}d`, c: "text-warning" },
              ].map((item) => (
                <div key={item.l} className="bg-surface-elevated rounded-lg p-2">
                  <div className="text-[9px] text-muted-foreground">{item.l}</div>
                  <div className={`text-xs font-bold number-mono ${item.c}`}>{item.v}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Behavior panel */}
          <BehaviorPanel />

          {/* Shortcuts grid */}
          <div className="card-premium p-3">
            <div className="flex items-center gap-1.5 mb-2.5 text-xs font-semibold text-foreground/80">
              <Zap size={12} className="text-primary" />
              Atalhos Rápidos
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {SHORTCUTS.map((sc) => {
                const Icon = sc.icon;
                return (
                  <button
                    key={sc.screen}
                    onClick={() => onNavigate(sc.screen)}
                    className="flex items-center gap-2 p-2 rounded-lg border border-border/50 hover:border-border text-left group hover:bg-surface-elevated transition-all"
                  >
                    <span
                      className="size-6 rounded-md flex items-center justify-center shrink-0 transition-transform group-hover:scale-110"
                      style={{ background: `${sc.color}18` }}
                    >
                      <Icon size={11} style={{ color: sc.color }} strokeWidth={2.5} />
                    </span>
                    <span className="text-[10px] text-muted-foreground group-hover:text-foreground transition-colors">{sc.label}</span>
                    <ChevronRight size={9} className="ml-auto text-muted-foreground/50 group-hover:text-muted-foreground" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Idle clock */}
          {passive > 0 && (
            <div className="card-premium p-3 border border-primary/10">
              <div className="flex items-center gap-2 text-xs">
                <Clock size={12} className="text-primary" />
                <span className="text-muted-foreground">Renda passiva ativa</span>
                <span className="ml-auto text-primary font-bold number-mono">+{fmt(passive)}/h</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Event log */}
      {s.eventLog.length > 0 && (
        <div className="card-premium p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Sparkles size={13} className="text-primary" />
            Atividade Recente
          </h3>
          <div className="space-y-0 max-h-40 overflow-auto">
            {s.eventLog.slice(0, 8).map((e, i) => (
              <div key={i} className="event-log-item">
                <span className="text-[10px] text-muted-foreground shrink-0 w-10">
                  {String(e.day).padStart(2, "0")}/{String(e.month).padStart(2, "0")}
                </span>
                <span
                  className={`flex-1 leading-snug ${
                    e.type === "money"   ? "text-accent"      :
                    e.type === "warning" ? "text-warning"     :
                    e.type === "error"   ? "text-destructive" :
                    e.type === "success" ? "text-primary"     : "text-foreground/80"
                  }`}
                >
                  {e.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
