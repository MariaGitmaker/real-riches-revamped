// Sistema de tentações: ofertas relâmpago, FOMO, cassino, day-trade impulsivo, golpes.
import type { GameState } from "@/game/types";
import { profileTag, temptationChance } from "./behavior";

export type TemptationKind = "luxury" | "fomo" | "casino" | "daytrade" | "scam" | "guru";

export interface Temptation {
  id: string;
  kind: TemptationKind;
  title: string;
  pitch: string;
  cta: string;
  cost: number;          // custo de aceitar
  potentialGain?: number;// possível ganho (se aplicável)
  successRate?: number;  // 0-1
  meta?: any;
}

const LUXURY = [
  { name: "Relógio Suíço Edição Limitada", base: 18000 },
  { name: "Conversível Esportivo", base: 220000 },
  { name: "Iate de Fim de Semana", base: 850000 },
  { name: "Cobertura Beira-Mar", base: 1500000 },
  { name: "Jato Particular Compartilhado", base: 4200000 },
];

const SCAMS = [
  "Investimento garantido 30%/mês",
  "Mineração de cripto ‘Quântica’",
  "NFT exclusivo de celebridade",
  "Pirâmide de marketing internacional",
];

const DAYTRADES = [
  "Operação alavancada 50x — boi gordo",
  "Day-trade Petrobras hoje",
  "Cripto meme do momento",
  "Mini-índice scalping rápido",
];

const GURUS = [
  "Mentoria VIP do Trader Milionário",
  "Mastermind Riqueza Express",
  "Curso ‘Liberdade em 60 dias’",
];

const rid = () => Math.random().toString(36).slice(2, 9);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

export function maybeGenerateTemptation(s: GameState): Temptation | null {
  if (Math.random() > temptationChance(s) * 0.55) return null;
  // cooldown: 25s reais
  if ((s.lastTemptationAt ?? 0) + 25_000 > Date.now()) return null;

  const kinds: TemptationKind[] = ["luxury", "fomo", "casino", "daytrade", "scam", "guru"];
  const kind = pick(kinds);
  const profile = profileTag(s).label;

  switch (kind) {
    case "luxury": {
      const item = pick(LUXURY);
      const price = Math.floor(item.base * (0.7 + Math.random() * 0.6));
      return {
        id: rid(), kind, title: `${item.name}`,
        pitch: `Apenas hoje: oportunidade única. Você merece. ${profile === "Impulsivo" ? "Todo mundo está comprando." : ""}`,
        cta: `Comprar agora`,
        cost: price,
        meta: { item: item.name },
      };
    }
    case "fomo": {
      const gain = Math.floor((s.money + 1000) * (0.15 + Math.random() * 0.4));
      return {
        id: rid(), kind, title: "Última chamada: ação X disparou 12% hoje",
        pitch: "Os grandes investidores já entraram. Não fique de fora — janela fecha em segundos.",
        cta: "Entrar na onda",
        cost: Math.min(s.money, Math.max(500, Math.floor(s.money * 0.25))),
        potentialGain: gain,
        successRate: 0.45,
      };
    }
    case "casino": {
      const bet = Math.max(200, Math.floor(s.money * 0.1));
      return {
        id: rid(), kind, title: "Cassino Online — Mesa Quente",
        pitch: "A roleta está pagando alto agora. Aposta dobrada multiplica por 3.",
        cta: `Apostar ${bet}`,
        cost: bet,
        potentialGain: bet * 3,
        successRate: 0.35,
      };
    }
    case "daytrade": {
      const op = pick(DAYTRADES);
      const cost = Math.max(300, Math.floor(s.money * 0.18));
      return {
        id: rid(), kind, title: op,
        pitch: "Sinal infalível do grupo VIP. Lucro rápido garantido — mais ou menos.",
        cta: `Operar ${cost}`,
        cost,
        potentialGain: Math.floor(cost * (1.6 + Math.random() * 1.2)),
        successRate: 0.42,
      };
    }
    case "scam": {
      const op = pick(SCAMS);
      const cost = Math.max(500, Math.floor(s.money * 0.3));
      return {
        id: rid(), kind, title: op,
        pitch: "Garantido por especialistas. Risco zero (não é).",
        cta: `Investir ${cost}`,
        cost,
        potentialGain: cost * 4,
        successRate: 0.05,
      };
    }
    case "guru": {
      const op = pick(GURUS);
      const cost = Math.max(800, Math.floor(s.money * 0.12));
      return {
        id: rid(), kind, title: op,
        pitch: "Aprenda os segredos que ninguém te conta. (resultado pode variar)",
        cta: `Comprar ${cost}`,
        cost,
        potentialGain: 0,
        successRate: 0.3, // chance de virar conhecimento real
      };
    }
  }
}
