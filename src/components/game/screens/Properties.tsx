import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useGame, fmt } from "@/game/store";
import { PROPERTIES, BUSINESSES } from "@/game/data";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { fmtShort } from "@/game/engine";
import { Briefcase, Megaphone, Rocket, Sparkles, UserMinus, UserPlus } from "lucide-react";

const TIER_NAMES = ["Loja Local", "Rede Regional", "Franquia Nacional", "Multinacional", "Conglomerado Global"];
const TIER_GRADIENT = [
  "from-slate-700 to-slate-800",
  "from-cyan-700 to-blue-800",
  "from-amber-500 to-yellow-600",
  "from-purple-600 to-fuchsia-700",
  "from-zinc-900 to-black",
];

export function Properties() {
  const s = useGame((x) => x.state)!;
  const { buyProperty, buyBusiness, upgradeBusiness, bizAction } = useGame();
  return (
    <Tabs defaultValue="biz">
      <TabsList className="grid grid-cols-2 max-w-sm mb-4">
        <TabsTrigger value="biz">Empresas</TabsTrigger>
        <TabsTrigger value="prop">Imóveis</TabsTrigger>
      </TabsList>

      <TabsContent value="biz" className="space-y-4">
        <div>
          <h3 className="font-semibold flex items-center gap-2"><Briefcase className="size-4 text-primary" /> Meu portfólio empresarial</h3>
          <p className="text-xs text-muted-foreground">Gerencie eficiência, satisfação e valuation de cada empresa.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {s.businesses.map((b, i) => {
            const def = BUSINESSES.find((x) => x.id === b.id)!;
            const tier = b.tier ?? 1;
            const eff = b.efficiency ?? 70;
            const sat = b.satisfaction ?? 70;
            const val = b.valuation ?? def.cost * b.level;
            const profit = b.revenue - b.expenses - b.employees * 800;
            return (
              <Card key={i} className="surface-card p-0 overflow-hidden hover-glow">
                <div className={`p-3 bg-gradient-to-br ${TIER_GRADIENT[tier - 1]} text-white`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-[10px] uppercase tracking-widest opacity-80">{TIER_NAMES[tier - 1]}</div>
                      <div className="font-bold text-lg leading-tight">{def.name}</div>
                      <div className="text-xs opacity-80">Nv {b.level} · {b.employees} func.</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] uppercase opacity-80">Valuation</div>
                      <div className="font-bold number-mono">{fmtShort(val)}</div>
                    </div>
                  </div>
                </div>
                <div className="p-3 space-y-2">
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <Mini label="Receita/mês" value={`+${fmtShort(b.revenue)}`} cls="text-accent" />
                    <Mini label="Custos/mês" value={`-${fmtShort(b.expenses + b.employees * 800)}`} cls="text-destructive" />
                    <Mini label="Lucro" value={fmtShort(profit)} cls={profit >= 0 ? "text-accent" : "text-destructive"} />
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] text-muted-foreground"><span>Eficiência</span><span>{Math.round(eff)}/100</span></div>
                    <Progress value={eff} />
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] text-muted-foreground"><span>Satisfação</span><span>{Math.round(sat)}/100</span></div>
                    <Progress value={sat} />
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-1.5 pt-2">
                    <Button size="sm" variant="outline" onClick={() => bizAction(i, "marketing")}><Megaphone className="size-3" />Marketing</Button>
                    <Button size="sm" variant="outline" onClick={() => bizAction(i, "hire")}><UserPlus className="size-3" />Contratar</Button>
                    <Button size="sm" variant="outline" onClick={() => bizAction(i, "fire")}><UserMinus className="size-3" />Demitir</Button>
                    <Button size="sm" variant="outline" onClick={() => bizAction(i, "innovate")}><Sparkles className="size-3" />Inovar</Button>
                    <Button size="sm" variant="outline" onClick={() => upgradeBusiness(i)}>Upgrade</Button>
                    <Button size="sm" onClick={() => bizAction(i, "expand")} disabled={tier >= 5}><Rocket className="size-3" />Expandir</Button>
                  </div>
                </div>
              </Card>
            );
          })}
          {s.businesses.length === 0 && (
            <Card className="surface-card p-6 text-sm text-muted-foreground text-center lg:col-span-2">Você ainda não tem empresas. Abra a primeira abaixo.</Card>
          )}
        </div>

        <h3 className="font-semibold mt-6">Abrir novo negócio</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {BUSINESSES.map((b) => {
            const ok = s.level >= b.req.level && (!b.req.knowledge || s.knowledge >= b.req.knowledge) && (!b.req.edu || s.education.includes(b.req.edu));
            return (
              <Card key={b.id} className="surface-card p-3 hover-glow">
                <div className="flex justify-between">
                  <div>
                    <div className="font-medium">{b.name}</div>
                    <div className="text-xs text-muted-foreground">Nv {b.req.level} · Receita ~{fmt(b.rev)}/mês · {b.emp} func.</div>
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
    </Tabs>
  );
}

function Mini({ label, value, cls }: { label: string; value: string; cls?: string }) {
  return (
    <div className="surface-card p-2">
      <div className="text-[10px] text-muted-foreground">{label}</div>
      <div className={`number-mono font-bold ${cls ?? ""}`}>{value}</div>
    </div>
  );
}
