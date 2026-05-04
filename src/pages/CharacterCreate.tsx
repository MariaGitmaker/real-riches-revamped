import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Avatar } from "@/components/game/Avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useGame } from "@/game/store";
import type { AvatarParts } from "@/game/types";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

const SKIN_COLORS = ["Clara", "Bege", "Morena", "Marrom", "Negra"];
const HAIR_STYLES = ["Curto", "Moicano", "Longo", "Careca", "Cacheado", "Rabo"];
const HAIR_COLORS = ["Preto", "Castanho", "Ruivo", "Loiro", "Grisalho"];

export default function CharacterCreate() {
  const nav = useNavigate();
  const newGame = useGame((s) => s.newGame);
  const [name, setName] = useState("");
  const [parts, setParts] = useState<AvatarParts>({
    gender: "male",
    skin: 1,
    hair: 0,
    hairColor: 0,
    outfit: "default",
    watch: "none",
    accessory: "none",
  });

  const cycle = (key: keyof AvatarParts, max: number, dir: 1 | -1) => {
    setParts((p) => {
      const cur = p[key] as number;
      const next = (cur + dir + max) % max;
      return { ...p, [key]: next };
    });
  };

  const start = () => {
    if (!name.trim()) return;
    newGame(name.trim(), parts);
    nav("/jogo");
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <Card className="surface-card w-full max-w-md p-6 animate-scale-in">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="text-primary" />
          <h2 className="text-xl font-bold">Crie seu personagem</h2>
        </div>

        <div className="flex justify-center my-4">
          <Avatar parts={parts} size={160} />
        </div>

        <Input
          placeholder="Seu nome no jogo"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mb-4"
        />

        <Selector
          label="Gênero"
          value={parts.gender === "male" ? "Masculino" : "Feminino"}
          onPrev={() => setParts((p) => ({ ...p, gender: p.gender === "male" ? "female" : "male" }))}
          onNext={() => setParts((p) => ({ ...p, gender: p.gender === "male" ? "female" : "male" }))}
        />
        <Selector label="Tom de pele" value={SKIN_COLORS[parts.skin]} onPrev={() => cycle("skin", 5, -1)} onNext={() => cycle("skin", 5, 1)} />
        <Selector label="Cabelo" value={HAIR_STYLES[parts.hair]} onPrev={() => cycle("hair", 6, -1)} onNext={() => cycle("hair", 6, 1)} />
        <Selector label="Cor do cabelo" value={HAIR_COLORS[parts.hairColor]} onPrev={() => cycle("hairColor", 5, -1)} onNext={() => cycle("hairColor", 5, 1)} />

        <Button className="w-full mt-4" disabled={!name.trim()} onClick={start}>
          Iniciar Jornada
        </Button>
      </Card>
    </main>
  );
}

function Selector({ label, value, onPrev, onNext }: { label: string; value: string; onPrev: () => void; onNext: () => void }) {
  return (
    <div className="flex items-center justify-between gap-2 py-2 border-b border-border/40">
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">
        <Button size="icon" variant="ghost" onClick={onPrev}><ChevronLeft className="size-4" /></Button>
        <span className="text-sm font-medium w-24 text-center">{value}</span>
        <Button size="icon" variant="ghost" onClick={onNext}><ChevronRight className="size-4" /></Button>
      </div>
    </div>
  );
}
