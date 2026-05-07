// Showroom de luxo — itens exclusivos com vitrine cinematográfica.
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useGame, fmt } from "@/game/store";
import { Gem, Plane, Rocket, Ship, Sparkles } from "lucide-react";

const LUXURY = [
  { id: "lux_watch", name: "Relógio Suíço Diamond", cost: 250_000, icon: Sparkles, desc: "Status absoluto no pulso.", grad: "from-yellow-500/30 to-amber-500/10" },
  { id: "lux_super", name: "Hipercarro Edição Limitada", cost: 4_500_000, icon: Rocket, desc: "0–100 km/h em 2,3s.", grad: "from-red-500/30 to-orange-500/10" },
  { id: "lux_yacht", name: "Iate Privado 30m", cost: 18_000_000, icon: Ship, desc: "Caribe, Mediterrâneo, qualquer mar.", grad: "from-cyan-500/30 to-blue-500/10" },
  { id: "lux_jet", name: "Jato Particular", cost: 75_000_000, icon: Plane, desc: "Sem fronteiras, sem fila.", grad: "from-indigo-500/30 to-violet-500/10" },
  { id: "lux_island", name: "Ilha Privada", cost: 250_000_000, icon: Gem, desc: "Seu nome no mapa-múndi.", grad: "from-emerald-500/30 to-teal-500/10" },
];

export function LuxuryShowroom() {
  const s = useGame((x) => x.state)!;
  const mutate = useGame((x) => x.mutate);

  const buy = (id: string, cost: number, name: string) => {
    mutate((st) => {
      if (st.money < cost) return { toasts: [{ msg: "Patrimônio insuficiente para esse luxo.", type: "error" }] };
      st.money -= cost;
      st.totalSpent += cost;
      if (!st.goods.includes(id)) st.goods.push(id);
      st.happiness = Math.min(100, st.happiness + 15);
      st.reputation = Math.min(100, st.reputation + 10);
      return { toasts: [{ msg: `Você adquiriu: ${name}!`, type: "success" }] };
    });
  };

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Gem className="size-4 text-warning" />
        <h2 className="text-lg font-bold">Showroom de Luxo</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {LUXURY.map((l) => {
          const owned = s.goods.includes(l.id);
          const Icon = l.icon;
          return (
            <Card key={l.id} className={`surface-card p-4 relative overflow-hidden bg-gradient-to-br ${l.grad} hover-glow transition-transform hover:-translate-y-0.5`}>
              <div className="flex items-start justify-between">
                <Icon className="size-8 text-warning drop-shadow-[0_0_10px_hsl(var(--warning)/0.6)]" />
                {owned && <span className="text-[10px] uppercase tracking-widest text-accent">Possuído</span>}
              </div>
              <div className="mt-3 font-bold">{l.name}</div>
              <div className="text-xs text-muted-foreground">{l.desc}</div>
              <div className="mt-3 text-gradient-gold font-bold number-mono">{fmt(l.cost)}</div>
              <Button className="w-full mt-2" disabled={owned || s.money < l.cost} onClick={() => buy(l.id, l.cost, l.name)}>
                {owned ? "Adquirido" : "Comprar"}
              </Button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
