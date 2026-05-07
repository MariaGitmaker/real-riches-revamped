// Painel/Badge do perfil comportamental + evento global ativo.
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useGame } from "@/game/store";
import { profileTag } from "@/game/systems/behavior";
import { Brain, Globe2 } from "lucide-react";

export function BehaviorPanel() {
  const s = useGame((x) => x.state)!;
  const b = s.behavior ?? { impulsivity: 20, greed: 20, discipline: 50, fearMissingOut: 20, riskAppetite: 30 };
  const tag = profileTag(s);
  const ev = s.activeGlobalEvent;

  return (
    <Card className="surface-card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-xs uppercase tracking-widest text-muted-foreground flex items-center gap-1">
          <Brain className="size-3" /> Perfil Psicológico
        </div>
        <span className={`text-xs font-semibold ${tag.color}`}>{tag.label}</span>
      </div>
      <Bar label="Disciplina" value={b.discipline} good />
      <Bar label="Impulsividade" value={b.impulsivity} />
      <Bar label="Ganância" value={b.greed} />
      <Bar label="FOMO" value={b.fearMissingOut} />
      <Bar label="Apetite a risco" value={b.riskAppetite} />

      {ev && (
        <div className="mt-2 p-2 rounded-md border border-primary/30 bg-primary/5">
          <div className="flex items-center gap-1 text-xs text-primary"><Globe2 className="size-3" /> Evento global ativo</div>
          <div className="text-sm font-semibold mt-1">{ev.name}</div>
          <div className="text-[11px] text-muted-foreground">{ev.effect}</div>
          <div className="text-[10px] text-muted-foreground mt-1">Termina em {ev.daysLeft} dia(s)</div>
        </div>
      )}
    </Card>
  );
}

function Bar({ label, value, good }: { label: string; value: number; good?: boolean }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[11px] mb-0.5">
        <span className="text-muted-foreground">{label}</span>
        <span className={good ? "text-accent" : value > 60 ? "text-destructive" : "text-foreground"}>{Math.round(value)}</span>
      </div>
      <Progress value={value} />
    </div>
  );
}
