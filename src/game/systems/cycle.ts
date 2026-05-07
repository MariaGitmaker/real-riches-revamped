// Ciclos econômicos globais que influenciam o mercado e os negócios.
import type { GameState } from "@/game/types";

export type Cycle = "normal" | "boom" | "euforia" | "recessao" | "panico" | "inflacao";

const TRANSITIONS: Record<Cycle, Cycle[]> = {
  normal: ["normal", "boom", "recessao", "inflacao"],
  boom: ["boom", "euforia", "normal"],
  euforia: ["panico", "normal"],
  recessao: ["recessao", "normal", "panico"],
  panico: ["recessao", "normal"],
  inflacao: ["inflacao", "normal", "recessao"],
};

export function tickCycle(s: GameState) {
  if (!s.economyCycle) { s.economyCycle = "normal"; s.economyPhaseDay = s.day; return; }
  const dur = s.day - (s.economyPhaseDay ?? s.day);
  if (dur < 14) return;
  if (Math.random() < 0.18) {
    const opts = TRANSITIONS[s.economyCycle as Cycle];
    s.economyCycle = opts[Math.floor(Math.random() * opts.length)];
    s.economyPhaseDay = s.day;
  }
}

// Multiplicador para mercado variável
export function cycleVariableBias(c?: Cycle): number {
  switch (c) {
    case "boom": return 0.004;
    case "euforia": return 0.008;
    case "recessao": return -0.003;
    case "panico": return -0.009;
    case "inflacao": return -0.001;
    default: return 0;
  }
}

export function cycleVolMult(c?: Cycle): number {
  switch (c) {
    case "euforia":
    case "panico": return 2.2;
    case "boom":
    case "recessao": return 1.4;
    case "inflacao": return 1.2;
    default: return 1;
  }
}

export function cycleBusinessMult(c?: Cycle): number {
  switch (c) {
    case "boom": return 1.08;
    case "euforia": return 1.15;
    case "recessao": return 0.9;
    case "panico": return 0.78;
    case "inflacao": return 0.95;
    default: return 1;
  }
}

export const CYCLE_LABEL: Record<Cycle, { label: string; color: string }> = {
  normal: { label: "Estável", color: "text-muted-foreground" },
  boom: { label: "Boom", color: "text-accent" },
  euforia: { label: "Euforia", color: "text-warning" },
  recessao: { label: "Recessão", color: "text-orange-400" },
  panico: { label: "Pânico", color: "text-destructive" },
  inflacao: { label: "Inflação", color: "text-purple-400" },
};
