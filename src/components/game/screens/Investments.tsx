import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGame, fmt } from "@/game/store";
import { INVEST_TYPES } from "@/game/data";

export function Investments() {
  const s = useGame((x) => x.state)!;
  const { invest, withdraw } = useGame();
  const [amounts, setAmounts] = useState<Record<string, string>>({});

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {INVEST_TYPES.map((it) => {
        const cur = s.investments[it.id] || 0;
        const v = amounts[it.id] || "";
        return (
          <Card key={it.id} className="surface-card p-4 hover-glow">
            <div className="flex justify-between items-center">
              <div>
                <div className="font-semibold">{it.name}</div>
                <div className="text-xs text-muted-foreground capitalize">{it.type === "fixed" ? "Renda fixa" : "Renda variável"} · Risco {(it.risk * 100).toFixed(0)}%</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-muted-foreground">Aplicado</div>
                <div className="font-bold number-mono">{fmt(cur)}</div>
              </div>
            </div>
            <div className="text-xs text-muted-foreground mt-2">Mín: {fmt(it.min)} · Retorno: {(it.ret * 100).toFixed(1)}%/mês</div>
            <div className="flex gap-2 mt-3">
              <Input type="number" placeholder="R$" value={v} onChange={(e) => setAmounts((a) => ({ ...a, [it.id]: e.target.value }))} />
              <Button size="sm" onClick={() => { invest(it.id, Number(v)); setAmounts((a) => ({ ...a, [it.id]: "" })); }}>Investir</Button>
              <Button size="sm" variant="outline" onClick={() => { withdraw(it.id, Number(v) || cur); setAmounts((a) => ({ ...a, [it.id]: "" })); }}>Resgatar</Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
