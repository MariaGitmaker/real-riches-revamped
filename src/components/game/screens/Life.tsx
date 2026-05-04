import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useGame, fmt } from "@/game/store";
import { LIFE_ACTIONS } from "@/game/data";

export function Life() {
  const s = useGame((x) => x.state)!;
  const doAction = useGame((x) => x.doLifeAction);
  const [pay, setPay] = useState<Record<string, string>>({});
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {LIFE_ACTIONS.map((a) => {
        const payment = pay[a.id] ?? "money";
        return (
          <Card key={a.id} className="surface-card p-3 hover-glow">
            <div className="flex justify-between">
              <div>
                <div className="font-medium">{a.name}</div>
                <div className="text-xs text-muted-foreground">
                  {a.energy >= 0 ? `+${a.energy}` : a.energy} energia · {a.happy >= 0 ? `+${a.happy}` : a.happy} felicidade · {a.health >= 0 ? `+${a.health}` : a.health} saúde
                </div>
              </div>
              <div className="text-right text-sm number-mono">{a.cost > 0 ? fmt(a.cost) : "Grátis"}</div>
            </div>
            <div className="flex gap-2 mt-2">
              {a.cost > 0 && (
                <Select value={payment} onValueChange={(v) => setPay((p) => ({ ...p, [a.id]: v }))}>
                  <SelectTrigger className="w-32 h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="money">Dinheiro</SelectItem>
                    {s.cards.filter((c) => !c.blocked).map((c) => (
                      <SelectItem key={c.id} value={c.id}>Cartão {c.type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <Button size="sm" onClick={() => doAction(a.id, payment === "money" ? undefined : payment)}>Fazer</Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
