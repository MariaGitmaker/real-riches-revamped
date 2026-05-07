import { create } from "zustand";
import { supabase } from "@/integrations/supabase/client";
import {
  advanceTime as engAdvance,
  cardLimit,
  createMarketHistory,
  createState,
  fmt,
  gainExp,
  getMonthlyExpenses,
  getMonthlyIncome,
  getNetWorth,
  recomputeScore,
  uid,
  type ProcessResult,
} from "./engine";
import { BUSINESSES, CARDS, COURSES, FREELANCES, GOODS, INVEST_TYPES, JOBS, LIFE_ACTIONS, PROPERTIES } from "./data";
import type { CardAccount, GameState, MarketHistory } from "./types";
import { toast } from "sonner";
import { sound } from "./sound";
import { ensureBehavior, nudge } from "./systems/behavior";

type Toast = ProcessResult["toasts"][number];

interface StoreState {
  state: GameState | null;
  market: MarketHistory;
  userId: string | null;
  loading: boolean;

  // lifecycle
  setUser: (id: string | null) => void;
  loadCloud: () => Promise<boolean>;
  saveCloud: () => Promise<void>;
  newGame: (name: string, avatar: GameState["avatar"]) => void;
  reset: () => void;

  // generic
  applyToasts: (r: ProcessResult) => void;
  mutate: (fn: (s: GameState, m: MarketHistory) => ProcessResult | void) => void;

  // time
  advanceHours: (h: number) => void;
  advanceDays: (d: number) => void;

  // jobs / education / freelance
  applyForJob: (id: string) => void;
  quitJob: () => void;
  workShift: () => void;
  startCourse: (id: string) => void;
  doFreelance: (id: string) => void;

  // investments
  invest: (id: string, amount: number) => void;
  withdraw: (id: string, amount: number) => void;

  // business
  buyBusiness: (id: string) => void;
  upgradeBusiness: (idx: number) => void;
  bizAction: (idx: number, action: "marketing" | "hire" | "fire" | "expand" | "innovate") => void;

  // properties / goods / life
  buyProperty: (id: string) => void;
  buyGood: (id: string, withCardId?: string) => void;
  equipGood: (id: string) => void;
  doLifeAction: (id: string, withCardId?: string) => void;

  // bank
  takeLoan: (amount: number, months: number) => void;
  requestCard: (type: CardAccount["type"]) => void;
  payCard: (cardId: string, amount: number) => void;
  closeCard: (cardId: string) => void;

