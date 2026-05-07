// Engine: regras puras e mutações de estado.
import {
  ACHIEVEMENTS, BUSINESSES, CARDS, COURSES, EVENTS, GOODS, INVEST_TYPES,
  JOBS, LEVELS, PROPERTIES,
} from "./data";
import type { CardAccount, GameState, MarketHistory } from "./types";
import { tickCycle, cycleVariableBias, cycleVolMult, cycleBusinessMult } from "./systems/cycle";
import { maybeTriggerGlobalEvent, tickGlobalEvent } from "./systems/globalEvents";

// =============== UTIL ===============
export const fmt = (n: number) => {
  if (n === undefined || n === null || !isFinite(n)) return "R$ 0";
  n = Math.floor(n);
  if (n < 0) return "-R$ " + Math.abs(n).toLocaleString("pt-BR");
  return "R$ " + n.toLocaleString("pt-BR");
};
export const fmtShort = (n: number) => {
  if (!isFinite(n)) return "—";
  if (Math.abs(n) >= 1e9) return "R$ " + (n / 1e9).toFixed(1) + "B";
  if (Math.abs(n) >= 1e6) return "R$ " + (n / 1e6).toFixed(1) + "M";
  if (Math.abs(n) >= 1e3) return "R$ " + (n / 1e3).toFixed(1) + "K";
  return fmt(n);
};
export const clamp = (v: number, mi: number, ma: number) => Math.max(mi, Math.min(ma, v));
export const rand = (mi: number, ma: number) => Math.floor(Math.random() * (ma - mi + 1)) + mi;
export const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];
export const uid = () => Math.random().toString(36).slice(2, 10);

// =============== ESTADO INICIAL ===============
export function createState(playerName: string, avatar: GameState["avatar"]): GameState {
  const investments: Record<string, number> = {};
  INVEST_TYPES.forEach((it) => (investments[it.id] = 0));
  return {
    playerName,
    avatar,
    money: 50,
    health: 70,
    energy: 80,
    happiness: 50,
    knowledge: 5,
    reputation: 0,
    stress: 10,
    exp: 0,
    totalExp: 0,
    level: 1,
    job: null,
    education: ["medio"],
    completedCourses: [],
    activeCourse: null,
    courseProgress: 0,
    courseDaysLeft: 0,
    businesses: [],
    investments,
    properties: [],
    goods: [],
    equipped: {},
    loans: [],
    cards: [],
    creditScore: 500,
    livingCost: 800,
    ownsHouse: false,
    rentCost: 600,
    day: 1,
    month: 1,
    year: 2024,
    hoursToday: 8,
    actionsToday: 0,
    totalJobs: 0,
    totalEarned: 0,
    totalSpent: 0,
    eventLog: [],
    achievements: [],
    netWorthHistory: [],
    freelancerRep: 0,
    tutorialDone: false,
    comboCount: 0,
    comboMultiplier: 1,
    lastWorkClickAt: 0,
    streakDays: 0,
    lastStreakDay: 0,
    boostUntil: 0,
    boostMultiplier: 1,
    totalClicks: 0,
    idleAccumulated: 0,
    lastIdleTickAt: 0,
  };
}

export function createMarketHistory(): MarketHistory {
  const m: MarketHistory = {};
  INVEST_TYPES.forEach((it) => (m[it.id] = [100]));
  return m;
}

