import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useGame, fmt } from "@/game/store";
import { COURSES } from "@/game/data";
import { GraduationCap } from "lucide-react";

export function Education() {
  const s = useGame((x) => x.state)!;
  const startCourse = useGame((x) => x.startCourse);
  const active = s.activeCourse ? COURSES.find((c) => c.id === s.activeCourse) : null;

  return (
    <div className="space-y-4">
      {active && (
        <Card className="surface-card p-4">
          <h3 className="font-semibold flex items-center gap-2"><GraduationCap className="size-4 text-primary" /> Em andamento: {active.name}</h3>
          <Progress value={(s.courseProgress / active.days) * 100} className="mt-2" />
          <div className="text-xs text-muted-foreground mt-1">{s.courseDaysLeft} dias restantes</div>
        </Card>
      )}
      <h3 className="font-semibold">Cursos disponíveis</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {COURSES.map((c) => {
          const done = s.completedCourses.includes(c.id);
          return (
            <Card key={c.id} className="surface-card p-3 hover-glow">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-medium">{c.name}</div>
                  <div className="text-xs text-muted-foreground">{c.days} dias · +{c.knowledge} conhecimento</div>
                </div>
                <div className="text-right">
                  <div className="text-sm number-mono">{fmt(c.cost)}</div>
                  <Button size="sm" className="mt-1" disabled={done || !!s.activeCourse || s.money < c.cost} onClick={() => startCourse(c.id)}>
                    {done ? "Concluído" : "Matricular"}
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