  // settings
  finishTutorial: () => void;
  renameAvatar: (parts: Partial<GameState["avatar"]>) => void;
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;

const showToasts = (toasts: Toast[]) => {
  toasts.forEach((t) => {
    const fn = t.type === "error" ? toast.error : t.type === "warning" ? toast.warning : t.type === "success" ? toast.success : toast.info;
    fn(t.msg);
    if (t.type === "success") sound.success();
    else if (t.type === "error") sound.error();
    else sound.click();
  });
};

export const useGame = create<StoreState>((set, get) => ({
  state: null,
  market: {},
  userId: null,
  loading: false,

  setUser: (id) => set({ userId: id }),

  applyToasts: (r) => showToasts(r.toasts),

  newGame: (name, avatar) => {
    const state = createState(name, avatar);
    const market = createMarketHistory();
    set({ state, market });
    get().saveCloud();
  },

  reset: () => set({ state: null, market: {} }),

  loadCloud: async () => {
    const userId = get().userId;
    if (!userId) return false;
    set({ loading: true });
    const { data, error } = await supabase
      .from("game_saves")
      .select("state, market")
      .eq("user_id", userId)
      .maybeSingle();
    set({ loading: false });
    if (error || !data) return false;
    // Merge defaults para retrocompat com saves antigos
    const defaults = createState("", (data.state as any).avatar);
    const merged = { ...defaults, ...(data.state as unknown as GameState) } as GameState;
    
    // --- Sistema de Estagnação por Inatividade ---
    const now = Date.now();
    if (merged.lastLoginAt) {
      const msOffline = now - merged.lastLoginAt;
      const daysOffline = Math.floor(msOffline / (1000 * 60 * 60 * 24));
      
      if (daysOffline >= 7) {
        const penalty = Math.min(30, (daysOffline - 6) * 2); // perde 2% a cada dia extra após 7, max 30%
        merged.businesses.forEach(b => {
          b.efficiency = Math.max(20, (b.efficiency ?? 70) - penalty);
          b.satisfaction = Math.max(10, (b.satisfaction ?? 70) - penalty);
        });
        
        merged.eventLog.unshift({
          type: "warning",
          text: `Você ficou ${daysOffline} dias offline. Seus negócios perderam ritmo e eficiência.`,
          day: merged.day, month: merged.month
        });
        
        setTimeout(() => toast.warning(`Você ficou ${daysOffline} dias inativo. Negócios sofreram leve estagnação.`), 1500);
      }
    }
    merged.lastLoginAt = now;
    // ---------------------------------------------
    
    set({ state: merged, market: (data.market as unknown as MarketHistory) ?? {} });
    return true;
  },

  saveCloud: async () => {
    const { userId, state, market } = get();
    if (!userId || !state) return;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      const statePayload = { ...state, lastLoginAt: Date.now() };
      await supabase.from("game_saves").upsert({
        user_id: userId,
        state: statePayload as unknown as never,
        market: market as unknown as never,
        updated_at: new Date().toISOString(),
      });
    }, 1000);
  },

  mutate: (fn) => {
    const { state, market } = get();
    if (!state) return;
    const r: ProcessResult = { toasts: [] };
    const out = fn(state, market);
    if (out && out.toasts) r.toasts.push(...out.toasts);
    set({ state: { ...state }, market: { ...market } });
    if (r.toasts.length) showToasts(r.toasts);
    get().saveCloud();
  },

  advanceHours: (h) => {
    const { state, market } = get();
    if (!state) return;
    const r = engAdvance(state, h, market);
    set({ state: { ...state }, market: { ...market } });
    showToasts(r.toasts);
    get().saveCloud();
  },

  advanceDays: (d) => {
    const { state, market } = get();
    if (!state) return;
    const r = engAdvance(state, d * 24, market);
    set({ state: { ...state }, market: { ...market } });
    showToasts(r.toasts);
    get().saveCloud();
  },

  applyForJob: (id) => get().mutate((s) => {
    const j = JOBS.find((x) => x.id === id);
    if (!j) return;
    const eduOk = !j.req.edu || s.education.includes(j.req.edu);
    if (s.level < j.req.level || !eduOk || s.reputation < j.req.rep || s.totalExp < j.req.exp) {
      return { toasts: [{ msg: "Você não atende aos requisitos.", type: "error" }] };
    }
    s.job = j.id;
    s.totalJobs++;
    return { toasts: [{ msg: `Contratado como ${j.name}!`, type: "success" }] };
  }),

  quitJob: () => get().mutate((s) => { s.job = null; return { toasts: [{ msg: "Você pediu demissão.", type: "warning" }] }; }),

  workShift: () => get().mutate((s, m) => {
    if (!s.job) return { toasts: [{ msg: "Você não tem emprego.", type: "error" }] };
    const j = JOBS.find((x) => x.id === s.job)!;
    if (s.energy < j.energy) return { toasts: [{ msg: "Energia insuficiente.", type: "warning" }] };
    s.energy -= j.energy;
    s.stress = Math.min(100, s.stress + j.stress);
    const r: ProcessResult = { toasts: [] };
    gainExp(s, j.exp, r);
    const bonus = Math.floor(j.salary * 0.02);
    s.money += bonus; s.totalEarned += bonus;
    engAdvance(s, 8, m);
    return { toasts: [...r.toasts, { msg: `Turno concluído. Bônus: ${fmt(bonus)}`, type: "success" }] };
  }),

  startCourse: (id) => get().mutate((s) => {
    const c = COURSES.find((x) => x.id === id);
    if (!c) return;
    if (s.activeCourse) return { toasts: [{ msg: "Já há um curso em andamento.", type: "warning" }] };
    if (s.money < c.cost) return { toasts: [{ msg: "Dinheiro insuficiente.", type: "error" }] };
    s.money -= c.cost; s.totalSpent += c.cost;
    s.activeCourse = c.id; s.courseProgress = 0; s.courseDaysLeft = c.days;
    return { toasts: [{ msg: `Matriculado em ${c.name}`, type: "success" }] };
  }),

  doFreelance: (id) => get().mutate((s, m) => {
    const f = FREELANCES.find((x) => x.id === id);
    if (!f) return;
    if (s.energy < f.energy) return { toasts: [{ msg: "Energia insuficiente.", type: "warning" }] };
    s.energy -= f.energy;
    if (Math.random() < f.risk) return { toasts: [{ msg: `${f.name} deu errado, sem pagamento.`, type: "error" }] };
    const earn = f.income;
    s.money += earn; s.totalEarned += earn;
    s.freelancerRep += f.rep;
    const r: ProcessResult = { toasts: [] };
    gainExp(s, Math.floor(f.income / 50), r);
    engAdvance(s, f.time * 8, m);
    return { toasts: [...r.toasts, { msg: `${f.name}: +${fmt(earn)}`, type: "success" }] };
  }),

  invest: (id, amount) => get().mutate((s) => {
    const it = INVEST_TYPES.find((x) => x.id === id);
    if (!it || amount < it.min || s.money < amount) {
      return { toasts: [{ msg: "Valor inválido ou abaixo do mínimo.", type: "error" }] };
    }
    s.money -= amount; s.investments[id] = (s.investments[id] || 0) + amount;
    ensureBehavior(s);
    nudge(s, "discipline", 1);
    if (it.type === "variable") nudge(s, "riskAppetite", 2);
    return { toasts: [{ msg: `Investido ${fmt(amount)} em ${it.name}`, type: "success" }] };
  }),

  withdraw: (id, amount) => get().mutate((s) => {
    if ((s.investments[id] || 0) < amount) return { toasts: [{ msg: "Saldo insuficiente.", type: "error" }] };
    s.investments[id] -= amount; s.money += amount;
    nudge(s, "fearMissingOut", 1);
    return { toasts: [{ msg: `Resgatado ${fmt(amount)}`, type: "success" }] };
  }),

  buyBusiness: (id) => get().mutate((s) => {
    const b = BUSINESSES.find((x) => x.id === id); if (!b) return;
    if (s.level < b.req.level) return { toasts: [{ msg: "Nível insuficiente.", type: "error" }] };
    if (b.req.knowledge && s.knowledge < b.req.knowledge) return { toasts: [{ msg: "Conhecimento insuficiente.", type: "error" }] };
    if (b.req.edu && !s.education.includes(b.req.edu)) return { toasts: [{ msg: "Formação requerida em falta.", type: "error" }] };
    if (s.money < b.cost) return { toasts: [{ msg: "Dinheiro insuficiente.", type: "error" }] };
    s.money -= b.cost; s.totalSpent += b.cost;
    s.businesses.push({ id: b.id, level: 1, employees: b.emp, marketing: 1, revenue: b.rev, expenses: b.exp });
    return { toasts: [{ msg: `Negócio "${b.name}" aberto!`, type: "success" }] };
  }),

  upgradeBusiness: (idx) => get().mutate((s) => {
    const b = s.businesses[idx]; if (!b) return;
    const def = BUSINESSES.find((x) => x.id === b.id)!;
    const cost = Math.floor(def.cost * 0.6 * b.level);
    if (s.money < cost) return { toasts: [{ msg: "Dinheiro insuficiente para upgrade.", type: "error" }] };
    s.money -= cost; s.totalSpent += cost;
    b.level++; b.revenue = Math.floor(b.revenue * 1.4); b.expenses = Math.floor(b.expenses * 1.2);
    if (b.level % 2 === 0 && (b.tier ?? 1) < 5) b.tier = ((b.tier ?? 1) + 1) as any;
    return { toasts: [{ msg: `${def.name} → nível ${b.level}!`, type: "success" }] };
  }),

  bizAction: (idx, action) => get().mutate((s) => {
    const b = s.businesses[idx]; if (!b) return;
    const def = BUSINESSES.find((x) => x.id === b.id)!;
    if (b.efficiency === undefined) b.efficiency = 70;
    if (b.satisfaction === undefined) b.satisfaction = 70;
    if (b.tier === undefined) b.tier = 1;
    switch (action) {
      case "marketing": {
        const cost = Math.floor(def.cost * 0.05 * b.level);
        if (s.money < cost) return { toasts: [{ msg: "Dinheiro insuficiente.", type: "error" }] };
        s.money -= cost; s.totalSpent += cost;
        b.marketing++;
        b.revenue = Math.floor(b.revenue * 1.06);
        b.satisfaction = Math.min(100, b.satisfaction + 4);
        return { toasts: [{ msg: `Campanha de marketing iniciada (${fmt(cost)})`, type: "success" }] };
      }
      case "hire": {
        const cost = 1500;
        if (s.money < cost) return { toasts: [{ msg: "Dinheiro insuficiente.", type: "error" }] };
        s.money -= cost; s.totalSpent += cost;
        b.employees++;
        b.efficiency = Math.min(100, b.efficiency + 6);
        b.satisfaction = Math.min(100, b.satisfaction + 2);
        return { toasts: [{ msg: "Novo funcionário contratado", type: "success" }] };
      }
      case "fire": {
        if (b.employees <= 1) return { toasts: [{ msg: "Equipe mínima atingida.", type: "warning" }] };
        b.employees--;
        b.efficiency = Math.max(20, b.efficiency - 5);
        b.satisfaction = Math.max(10, b.satisfaction - 8);
        return { toasts: [{ msg: "Funcionário desligado", type: "warning" }] };
      }
      case "expand": {
        const cost = Math.floor(def.cost * 0.8);
        if (s.money < cost) return { toasts: [{ msg: "Capital insuficiente para expandir.", type: "error" }] };
        if ((b.tier ?? 1) >= 5) return { toasts: [{ msg: "Tier máximo atingido.", type: "warning" }] };
        s.money -= cost; s.totalSpent += cost;
        b.tier = ((b.tier ?? 1) + 1) as any;
        b.revenue = Math.floor(b.revenue * 1.6);
        b.expenses = Math.floor(b.expenses * 1.3);
        b.employees += 5;
        const tierNames = ["Loja", "Rede", "Franquia", "Multinacional", "Conglomerado"];
        return { toasts: [{ msg: `${def.name} agora é uma ${tierNames[(b.tier as number) - 1]}!`, type: "success" }] };
      }
      case "innovate": {
        const cost = Math.floor(def.cost * 0.15 * b.level);
        if (s.money < cost) return { toasts: [{ msg: "Dinheiro insuficiente.", type: "error" }] };
        if (s.knowledge < 25) return { toasts: [{ msg: "Conhecimento insuficiente para inovar.", type: "warning" }] };
        s.money -= cost; s.totalSpent += cost;
        b.efficiency = Math.min(100, b.efficiency + 12);
        b.revenue = Math.floor(b.revenue * 1.08);
        return { toasts: [{ msg: `Inovação aplicada em ${def.name}!`, type: "success" }] };
      }
    }
  }),

  buyProperty: (id) => get().mutate((s) => {
    const p = PROPERTIES.find((x) => x.id === id); if (!p) return;
    if (s.money < p.cost) return { toasts: [{ msg: "Dinheiro insuficiente.", type: "error" }] };
    s.money -= p.cost; s.totalSpent += p.cost;
    s.properties.push({ id: p.id, ownedSince: s.day });
    if (p.type === "residencial" && !s.ownsHouse) { s.ownsHouse = true; s.rentCost = 0; }
    return { toasts: [{ msg: `${p.name} comprado!`, type: "success" }] };
  }),

  buyGood: (id, withCardId) => get().mutate((s) => {
    const g = GOODS.find((x) => x.id === id); if (!g) return;
    if (withCardId) {
      const c = s.cards.find((x) => x.id === withCardId);
      if (!c || c.blocked) return { toasts: [{ msg: "Cartão indisponível.", type: "error" }] };
      if (c.balance + g.cost > c.limit) return { toasts: [{ msg: "Limite do cartão insuficiente.", type: "error" }] };
      const def = CARDS.find((d) => d.type === c.type)!;
      const cb = Math.floor(g.cost * def.cashback);
      c.balance += g.cost - cb;
    } else {
      if (s.money < g.cost) return { toasts: [{ msg: "Dinheiro insuficiente.", type: "error" }] };
      s.money -= g.cost;
    }
    s.totalSpent += g.cost;
    if (!s.goods.includes(g.id)) s.goods.push(g.id);
    s.happiness = Math.min(100, s.happiness + g.happy);
    s.reputation = Math.min(100, s.reputation + g.rep);
    if (g.special === "moradia") { s.ownsHouse = true; s.rentCost = 0; }
    return { toasts: [{ msg: `Comprou ${g.name}`, type: "success" }] };
  }),

  equipGood: (id) => get().mutate((s) => {
    const g = GOODS.find((x) => x.id === id);
    if (!g || !g.equipSlot || !s.goods.includes(id)) return;
    s.equipped[g.equipSlot] = id;
    if (g.equipSlot === "outfit") s.avatar.outfit = id;
    if (g.equipSlot === "watch") s.avatar.watch = id;
    if (g.equipSlot === "accessory") s.avatar.accessory = id;
    return { toasts: [{ msg: `Equipado: ${g.name}`, type: "success" }] };
  }),

  doLifeAction: (id, withCardId) => get().mutate((s) => {
    const a = LIFE_ACTIONS.find((x) => x.id === id); if (!a) return;
    if (a.cost > 0) {
      if (withCardId) {
        const c = s.cards.find((x) => x.id === withCardId);
        if (!c || c.blocked) return { toasts: [{ msg: "Cartão indisponível.", type: "error" }] };
        if (c.balance + a.cost > c.limit) return { toasts: [{ msg: "Limite do cartão insuficiente.", type: "error" }] };
        c.balance += a.cost;
      } else {
        if (s.money < a.cost) return { toasts: [{ msg: "Dinheiro insuficiente.", type: "error" }] };
        s.money -= a.cost;
      }
      s.totalSpent += a.cost;
    }
    s.energy = Math.max(0, Math.min(100, s.energy + a.energy));
    s.happiness = Math.max(0, Math.min(100, s.happiness + a.happy));
    s.health = Math.max(0, Math.min(100, s.health + a.health));
    return { toasts: [{ msg: a.name, type: "info" }] };
  }),

  takeLoan: (amount, months) => get().mutate((s) => {
    const rate = 0.025;
    const total = Math.floor(amount * (1 + rate * months));
    const monthlyPayment = Math.ceil(total / months);
    s.money += amount; s.totalEarned += amount;
    s.loans.push({ amount, total, remaining: total, monthlyPayment, monthsLeft: months, interestRate: rate });
    nudge(s, "impulsivity", 2);
    nudge(s, "discipline", -2);
    return { toasts: [{ msg: `Empréstimo de ${fmt(amount)} aprovado.`, type: "success" }] };
  }),

  requestCard: (type) => get().mutate((s) => {
    const def = CARDS.find((d) => d.type === type)!;
    if (s.cards.some((c) => c.type === type)) return { toasts: [{ msg: "Você já tem esse cartão.", type: "warning" }] };
    if (s.creditScore < def.scoreReq) return { toasts: [{ msg: `Score insuficiente (precisa ${def.scoreReq}+).`, type: "error" }] };
    const limit = cardLimit(s, type);
    s.cards.push({
      id: uid(), type, limit, balance: 0, monthsOnTime: 0, monthsLate: 0,
      totalDefaults: 0, blocked: false, openedDay: s.day,
    });
    s.reputation = Math.min(100, s.reputation + def.reputation);
    s.happiness = Math.min(100, s.happiness + def.happiness);
    recomputeScore(s);
    return { toasts: [{ msg: `${def.name} aprovado!`, type: "success" }] };
  }),

  payCard: (cardId, amount) => get().mutate((s) => {
    const c = s.cards.find((x) => x.id === cardId); if (!c) return;
    const pay = Math.min(amount, s.money, c.balance);
    if (pay <= 0) return { toasts: [{ msg: "Valor inválido.", type: "error" }] };
    s.money -= pay; s.totalSpent += pay; c.balance -= pay;
    if (c.balance === 0) { c.monthsLate = 0; c.blocked = false; }
    recomputeScore(s);
    return { toasts: [{ msg: `Pagou ${fmt(pay)} no cartão.`, type: "success" }] };
  }),

  closeCard: (cardId) => get().mutate((s) => {
    const c = s.cards.find((x) => x.id === cardId); if (!c) return;
    if (c.balance > 0) return { toasts: [{ msg: "Quite a fatura antes de cancelar.", type: "warning" }] };
    s.cards = s.cards.filter((x) => x.id !== cardId);
    recomputeScore(s);
    return { toasts: [{ msg: "Cartão cancelado.", type: "info" }] };
  }),

  finishTutorial: () => get().mutate((s) => { s.tutorialDone = true; }),
  renameAvatar: (parts) => get().mutate((s) => { s.avatar = { ...s.avatar, ...parts }; }),
}));

// Helpers expostos
export { fmt, getMonthlyExpenses, getMonthlyIncome, getNetWorth };
