import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useGame, fmt, getMonthlyExpenses, getMonthlyIncome, getNetWorth } from "@/game/store";
import { fmtShort, getLevelData } from "@/game/engine";
import { LiveNumber } from "@/components/game/premium/LiveNumber";
import { NewsTicker } from "@/components/game/premium/NewsTicker";
import { PulseCard } from "@/components/game/premium/PulseCard";
import { BehaviorPanel } from "@/components/game/premium/BehaviorPanel";
import { spawnMoney } from "@/components/game/premium/MoneyParticles";
import { activateBoost, claimDailyStreak, clickWork, collectIdle, passiveIncomePerHour, startIdleLoop, stopIdleLoop } from "@/game/systems/idle";
import { sound } from "@/game/sound";
import { Briefcase, Coins, Flame, Gift, PieChart, Rocket, ShoppingBag, Sparkles, TrendingUp, Wallet, Zap } from "lucide-react";
import { toast } from "sonner";

export function Hub({ onNavigate }: { onNavigate: (s: string) => void }) {
  const s = useGame((x) => x.state)!;
  const [tickRefresh, setTickRefresh] = useState(0);
  useEffect(() => {
    startIdleLoop();
    const id = setInterval(() => setTickRefresh((n) => n + 1), 1000);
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

  const onClickWork = (e: React.MouseEvent) => {
    const r = clickWork(baseClick);
    spawnMoney(r.gained, e.clientX, e.clientY);
    sound.coin();
  };

  const onCollectIdle = () => {
    const got = collectIdle();
    if (got > 0) {
      spawnMoney(got);
      sound.success();
      toast.success(`Coletado ${fmt(got)} de renda passiva`);
    } else toast("Sem renda acumulada ainda.");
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

  return (
    <div className="space-y-4">
      <NewsTicker />

      {/* HUD principal */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPI icon={Wallet} label="Patrimônio" valueNode={<LiveNumber value={getNetWorth(s)} format={fmtShort} className="text-gradient-gold" />} />
        <KPI icon={Coins} label="Saldo" valueNode={<LiveNumber value={s.money} format={fmt} className="text-accent" />} />
        <KPI icon={TrendingUp} label="Renda / hora" valueNode={<LiveNumber value={passive} format={fmt} className="text-primary" />} />
        <KPI icon={Sparkles} label="Score" valueNode={<LiveNumber value={s.creditScore} format={(n) => String(n)} className="text-purple-400" />} />
      </div>

      {/* Centro de comando */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="surface-card p-6 lg:col-span-2 flex flex-col items-center text-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-30 pointer-events-none" style={{ background: "var(--grad-hero)" }} />
          <div className="relative z-10 w-full">
            <div className="text-xs text-muted-foreground uppercase tracking-widest">Centro de Comando</div>
            <h2 className="text-2xl font-bold mt-1">Trabalhe e construa seu império</h2>

            <div className="mt-6 flex flex-col items-center gap-3">
              <button
                onClick={onClickWork}
                className="relative size-44 rounded-full font-bold text-xl text-primary-foreground active:scale-95 transition-transform hover:shadow-[0_0_60px_hsl(var(--primary)/0.7)]"
                style={{ background: "var(--grad-primary)", boxShadow: "var(--shadow-glow)" }}
              >
                <Coins className="absolute inset-0 m-auto size-12 opacity-90" />
                <span className="absolute bottom-7 left-0 right-0 text-sm">+{fmt(Math.floor(baseClick * mult))}</span>
              </button>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Flame className="size-3 text-warning" /> Combo {combo}× </span>
                <span>Multiplicador: <b className="text-accent number-mono">{mult.toFixed(2)}x</b></span>
                {boostActive && <span className="text-primary animate-pulse">⚡ Boost {boostRemaining}s</span>}
              </div>
              <div className="w-64">
                <Progress value={Math.min(100, combo * 2)} />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-6">
              <Button size="sm" variant="outline" onClick={onCollectIdle}>
                <Gift className="size-3" /> Coletar {idleAmt > 0 ? fmtShort(idleAmt) : ""}
              </Button>
              <Button size="sm" variant="outline" onClick={onClaimDaily}>
                <Sparkles className="size-3" /> Daily {s.streakDays ? `(${s.streakDays})` : ""}
              </Button>
              <Button size="sm" variant="default" onClick={onBoost} disabled={boostActive}>
                <Rocket className="size-3" /> Boost ×3
              </Button>
            </div>
          </div>
        </Card>

        {/* Painel lateral */}
        <div className="space-y-3">
          <Card className="surface-card p-4">
            <div className="text-xs text-muted-foreground">Nível {lv.level} · {lv.name}</div>
            <Progress value={lv.pct} className="mt-2" />
            <div className="text-xs text-muted-foreground mt-1">{Math.floor(lv.pct)}% para o próximo</div>
            <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
              <Mini label="Renda/mês" value={`+${fmtShort(inc)}`} cls="text-accent" />
              <Mini label="Despesas" value={`-${fmtShort(exp)}`} cls="text-destructive" />
              <Mini label="Saldo/mês" value={fmtShort(inc - exp)} cls={inc - exp >= 0 ? "text-accent" : "text-destructive"} />
              <Mini label="Streak" value={`${s.streakDays ?? 0}d`} cls="text-warning" />
            </div>
          </Card>

          <BehaviorPanel />

          <PulseCard onClick={() => onNavigate("investments")}>
            <div className="flex items-center gap-2 text-xs text-primary mb-1"><Zap className="size-3" /> OPORTUNIDADE</div>
            <div className="font-semibold">Mercado em alta</div>
            <div className="text-xs text-muted-foreground">Aproveite a janela e diversifique sua carteira.</div>
          </PulseCard>

          <Card className="surface-card p-3 text-xs">
            <div className="font-semibold mb-2 flex items-center gap-1"><PieChart className="size-3 text-accent" /> Atalhos</div>
            <div className="grid grid-cols-2 gap-2">
              <Shortcut label="Carreira" icon={Briefcase} onClick={() => onNavigate("career")} />
              <Shortcut label="Investir" icon={PieChart} onClick={() => onNavigate("investments")} />
              <Shortcut label="Loja" icon={ShoppingBag} onClick={() => onNavigate("shop")} />
              <Shortcut label="Banco" icon={Wallet} onClick={() => onNavigate("bank")} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function KPI({ icon: Icon, label, valueNode }: { icon: any; label: string; valueNode: React.ReactNode }) {
  return (
    <Card className="surface-card p-3">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground flex items-center gap-1"><Icon className="size-3" /> {label}</div>
      <div className="text-lg font-bold number-mono mt-1">{valueNode}</div>
    </Card>
  );
}

function Mini({ label, value, cls }: { label: string; value: string; cls?: string }) {
  return (
    <div className="surface-card p-2">
      <div className="text-[10px] text-muted-foreground">{label}</div>
      <div className={`number-mono font-bold ${cls ?? ""}`}>{value}</div>
    </div>
  );
}

function Shortcut({ label, icon: Icon, onClick }: { label: string; icon: any; onClick: () => void }) {
  return (
    <button onClick={onClick} className="surface-card p-2 hover-glow flex items-center gap-2">
      <Icon className="size-3.5 text-primary" /> <span>{label}</span>
    </button>
  );
}
