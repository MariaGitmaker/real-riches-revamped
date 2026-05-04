import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/game/Avatar";
import { useGame } from "@/game/store";
import { GOODS } from "@/game/data";

export function Profile() {
  const s = useGame((x) => x.state)!;
  const equipGood = useGame((x) => x.equipGood);
  const equipables = GOODS.filter((g) => g.equipSlot && s.goods.includes(g.id));

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card className="surface-card p-5 flex flex-col items-center text-center">
        <Avatar parts={s.avatar} size={200} />
        <div className="mt-3 text-lg font-bold">{s.playerName}</div>
      </Card>
      <Card className="surface-card p-5 md:col-span-2">
        <h3 className="font-semibold mb-3">Itens equipáveis</h3>
        {equipables.length === 0 && <p className="text-sm text-muted-foreground">Compre roupas, relógios ou acessórios na Loja para equipar.</p>}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {equipables.map((g) => {
            const equipped = s.equipped[g.equipSlot!] === g.id;
            return (
              <div key={g.id} className="surface-card p-3 flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">{g.name}</div>
                  <div className="text-xs text-muted-foreground">{g.equipSlot}</div>
                </div>
                <Button size="sm" variant={equipped ? "secondary" : "default"} onClick={() => equipGood(g.id)} disabled={equipped}>
                  {equipped ? "Equipado" : "Equipar"}
                </Button>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
