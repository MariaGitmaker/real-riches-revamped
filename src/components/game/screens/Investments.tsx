import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGame, fmt } from "@/game/store";
import { INVEST_TYPES } from "@/game/data";
import { CandleChart } from "@/components/game/premium/CandleChart";
import { CycleBadge } from "@/components/game/premium/CycleBadge";
import { LiveNumber } from "@/components/game/premium/LiveNumber";
import { fmtShort } from "@/game/engine";
import { TrendingUp, TrendingDown, Activity as ActIcon } from "lucide-react";

export function Investments() {
  const s = useGame((x) => x.state)!;
  const market = useGame((x) => x.market);
  const { invest, withdraw } = useGame();
  const [amounts, setAmounts] = useState<Record<string, string>>({});

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-xl font-bold">Mesa de Operações</h2>
          <p className="text-xs text-muted-foreground">Renda fixa, ações, cripto, fundos imobiliários e startups.</p>
        </div>
        <CycleBadge />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {INVEST_TYPES.map((it) => {
          const cur = s.investments[it.id] || 0;
          const v = amounts[it.id] || "";
          const hist = market[it.id] || [];
          const last = hist[hist.length - 1] ?? 100;
          const prev = hist[hist.length - 2] ?? last;
          const delta = ((last - prev) / prev) * 100;
          const isVar = it.type === "variable";
          return (
            <Card key={it.id} className="surface-card p-4 hover-glow">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="font-semibold flex items-center gap-1">
                    {it.name}
                    {isVar ? (
                      delta >= 0 ? <TrendingUp className="size-3.5 text-accent" /> : <TrendingDown className="size-3.5 text-destructive" />
                    ) : <ActIcon className="size-3.5 text-primary" />}
                  </div>
                  <div className="text-xs text-muted-foreground">{isVar ? "Renda variável" : "Renda fixa"} · Risco {(it.risk * 100).toFixed(0)}% · {(it.ret * 100).toFixed(1)}%/mês</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-muted-foreground">Aplicado</div>
                  <div className="font-bold number-mono">
                    <LiveNumber value={cur} format={fmtShort} />
                  </div>
                </div>
              </div>

              {isVar && <CandleChart history={hist} height={90} />}
              {!isVar && (
                <div className="text-xs text-muted-foreground py-3 text-center">
                  Rendimento estável de {(it.ret * 100).toFixed(2)}% ao mês.
                </div>
              )}

              <div className="flex gap-2 mt-3">
                <Input type="number" placeholder={`Mín ${fmt(it.min)}`} value={v} onChange={(e) => setAmounts((a) => ({ ...a, [it.id]: e.target.value }))} />
                <Button size="sm" onClick={() => { invest(it.id, Number(v)); setAmounts((a) => ({ ...a, [it.id]: "" })); }}>Investir</Button>
                <Button size="sm" variant="outline" onClick={() => { withdraw(it.id, Number(v) || cur); setAmounts((a) => ({ ...a, [it.id]: "" })); }}>Resgatar</Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
