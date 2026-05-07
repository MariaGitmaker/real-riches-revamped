// Pop-up de tentações psicológicas. Usa setState do zustand via hooks.
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useGame, fmt } from "@/game/store";
import { maybeGenerateTemptation, type Temptation } from "@/game/systems/temptations";
import { nudge, ensureBehavior } from "@/game/systems/behavior";
import { spawnMoney } from "./MoneyParticles";
import { sound } from "@/game/sound";
import { toast } from "sonner";
import { AlertTriangle, Gift, Sparkles, X, Zap } from "lucide-react";

const ICONS: Record<Temptation["kind"], any> = {
  luxury: Gift, fomo: Zap, casino: Sparkles, daytrade: Zap, scam: AlertTriangle, guru: Sparkles,
};

const COLORS: Record<Temptation["kind"], string> = {
  luxury: "from-fuchsia-500/30 to-purple-500/10",
  fomo: "from-orange-500/30 to-red-500/10",
  casino: "from-yellow-500/30 to-amber-500/10",
  daytrade: "from-emerald-500/30 to-teal-500/10",
  scam: "from-red-500/40 to-rose-500/10",
  guru: "from-blue-500/30 to-indigo-500/10",
};

export function TemptationPopup() {
  const [t, setT] = useState<Temptation | null>(null);
  const mutate = useGame((x) => x.mutate);

  useEffect(() => {
    const tick = () => {
      if (t) return;
      const s = useGame.getState().state;
      if (!s) return;
      const cand = maybeGenerateTemptation(s);
      if (cand) {
        setT(cand);
        sound.click();
        mutate((st) => { st.lastTemptationAt = Date.now(); });
      }
    };
    const id = setInterval(tick, 9000);
    return () => clearInterval(id);
  }, [t, mutate]);

  if (!t) return null;

  const Icon = ICONS[t.kind];

  const onAccept = () => {
    mutate((s) => {
      ensureBehavior(s);
      if (s.money < t.cost) {
        return { toasts: [{ msg: "Saldo insuficiente para essa tentação.", type: "error" }] };
      }
      s.money -= t.cost;
      s.totalSpent += t.cost;
      s.bxImpulseBuys = (s.bxImpulseBuys ?? 0) + 1;
      nudge(s, "impulsivity", 4);
      nudge(s, "discipline", -3);

      switch (t.kind) {
        case "luxury": {
          nudge(s, "greed", 2);
          s.happiness = Math.min(100, s.happiness + 6);
          s.reputation = Math.min(100, s.reputation + 2);
          return { toasts: [{ msg: `Você comprou: ${t.title}`, type: "info" }] };
        }
        case "fomo": {
          nudge(s, "fearMissingOut", 5);
          const win = Math.random() < (t.successRate ?? 0.4);
          if (win) {
            s.money += (t.potentialGain ?? 0);
            s.totalEarned += (t.potentialGain ?? 0);
            return { toasts: [{ msg: `Lucrou ${fmt(t.potentialGain ?? 0)}!`, type: "success" }] };
          }
          return { toasts: [{ msg: "A janela fechou no prejuízo.", type: "error" }] };
        }
        case "casino": {
          nudge(s, "riskAppetite", 4);
          s.bxCasinoSpent = (s.bxCasinoSpent ?? 0) + t.cost;
          const win = Math.random() < (t.successRate ?? 0.35);
          if (win) {
            s.money += (t.potentialGain ?? 0);
            s.totalEarned += (t.potentialGain ?? 0);
            s.bxCasinoWon = (s.bxCasinoWon ?? 0) + (t.potentialGain ?? 0);
            return { toasts: [{ msg: `Você ganhou ${fmt(t.potentialGain ?? 0)} no cassino!`, type: "success" }] };
          }
          return { toasts: [{ msg: "A casa sempre vence...", type: "error" }] };
        }
        case "daytrade": {
          s.bxDayTrades = (s.bxDayTrades ?? 0) + 1;
          nudge(s, "riskAppetite", 3);
          const win = Math.random() < (t.successRate ?? 0.42);
          if (win) {
            s.money += (t.potentialGain ?? 0);
            s.totalEarned += (t.potentialGain ?? 0);
            return { toasts: [{ msg: `Day-trade lucrativo: +${fmt(t.potentialGain ?? 0)}`, type: "success" }] };
          }
          s.stress = Math.min(100, s.stress + 5);
          return { toasts: [{ msg: "Stop loss disparou. Prejuízo total.", type: "error" }] };
        }
        case "scam": {
          s.bxScamsHit = (s.bxScamsHit ?? 0) + 1;
          const win = Math.random() < (t.successRate ?? 0.05);
          if (win) {
            const g = (t.potentialGain ?? 0);
            s.money += g; s.totalEarned += g;
            return { toasts: [{ msg: `Inacreditável: o golpe pagou ${fmt(g)}.`, type: "success" }] };
          }
          s.reputation = Math.max(0, s.reputation - 3);
          s.stress = Math.min(100, s.stress + 8);
          return { toasts: [{ msg: "Era golpe. Você perdeu o dinheiro.", type: "error" }] };
        }
        case "guru": {
          const ok = Math.random() < (t.successRate ?? 0.3);
          if (ok) {
            s.knowledge = Math.min(100, s.knowledge + 3);
            return { toasts: [{ msg: "Aprendeu algo útil. +3 conhecimento.", type: "success" }] };
          }
          return { toasts: [{ msg: "Era só motivação reciclada.", type: "warning" }] };
        }
      }
    });
    spawnMoney(-t.cost);
    setT(null);
  };

  const onReject = () => {
    mutate((s) => {
      ensureBehavior(s);
      s.bxRejectedTemptations = (s.bxRejectedTemptations ?? 0) + 1;
      nudge(s, "discipline", 3);
      nudge(s, "impulsivity", -2);
      nudge(s, "fearMissingOut", -1);
    });
    toast("Você resistiu. +Disciplina");
    setT(null);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <Card className={`relative w-full max-w-md surface-card border-primary/40 overflow-hidden bg-gradient-to-br ${COLORS[t.kind]}`}>
        <button onClick={onReject} aria-label="Fechar" className="absolute top-2 right-2 text-muted-foreground hover:text-foreground p-1">
          <X className="size-4" />
        </button>
        <div className="p-5">
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-primary mb-2">
            <Icon className="size-3.5" />
            {labelOf(t.kind)}
          </div>
          <h3 className="text-lg font-bold mb-1">{t.title}</h3>
          <p className="text-sm text-muted-foreground mb-4">{t.pitch}</p>
          {t.potentialGain !== undefined && t.potentialGain > 0 && (
            <div className="text-xs text-accent mb-3">Possível retorno: {fmt(t.potentialGain)}</div>
          )}
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={onReject}>Recusar</Button>
            <Button className="flex-1" onClick={onAccept}>{t.cta}</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

function labelOf(k: Temptation["kind"]) {
  switch (k) {
    case "luxury": return "Tentação de luxo";
    case "fomo": return "Oportunidade FOMO";
    case "casino": return "Cassino";
    case "daytrade": return "Day-trade impulsivo";
    case "scam": return "Oferta suspeita";
    case "guru": return "Guru financeiro";
  }
}
