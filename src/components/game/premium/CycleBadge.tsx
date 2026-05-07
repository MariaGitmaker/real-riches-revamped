import { useGame } from "@/game/store";
import { CYCLE_LABEL } from "@/game/systems/cycle";
import { Activity } from "lucide-react";

export function CycleBadge() {
  const cycle = useGame((s) => s.state?.economyCycle ?? "normal");
  const info = CYCLE_LABEL[cycle as keyof typeof CYCLE_LABEL] ?? CYCLE_LABEL.normal;
  return (
    <div className="surface-card px-3 py-1.5 inline-flex items-center gap-2 text-xs">
      <Activity className={`size-3 ${info.color}`} />
      <span className="text-muted-foreground">Ciclo:</span>
      <span className={`font-bold ${info.color}`}>{info.label}</span>
    </div>
  );
}
