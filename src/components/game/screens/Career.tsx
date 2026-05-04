import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useGame, fmt } from "@/game/store";
import { JOBS, FREELANCES } from "@/game/data";
import { Briefcase, Hammer, LogOut, Play } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function Career() {
  const s = useGame((x) => x.state)!;
  const { applyForJob, quitJob, workShift, doFreelance } = useGame();
  const cur = JOBS.find((j) => j.id === s.job);

  return (
    <Tabs defaultValue="job">
      <TabsList className="grid grid-cols-2 max-w-sm mb-4">
        <TabsTrigger value="job">Emprego</TabsTrigger>
        <TabsTrigger value="free">Freelance</TabsTrigger>
      </TabsList>

      <TabsContent value="job" className="space-y-4">
        <Card className="surface-card p-4">
          <h3 className="font-semibold flex items-center gap-2"><Briefcase className="size-4 text-primary" /> Emprego atual</h3>
          {cur ? (
            <div className="mt-2 space-y-2">
              <div className="text-lg">{cur.name}</div>
              <div className="text-sm text-muted-foreground">Salário: {fmt(cur.salary)}/mês</div>
              <div className="flex gap-2">
                <Button onClick={workShift}><Play className="size-3" /> Trabalhar turno (8h)</Button>
                <Button variant="outline" onClick={quitJob}><LogOut className="size-3" /> Pedir demissão</Button>
              </div>
            </div>
          ) : <p className="text-sm text-muted-foreground mt-2">Você está desempregado.</p>}
        </Card>

        <h3 className="font-semibold mt-2">Vagas disponíveis</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {JOBS.map((j) => {
            const eduOk = !j.req.edu || s.education.includes(j.req.edu);
            const ok = s.level >= j.req.level && eduOk && s.reputation >= j.req.rep && s.totalExp >= j.req.exp;
            return (
              <Card key={j.id} className="surface-card p-3 hover-glow">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-medium">{j.name}</div>
                    <div className="text-sm text-accent number-mono">{fmt(j.salary)}/mês</div>
                  </div>
                  <Button size="sm" disabled={!ok || s.job === j.id} onClick={() => applyForJob(j.id)}>
                    {s.job === j.id ? "Atual" : "Aplicar"}
                  </Button>
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Nv {j.req.level} · Rep {j.req.rep} · XP {j.req.exp}{j.req.edu ? ` · ${j.req.edu}` : ""}
                </div>
              </Card>
            );
          })}
        </div>
      </TabsContent>

      <TabsContent value="free" className="space-y-2">
        <h3 className="font-semibold">Freelances disponíveis</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {FREELANCES.map((f) => {
            const eduOk = !f.req.edu || s.education.includes(f.req.edu);
            const ok = (!f.req.level || s.level >= f.req.level) && (!f.req.knowledge || s.knowledge >= f.req.knowledge) && eduOk;
            return (
              <Card key={f.id} className="surface-card p-3 hover-glow">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-medium flex items-center gap-2"><Hammer className="size-4" /> {f.name}</div>
                    <div className="text-sm text-accent number-mono">{fmt(f.income)}</div>
                  </div>
                  <Button size="sm" disabled={!ok} onClick={() => doFreelance(f.id)}>Fazer</Button>
                </div>
                <div className="text-xs text-muted-foreground mt-1">Energia: {f.energy} · Risco: {(f.risk * 100).toFixed(0)}%</div>
              </Card>
            );
          })}
        </div>
      </TabsContent>
    </Tabs>
  );
}
