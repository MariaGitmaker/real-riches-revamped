import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useGame } from "@/game/store";
import { Briefcase, CreditCard, GraduationCap, PieChart, ShoppingBag, Sparkles } from "lucide-react";

const STEPS = [
  { icon: Sparkles, title: "Bem-vindo a Riqueza Real!", text: "Construa seu império do zero. Tudo que você fizer salva automaticamente na nuvem." },
  { icon: Briefcase, title: "Carreira", text: "Candidate-se a um emprego e trabalhe turnos para ganhar salário e experiência." },
  { icon: GraduationCap, title: "Estudos", text: "Cursos elevam seu conhecimento e desbloqueiam empregos e negócios melhores." },
  { icon: CreditCard, title: "Banco e Cartões", text: "Solicite cartões para ganhar limite e cashback. Pague em dia para subir seu Score (0-1000)." },
  { icon: PieChart, title: "Investir", text: "Aplique em renda fixa ou variável. O mercado oscila — diversifique!" },
  { icon: ShoppingBag, title: "Loja e Vida", text: "Compre bens equipáveis (mostram no avatar) e cuide da sua energia, saúde e felicidade." },
];

export function Tutorial() {
  const tutorialDone = useGame((s) => s.state?.tutorialDone);
  const finish = useGame((s) => s.finishTutorial);
  const [step, setStep] = useState(0);
  const open = tutorialDone === false;

  if (!open) return null;
  const S = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <Dialog open onOpenChange={(o) => { if (!o) finish(); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="mx-auto size-14 rounded-full bg-primary/15 flex items-center justify-center mb-2">
            <S.icon className="size-7 text-primary" />
          </div>
          <DialogTitle className="text-center">{S.title}</DialogTitle>
          <DialogDescription className="text-center">{S.text}</DialogDescription>
        </DialogHeader>
        <div className="flex justify-center gap-1 my-2">
          {STEPS.map((_, i) => (
            <span key={i} className={`h-1.5 rounded-full transition-all ${i === step ? "w-6 bg-primary" : "w-1.5 bg-border"}`} />
          ))}
        </div>
        <div className="flex justify-between gap-2">
          <Button variant="ghost" onClick={finish}>Pular</Button>
          {last ? (
            <Button onClick={finish}>Começar a jogar</Button>
          ) : (
            <Button onClick={() => setStep(step + 1)}>Próximo</Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