// =============== CÁLCULOS ===============
export function getLevel(s: GameState): number {
  let lv = 1;
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (s.totalExp >= LEVELS[i].xp) { lv = i + 1; break; }
  }
  return lv;
}
export function getLevelData(s: GameState) {
  const lv = getLevel(s);
  const curr = LEVELS[lv - 1].xp;
  const next = lv < LEVELS.length ? LEVELS[lv].xp : LEVELS[LEVELS.length - 1].xp * 1.5;
  return { name: LEVELS[lv - 1].name, level: lv, curr, next, pct: clamp(((s.totalExp - curr) / (next - curr)) * 100, 0, 100) };
}
export function getPropAppreciation(p: { id: string }) {
  const pr = PROPERTIES.find((x) => x.id === p.id);
  return pr?.apreciation ?? 0.003;
}
export function getNetWorth(s: GameState): number {
  let w = s.money;
  for (const k in s.investments) w += s.investments[k];
  s.properties.forEach((p) => {
    const pr = PROPERTIES.find((x) => x.id === p.id);
    if (pr) w += pr.cost * (1 + getPropAppreciation(p) * ((s.day - p.ownedSince) / 30));
  });
  s.businesses.forEach((b) => {
    const bd = BUSINESSES.find((x) => x.id === b.id);
    if (bd) w += bd.cost * b.level;
  });
  s.goods.forEach((gid) => {
    const item = GOODS.find((g) => g.id === gid);
    if (item) w += Math.floor(item.cost * 0.6);
  });
  s.loans.forEach((l) => (w -= l.remaining));
  s.cards.forEach((c) => (w -= c.balance));
  return Math.floor(w);
}
export function getMonthlyIncome(s: GameState): number {
  let inc = 0;
  if (s.job) { const j = JOBS.find((x) => x.id === s.job); if (j) inc += j.salary; }
  s.businesses.forEach((b) => (inc += Math.max(0, b.revenue - b.expenses)));
  s.properties.forEach((p) => {
    const pr = PROPERTIES.find((x) => x.id === p.id);
    if (pr?.rent) inc += pr.rent;
  });
  ["fii", "acoes", "cripto"].forEach((k) => {
    const rate = k === "fii" ? 0.008 : k === "acoes" ? 0.005 : 0.002;
    if (s.investments[k] > 0) inc += Math.floor(s.investments[k] * rate);
  });
  return inc;
}
export function getMonthlyExpenses(s: GameState): number {
  let exp = s.livingCost;
  if (!s.ownsHouse) exp += s.rentCost;
  s.loans.forEach((l) => (exp += l.monthlyPayment));
  s.cards.forEach((c) => {
    const def = CARDS.find((d) => d.type === c.type)!;
    exp += def.annualFeePerMonth;
  });
  return exp;
}
export const canAfford = (s: GameState, cost: number) => s.money >= cost;

// =============== CARTÕES ===============
export function cardLimit(s: GameState, type: CardAccount["type"]): number {
  const def = CARDS.find((d) => d.type === type)!;
  if (def.unlimited) return Infinity;
  const income = getMonthlyIncome(s);
  return Math.floor(def.baseLimit + income * def.incomeMult);
}
export function totalCardDebt(s: GameState) {
  return s.cards.reduce((a, c) => a + c.balance, 0);
}
export function totalCardLimit(s: GameState) {
  return s.cards.reduce((a, c) => a + (isFinite(c.limit) ? c.limit : 50000), 0);
}
export function cardUtilization(s: GameState) {
  const lim = totalCardLimit(s);
  return lim > 0 ? totalCardDebt(s) / lim : 0;
}
export function recomputeScore(s: GameState) {
  // Histórico (60%)
  const history = s.cards.length === 0 ? 0.5 : Math.min(1, s.cards.reduce((a, c) => a + c.monthsOnTime, 0) / Math.max(1, s.cards.length * 12));
  // Utilização (25%) — quanto menor, melhor
  const util = 1 - clamp(cardUtilization(s), 0, 1);
  // Diversidade (15%)
  const diversity = clamp(s.cards.filter((c) => !c.blocked).length / 3, 0, 1);
  const raw = history * 0.6 + util * 0.25 + diversity * 0.15;
  // base 300
  let score = 300 + Math.floor(raw * 700);
  // penaliza inadimplências severas
  score -= s.cards.reduce((a, c) => a + c.totalDefaults * 25, 0);
  s.creditScore = clamp(score, 0, 1000);
}

// =============== PROCESSAMENTO DE TEMPO ===============
export interface ProcessResult {
  toasts: { msg: string; type: "info" | "success" | "warning" | "error" }[];
}

export function advanceTime(s: GameState, hours: number, mh: MarketHistory): ProcessResult {
  const r: ProcessResult = { toasts: [] };
  s.hoursToday += hours;
  s.actionsToday++;
  while (s.hoursToday >= 24) {
    s.hoursToday -= 24;
    processDay(s, mh, r);
  }
  return r;
}

export function processDay(s: GameState, mh: MarketHistory, r: ProcessResult) {
  s.energy = clamp(s.energy + 8, 0, 100);
  s.health = clamp(s.health + 1, 0, 100);
  s.stress = clamp(s.stress - 2, 0, 100);
  s.happiness = clamp(s.happiness - 1, 0, 100);

  if (s.activeCourse) {
    s.courseDaysLeft--;
    s.courseProgress++;
    if (s.courseDaysLeft <= 0) {
      const c = COURSES.find((x) => x.id === s.activeCourse);
      if (c) {
        s.knowledge = clamp(s.knowledge + c.knowledge, 0, 100);
        if (!s.education.includes(c.edu)) s.education.push(c.edu);
        s.completedCourses.push(c.id);
        addLog(s, "success", `Concluiu: ${c.name}`);
        r.toasts.push({ msg: `Curso "${c.name}" concluído! +${c.knowledge} conhecimento`, type: "success" });
      }
      s.activeCourse = null;
      s.courseProgress = 0;
      s.courseDaysLeft = 0;
    }
  }

  tickCycle(s);
  tickGlobalEvent(s, mh);
  const gEv = maybeTriggerGlobalEvent(s, mh);
  if (gEv) r.toasts.push({ msg: gEv, type: "warning" });
  updateMarket(s, mh);
  if (Math.random() < 0.08) triggerEvent(s, r);
  s.day++;
  if (s.day > 30) { s.day = 1; processMonth(s, r); }
  checkAchievements(s, r);
}

