// IA comportamental: rastreia traços do jogador e ajusta ofertas/eventos.
import type { GameState } from "@/game/types";

export type Trait = "impulsivity" | "greed" | "discipline" | "fearMissingOut" | "riskAppetite";

const DEFAULT = { impulsivity: 20, greed: 20, discipline: 50, fearMissingOut: 20, riskAppetite: 30 };

export function ensureBehavior(s: GameState) {
  if (!s.behavior) s.behavior = { ...DEFAULT };
}

export function nudge(s: GameState, t: Trait, delta: number) {
  ensureBehavior(s);
  s.behavior![t] = Math.max(0, Math.min(100, s.behavior![t] + delta));
}

// Interpretação rápida
export function profileTag(s: GameState): { label: string; color: string } {
  ensureBehavior(s);
  const b = s.behavior!;
  if (b.discipline > 70 && b.impulsivity < 30) return { label: "Disciplinado", color: "text-accent" };
  if (b.impulsivity > 70) return { label: "Impulsivo", color: "text-destructive" };
  if (b.greed > 70) return { label: "Ganancioso", color: "text-warning" };
  if (b.fearMissingOut > 70) return { label: "FOMO", color: "text-orange-400" };
  if (b.riskAppetite > 70) return { label: "Arrojado", color: "text-purple-400" };
  return { label: "Equilibrado", color: "text-muted-foreground" };
}

// Probabilidade de uma tentação aparecer agora.
export function temptationChance(s: GameState): number {
  ensureBehavior(s);
  const b = s.behavior!;
  const base = 0.35;
  const mod = (b.impulsivity + b.fearMissingOut + b.greed) / 600; // 0–0.5
  const disciplineCut = b.discipline / 400; // 0–0.25
  return Math.max(0.1, Math.min(0.85, base + mod - disciplineCut));
}
