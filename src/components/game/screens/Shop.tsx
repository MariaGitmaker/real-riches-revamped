import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useGame, fmt } from "@/game/store";
import { GOODS } from "@/game/data";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

export function Shop() {
  const s = useGame((x) => x.state)!;
  const buyGood = useGame((x) => x.buyGood);
  const [pay, setPay] = useState<Record<string, string>>({});

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {GOODS.map((g) => {
        const owned = s.goods.includes(g.id);
        const payment = pay[g.id] ?? "money";
        return (
          <Card key={g.id} className="surface-card p-3 hover-glow">
            <div className="flex justify-between">
              <div>
                <div className="font-medium">{g.name} {owned && <span className="text-xs text-accent">✓</span>}</div>
                <div className="text-xs text-muted-foreground">+{g.happy} felicidade · +{g.rep} reputação</div>
              </div>
              <div className="text-right">
                <div className="text-sm number-mono">{fmt(g.cost)}</div>
              </div>
            </div>
            <div className="flex gap-2 mt-2">
              <Select value={payment} onValueChange={(v) => setPay((p) => ({ ...p, [g.id]: v }))}>
                <SelectTrigger className="w-32 h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="money">Dinheiro</SelectItem>
                  {s.cards.filter((c) => !c.blocked).map((c) => (
                    <SelectItem key={c.id} value={c.id}>Cartão {c.type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button size="sm" disabled={owned} onClick={() => buyGood(g.id, payment === "money" ? undefined : payment)}>
                {owned ? "Possui" : "Comprar"}
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