export function processMonth(s: GameState, r: ProcessResult) {
  s.month++;
  if (s.month > 12) { s.month = 1; s.year++; }

  // Salário
  if (s.job) {
    const j = JOBS.find((x) => x.id === s.job);
    if (j) { s.money += j.salary; s.totalEarned += j.salary; addLog(s, "money", `Salário ${j.name}: ${fmt(j.salary)}`); }
  }

  // Despesas mensais
  const expenses = getMonthlyExpenses(s);
  s.money -= expenses; s.totalSpent += expenses;
  addLog(s, "warning", `Despesas mensais: ${fmt(expenses)}`);

  // Negócios — agora com ciclo, eficiência, satisfação, valuation
  const cycleMult = cycleBusinessMult(s.economyCycle as any);
  s.businesses.forEach((b) => {
    const bd = BUSINESSES.find((x) => x.id === b.id);
    if (!bd) return;
    if (b.efficiency === undefined) b.efficiency = 70;
    if (b.satisfaction === undefined) b.satisfaction = 70;
    if (b.tier === undefined) b.tier = 1;
    const effMult = 0.6 + (b.efficiency / 100) * 0.8;
    const satMult = 0.7 + (b.satisfaction / 100) * 0.6;
    const mktMult = 1 + (b.marketing - 1) * 0.05;
    const grossRev = Math.floor(b.revenue * effMult * satMult * mktMult * cycleMult);
    const empCost = b.employees * 800;
    const totalExp = b.expenses + empCost;
    const profit = grossRev - totalExp;
    s.money += profit;
    if (profit > 0) { s.totalEarned += profit; addLog(s, "money", `Lucro ${bd.name}: ${fmt(profit)}`); }
    else addLog(s, "warning", `Prejuízo ${bd.name}: ${fmt(Math.abs(profit))}`);
    // valuation = receita anual × múltiplo
    b.valuation = Math.floor(grossRev * 12 * (1.5 + b.tier * 0.5));
    // desgaste natural
    b.efficiency = clamp(b.efficiency - 1, 20, 100);
    b.satisfaction = clamp(b.satisfaction - (b.marketing < 2 ? 2 : 0.5), 10, 100);
    if (Math.random() < 0.05 && b.level < 5) { b.revenue = Math.floor(b.revenue * 0.95); addLog(s, "error", `${bd.name} sofreu queda nas vendas!`); }
    if (Math.random() < 0.3 && b.marketing > 2) b.revenue = Math.floor(b.revenue * 1.03);
  });

  // Empréstimos
  s.loans = s.loans.filter((l) => {
    s.money -= l.monthlyPayment;
    l.remaining = Math.max(0, l.remaining - l.monthlyPayment);
    l.monthsLeft--;
    addLog(s, "warning", `Parcela empréstimo: ${fmt(l.monthlyPayment)}`);
    return l.monthsLeft > 0 && l.remaining > 0;
  });

  // Aluguel de imóveis próprios
  s.properties.forEach((p) => {
    const pr = PROPERTIES.find((x) => x.id === p.id);
    if (pr?.rent) { s.money += pr.rent; s.totalEarned += pr.rent; addLog(s, "money", `Aluguel ${pr.name}: ${fmt(pr.rent)}`); }
  });

  // Renda fixa
  (["poupanca", "tesouro", "cdb"] as const).forEach((k) => {
    if (s.investments[k] > 0) {
      const it = INVEST_TYPES.find((t) => t.id === k);
      if (it) s.investments[k] += Math.floor(s.investments[k] * it.ret);
    }
  });

  // === FATURA DE CARTÃO ===
  s.cards.forEach((c) => {
    if (c.balance <= 0) {
      c.monthsOnTime = Math.min(99, c.monthsOnTime + 1);
      c.monthsLate = 0;
      return;
    }
    const def = CARDS.find((d) => d.type === c.type)!;
    const minPay = Math.max(50, Math.ceil(c.balance * 0.15));
    if (s.money >= c.balance) {
      // paga total
      s.money -= c.balance;
      s.totalSpent += c.balance;
      addLog(s, "money", `Fatura ${def.name} quitada: ${fmt(c.balance)}`);
      c.balance = 0;
      c.monthsOnTime = Math.min(99, c.monthsOnTime + 1);
      c.monthsLate = 0;
      // aumenta limite a cada 6 meses bem
      if (c.monthsOnTime % 6 === 0 && !def.unlimited) {
        c.limit = Math.floor(c.limit * 1.15);
        r.toasts.push({ msg: `Limite do ${def.name} aumentado!`, type: "info" });
      }
    } else if (s.money >= minPay) {
      s.money -= minPay;
      s.totalSpent += minPay;
      // juros sobre o restante
      const rest = c.balance - minPay;
      const interest = Math.floor(rest * def.monthlyInterest);
      c.balance = rest + interest;
      addLog(s, "warning", `Pagou mínimo do ${def.name}: ${fmt(minPay)}. Juros: ${fmt(interest)}`);
      s.stress = clamp(s.stress + 5, 0, 100);
      c.monthsLate = (c.monthsLate || 0) + 1;
      c.monthsOnTime = 0;
    } else {
      // inadimplência
      const interest = Math.floor(c.balance * def.monthlyInterest * 1.5);
      c.balance += interest;
      c.totalDefaults++;
      c.monthsLate = (c.monthsLate || 0) + 1;
      c.monthsOnTime = 0;
      s.stress = clamp(s.stress + 12, 0, 100);
      addLog(s, "error", `Inadimplência no ${def.name}! Juros: ${fmt(interest)}`);
      if (c.monthsLate >= 3) {
        c.blocked = true;
        addLog(s, "error", `${def.name} foi bloqueado por inadimplência!`);
        r.toasts.push({ msg: `${def.name} bloqueado!`, type: "error" });
      }
    }
  });
  recomputeScore(s);

  // Snapshot patrimônio
  s.netWorthHistory.push({ day: s.day, month: s.month, year: s.year, value: getNetWorth(s) });
  if (s.netWorthHistory.length > 60) s.netWorthHistory.shift();

  s.livingCost = Math.floor(s.livingCost * 1.01);
  checkAchievements(s, r);
  r.toasts.push({ msg: `Mês ${s.month}/${s.year} processado`, type: "info" });
}

