// Eventos globais: crises, bolhas, booms, escândalos. Afetam mercado e negócios.
import type { GameState, MarketHistory } from "@/game/types";
import { addLog } from "@/game/engine";

export interface GlobalEvent {
  id: string;
  name: string;
  description: string;
  durationDays: number;
  tag: "boom" | "crash" | "tech" | "war" | "scandal" | "bubble";
  apply: (s: GameState, mh: MarketHistory) => string;     // efeito imediato
  ongoing?: (s: GameState, mh: MarketHistory) => void;     // tick diário enquanto ativo
}

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

const EVENTS: GlobalEvent[] = [
  {
    id: "tech_boom", name: "Boom de Tecnologia", tag: "tech", durationDays: 30,
    description: "Empresas de tecnologia disparam globalmente.",
    apply: (s, mh) => {
      ["acoes", "cripto", "startups"].forEach((k) => {
        if (s.investments[k]) s.investments[k] = Math.floor(s.investments[k] * 1.18);
        const h = mh[k]; if (h) h.push(h[h.length - 1] * 1.18);
      });
      return "Mercados de tech sobem 18% no impacto inicial.";
    },
    ongoing: (s, mh) => {
      ["acoes", "cripto"].forEach((k) => { const h = mh[k]; if (h) h.push(h[h.length - 1] * (1 + 0.004)); });
    },
  },
  {
    id: "crash_global", name: "Crash Global", tag: "crash", durationDays: 21,
    description: "Pânico vendedor varre os mercados.",
    apply: (s, mh) => {
      ["acoes", "cripto", "startups", "fii"].forEach((k) => {
        if (s.investments[k]) s.investments[k] = Math.floor(s.investments[k] * 0.78);
        const h = mh[k]; if (h) h.push(h[h.length - 1] * 0.78);
      });
      return "Mercados despencam 22% em horas.";
    },
  },
  {
    id: "war_trade", name: "Guerra Comercial", tag: "war", durationDays: 45,
    description: "Sanções e tarifas afetam empresas e commodities.",
    apply: (s) => {
      s.businesses.forEach((b) => { b.revenue = Math.floor(b.revenue * 0.92); });
      return "Negócios perdem 8% de receita até a crise passar.";
    },
  },
  {
    id: "bubble_pop", name: "Estouro da Bolha Cripto", tag: "bubble", durationDays: 14,
    description: "Cripto cai violentamente após mania especulativa.",
    apply: (s, mh) => {
      if (s.investments["cripto"]) s.investments["cripto"] = Math.floor(s.investments["cripto"] * 0.55);
      const h = mh["cripto"]; if (h) h.push(h[h.length - 1] * 0.55);
      return "Cripto perde 45% em 24h.";
    },
  },
  {
    id: "scandal_corp", name: "Escândalo Corporativo", tag: "scandal", durationDays: 10,
    description: "Grande fraude expõe contabilidade de uma blue-chip.",
    apply: (s, mh) => {
      if (s.investments["acoes"]) s.investments["acoes"] = Math.floor(s.investments["acoes"] * 0.9);
      const h = mh["acoes"]; if (h) h.push(h[h.length - 1] * 0.9);
      return "Bolsa de ações cai 10% com o escândalo.";
    },
  },
  {
    id: "boom_consumer", name: "Boom de Consumo", tag: "boom", durationDays: 30,
    description: "Famílias gastam mais; varejo dispara.",
    apply: (s) => {
      s.businesses.forEach((b) => { b.revenue = Math.floor(b.revenue * 1.12); });
      return "Negócios ganham 12% de receita.";
    },
  },
];

export function maybeTriggerGlobalEvent(s: GameState, mh: MarketHistory): string | null {
  if (!s.globalEventLog) s.globalEventLog = [];
  // máx 1 evento ativo
  if (s.activeGlobalEvent && s.activeGlobalEvent.daysLeft > 0) return null;
  if (Math.random() > 0.012) return null; // ~1.2% por dia
  const ev = pick(EVENTS);
  const msg = ev.apply(s, mh);
  s.activeGlobalEvent = { id: ev.id, name: ev.name, effect: msg, daysLeft: ev.durationDays, tag: ev.tag };
  s.globalEventLog.unshift({ id: ev.id, name: ev.name, day: s.day, month: s.month, year: s.year });
  if (s.globalEventLog.length > 30) s.globalEventLog.pop();
  addLog(s, ev.tag === "boom" || ev.tag === "tech" ? "success" : "error", `🌍 ${ev.name}: ${msg}`);
  return `${ev.name}: ${msg}`;
}

export function tickGlobalEvent(s: GameState, mh: MarketHistory) {
  if (!s.activeGlobalEvent) return;
  const def = EVENTS.find((e) => e.id === s.activeGlobalEvent!.id);
  if (def?.ongoing) def.ongoing(s, mh);
  s.activeGlobalEvent.daysLeft--;
  if (s.activeGlobalEvent.daysLeft <= 0) {
    addLog(s, "info", `Evento global encerrado: ${s.activeGlobalEvent.name}`);
    s.activeGlobalEvent = null;
  }
}
