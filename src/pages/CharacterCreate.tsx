import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Avatar } from "@/components/game/Avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGame } from "@/game/store";
import type { AvatarParts } from "@/game/types";
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Sparkles, User } from "lucide-react";

const SKIN_COLORS = ["Clara", "Bege", "Morena", "Marrom", "Negra"];
const HAIR_STYLES = ["Curto", "Moicano", "Longo", "Careca", "Cacheado", "Rabo"];
const HAIR_COLORS = ["Preto", "Castanho", "Ruivo", "Loiro", "Grisalho"];

const STEPS = ["Personagem", "Aparência", "Confirmação"] as const;

export default function CharacterCreate() {
  const nav = useNavigate();
  const newGame = useGame((s) => s.newGame);
  const [step, setStep] = useState(0);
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
      return { ...p, [key]: (cur + dir + max) % max };
    });
  };

  const start = () => {
    if (!name.trim()) return;
    newGame(name.trim(), parts);
    nav("/jogo");
  };

  const canAdvance = step === 0 ? name.trim().length > 0 : true;

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-10 relative overflow-hidden" role="main">
      {/* Background */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background: `
            radial-gradient(ellipse 70% 50% at 30% 20%, hsl(268 80% 22% / 0.3), transparent 60%),
            radial-gradient(ellipse 60% 50% at 80% 80%, hsl(188 80% 18% / 0.25), transparent 60%),
            hsl(228 40% 4%)
          `,
        }}
        aria-hidden
      />

      {/* Logo */}
      <div className="flex items-center gap-2 mb-8">
        <div className="size-8 rounded-xl flex items-center justify-center" style={{ background: "var(--grad-primary)" }}>
          <Sparkles size={16} className="text-primary-foreground" />
        </div>
        <span className="font-display font-bold text-gradient-primary">Ascensão Financeira</span>
      </div>

      {/* Step Wizard */}
      <div className="w-full max-w-sm">
        {/* Progress steps */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {STEPS.map((label, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`size-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                    i < step
                      ? "bg-accent text-accent-foreground"
                      : i === step
                      ? "text-primary-foreground"
                      : "bg-surface-elevated text-muted-foreground"
                  }`}
                  style={i === step ? { background: "var(--grad-primary)" } : {}}
                >
                  {i < step ? <Check size={12} strokeWidth={3} /> : i + 1}
                </div>
                <span className={`text-[9px] whitespace-nowrap ${i === step ? "text-primary" : "text-muted-foreground"}`}>
                  {label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className="w-8 h-px mb-4 transition-all duration-500"
                  style={{ background: i < step ? "var(--grad-primary)" : "hsl(228 25% 20%)" }}
                />
              )}
            </div>
          ))}
        </div>

        {/* Card */}
        <div
          className="card-premium p-6 animate-scale-in"
          style={{ boxShadow: "0 0 60px hsl(268 90% 68% / 0.08), 0 20px 60px hsl(0 0% 0% / 0.5)" }}
        >
          {/* Step 0 — Name & Gender */}
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-display font-bold text-foreground/95">Quem é você?</h2>
                <p className="text-xs text-muted-foreground mt-1">Escolha seu nome e identidade no jogo.</p>
              </div>

              <div className="flex justify-center my-4">
                <Avatar parts={parts} size={120} />
              </div>

              <div>
                <label htmlFor="player-name" className="text-xs text-muted-foreground mb-1.5 block">
                  Seu nome no jogo
                </label>
                <div className="relative">
                  <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="player-name"
                    placeholder="Ex: João Costa"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-9 bg-surface border-border/60 focus:border-primary/50"
                    maxLength={30}
                    autoFocus
                    onKeyDown={(e) => e.key === "Enter" && canAdvance && setStep(1)}
                  />
                </div>
              </div>

              <Selector
                label="Gênero"
                value={parts.gender === "male" ? "Masculino" : "Feminino"}
                onPrev={() => setParts((p) => ({ ...p, gender: p.gender === "male" ? "female" : "male" }))}
                onNext={() => setParts((p) => ({ ...p, gender: p.gender === "male" ? "female" : "male" }))}
              />
            </div>
          )}

          {/* Step 1 — Appearance */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-display font-bold">Aparência</h2>
                <p className="text-xs text-muted-foreground mt-1">Personalize como você aparece no jogo.</p>
              </div>

              <div className="flex justify-center my-4">
                <div className="relative">
                  <Avatar parts={parts} size={140} />
                  <div
                    className="absolute -inset-3 rounded-full opacity-30"
                    style={{ background: "radial-gradient(circle, hsl(268 90% 68% / 0.4), transparent 70%)" }}
                    aria-hidden
                  />
                </div>
              </div>

              <Selector label="Tom de pele" value={SKIN_COLORS[parts.skin]} onPrev={() => cycle("skin", 5, -1)} onNext={() => cycle("skin", 5, 1)} />
              <Selector label="Cabelo" value={HAIR_STYLES[parts.hair]} onPrev={() => cycle("hair", 6, -1)} onNext={() => cycle("hair", 6, 1)} />
              <Selector label="Cor do cabelo" value={HAIR_COLORS[parts.hairColor]} onPrev={() => cycle("hairColor", 5, -1)} onNext={() => cycle("hairColor", 5, 1)} />
            </div>
          )}

          {/* Step 2 — Confirm */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-display font-bold">Pronto para começar?</h2>
                <p className="text-xs text-muted-foreground mt-1">Sua jornada financeira está prestes a começar.</p>
              </div>

              <div className="flex flex-col items-center gap-3 py-4">
                <div className="relative">
                  <Avatar parts={parts} size={120} />
                  <div
                    className="absolute -inset-4 rounded-full opacity-20"
                    style={{ background: "radial-gradient(circle, hsl(188 100% 50% / 0.8), transparent 70%)" }}
                    aria-hidden
                  />
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold font-display text-gradient-primary">{name}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {parts.gender === "male" ? "Masculino" : "Feminino"} ·{" "}
                    {SKIN_COLORS[parts.skin]} · {HAIR_STYLES[parts.hair]}
                  </div>
                </div>
              </div>

              <div className="card-premium p-3 text-xs text-muted-foreground space-y-1.5 border border-primary/20">
                <div className="flex justify-between">
                  <span>Patrimônio inicial</span>
                  <span className="text-accent font-bold">R$ 50</span>
                </div>
                <div className="flex justify-between">
                  <span>Nível</span>
                  <span className="text-primary font-bold">1 · Calouro Financeiro</span>
                </div>
                <div className="flex justify-between">
                  <span>Score de crédito</span>
                  <span className="font-bold">500</span>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-2 mt-6">
            {step > 0 && (
              <button
                onClick={() => setStep((s) => s - 1)}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm text-muted-foreground hover:text-foreground border border-border hover:border-border/80 transition-all"
              >
                <ArrowLeft size={14} />
                Voltar
              </button>
            )}
            {step < 2 ? (
              <button
                disabled={!canAdvance}
                onClick={() => setStep((s) => s + 1)}
                className="flex-1 py-2.5 rounded-xl font-bold text-sm text-primary-foreground flex items-center justify-center gap-2 transition-all duration-300 hover:opacity-90 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: "var(--grad-primary)" }}
              >
                Continuar
                <ArrowRight size={14} />
              </button>
            ) : (
              <button
                onClick={start}
                id="btn-iniciar-jornada"
                className="flex-1 py-2.5 rounded-xl font-black text-sm text-primary-foreground flex items-center justify-center gap-2 transition-all duration-300 hover:opacity-90 active:scale-[0.97] animate-pulse-glow"
                style={{ background: "var(--grad-primary)" }}
              >
                <Sparkles size={15} />
                Iniciar Jornada!
              </button>
            )}
          </div>
        </div>

        <button
          onClick={() => nav("/")}
          className="mt-5 text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors"
        >
          Voltar ao início
        </button>
      </div>
    </main>
  );
}

function Selector({ label, value, onPrev, onNext }: { label: string; value: string; onPrev: () => void; onNext: () => void }) {
  return (
    <div className="flex items-center justify-between gap-2 py-2 border-b border-border/30 last:border-0">
      <span className="text-xs text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">
        <button
          onClick={onPrev}
          className="size-7 rounded-lg border border-border hover:border-primary/40 hover:bg-surface-elevated flex items-center justify-center transition-all"
          aria-label={`${label} anterior`}
        >
          <ChevronLeft size={13} />
        </button>
        <span className="text-xs font-semibold w-20 text-center">{value}</span>
        <button
          onClick={onNext}
          className="size-7 rounded-lg border border-border hover:border-primary/40 hover:bg-surface-elevated flex items-center justify-center transition-all"
          aria-label={`Próximo ${label}`}
        >
          <ChevronRight size={13} />
        </button>
      </div>
    </div>
  );
}