export function updateMarket(s: GameState, mh: MarketHistory) {
  const bias = cycleVariableBias(s.economyCycle as any);
  const volMult = cycleVolMult(s.economyCycle as any);
  INVEST_TYPES.forEach((it) => {
    let h = mh[it.id];
    if (!h) { h = mh[it.id] = [100]; }
    const last = h[h.length - 1];
    if (it.type === "variable") {
      const drift = it.ret / 30 + bias;
      const change = drift + it.vol * volMult * (Math.random() + Math.random() + Math.random() - 1.5) * 1.2;
      const newPrice = Math.max(1, last * (1 + change));
      h.push(newPrice);
      if (h.length > 90) h.shift();
      if (s.investments[it.id] > 0) {
        const ratio = newPrice / last;
        s.investments[it.id] = Math.floor(s.investments[it.id] * ratio);
      }
    } else {
      h.push(last * (1 + it.vol * (Math.random() - 0.5)));
      if (h.length > 90) h.shift();
    }
  });
}

export function triggerEvent(s: GameState, r: ProcessResult) {
  const candidates = EVENTS.filter((e) => Math.random() < e.prob * 5);
  if (!candidates.length) return;
  const ev = pick(candidates);
  const result = ev.effect(s);
  addLog(s, ev.negative ? "error" : "success", `${ev.name}: ${result}`);
  r.toasts.push({ msg: `${ev.name}: ${result}`, type: ev.negative ? "error" : "success" });
}

export function addLog(s: GameState, type: GameState["eventLog"][number]["type"], text: string) {
  s.eventLog.unshift({ type, text, day: s.day, month: s.month });
  if (s.eventLog.length > 50) s.eventLog.pop();
}

export function checkAchievements(s: GameState, r: ProcessResult) {
  ACHIEVEMENTS.forEach((a) => {
    if (!s.achievements.includes(a.id) && a.check(s)) {
      s.achievements.push(a.id);
      r.toasts.push({ msg: `Conquista: ${a.name}`, type: "success" });
    }
  });
}

export function gainExp(s: GameState, amount: number, r: ProcessResult) {
  s.exp += amount;
  s.totalExp += amount;
  const newLv = getLevel(s);
  if (newLv > s.level) {
    s.level = newLv;
    r.toasts.push({ msg: `Nível ${newLv} — ${getLevelData(s).name}`, type: "success" });
  } else {
    s.level = newLv;
  }
}
