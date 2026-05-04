import { Card } from "@/components/ui/card";
import { useGame } from "@/game/store";
import { ACHIEVEMENTS } from "@/game/data";
import { CheckCircle2, Lock } from "lucide-react";

export function Achievements() {
  const s = useGame((x) => x.state)!;
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
      {ACHIEVEMENTS.map((a) => {
        const got = s.achievements.includes(a.id);
        return (
          <Card key={a.id} className={`surface-card p-4 ${got ? "border-primary/50" : "opacity-70"}`}>
            <div className="flex items-start gap-3">
              {got ? <CheckCircle2 className="size-5 text-primary" /> : <Lock className="size-5 text-muted-foreground" />}
              <div>
                <div className="font-medium">{a.name}</div>
                <div className="text-xs text-muted-foreground">{a.desc}</div>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
