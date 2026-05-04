import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useGame, fmt } from "@/game/store";
import { PROPERTIES, BUSINESSES } from "@/game/data";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function Properties() {
  const s = useGame((x) => x.state)!;
  const { buyProperty, buyBusiness, upgradeBusiness } = useGame();
  return (
    <Tabs defaultValue="prop">
      <TabsList className="grid grid-cols-2 max-w-sm mb-4">
        <TabsTrigger value="prop">Imóveis</TabsTrigger>
        <TabsTrigger value="biz">Negócios</TabsTrigger>
      </TabsList>
      <TabsContent value="prop" className="space-y-3">
        <h3 className="font-semibold">Meus imóveis ({s.properties.length})</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {PROPERTIES.map((p) => {
            const owned = s.properties.filter((x) => x.id === p.id).length;
            return (
              <Card key={p.id} className="surface-card p-3 hover-glow">
                <div className="flex justify-between">
                  <div>
                    <div className="font-medium">{p.name} {owned > 0 && <span className="text-xs text-accent">×{owned}</span>}</div>
                    <div className="text-xs text-muted-foreground">{p.type} · Aluguel {fmt(p.rent)}/mês</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm number-mono">{fmt(p.cost)}</div>
                    <Button size="sm" className="mt-1" disabled={s.money < p.cost} onClick={() => buyProperty(p.id)}>Comprar</Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </TabsContent>
      <TabsContent value="biz" className="space-y-3">
        <h3 className="font-semibold">Meus negócios</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {s.businesses.map((b, i) => {
            const def = BUSINESSES.find((x) => x.id === b.id)!;
            return (
              <Card key={i} className="surface-card p-3">
                <div className="font-medium">{def.name} <span className="text-xs text-primary">Nv {b.level}</span></div>
                <div className="text-xs text-muted-foreground">Receita {fmt(b.revenue)} · Despesa {fmt(b.expenses)}</div>
                <Button size="sm" className="mt-2" onClick={() => upgradeBusiness(i)}>Upgrade</Button>
              </Card>
            );
          })}
        </div>
        <h3 className="font-semibold mt-4">Abrir novo negócio</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {BUSINESSES.map((b) => {
            const ok = s.level >= b.req.level && (!b.req.knowledge || s.knowledge >= b.req.knowledge) && (!b.req.edu || s.education.includes(b.req.edu));
            return (
              <Card key={b.id} className="surface-card p-3 hover-glow">
                <div className="flex justify-between">
                  <div>
                    <div className="font-medium">{b.name}</div>
                    <div className="text-xs text-muted-foreground">Nv {b.req.level} · Receita ~{fmt(b.rev)}/mês</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm number-mono">{fmt(b.cost)}</div>
                    <Button size="sm" className="mt-1" disabled={!ok || s.money < b.cost} onClick={() => buyBusiness(b.id)}>Abrir</Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </TabsContent>
    </Tabs>
  );
}
