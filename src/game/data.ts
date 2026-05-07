// Catálogos do jogo (preservam todos os valores do HTML original).
import type { CardAccount } from "./types";

export const LEVELS = [
  { name: "Iniciante", xp: 0 },
  { name: "Trabalhador", xp: 80 },
  { name: "Profissional", xp: 250 },
  { name: "Especialista", xp: 550 },
  { name: "Gerente", xp: 1000 },
  { name: "Executivo", xp: 1800 },
  { name: "Empreendedor", xp: 3000 },
  { name: "Investidor", xp: 5000 },
  { name: "Magnata", xp: 8500 },
  { name: "Bilionário", xp: 14000 },
  { name: "Trilionário", xp: 25000 },
  { name: "Imperador Financeiro", xp: 45000 },
  { name: "Oligarca Global", xp: 80000 },
  { name: "Lenda", xp: 150000 },
  { name: "Mito", xp: 300000 },
];

export interface JobDef {
  id: string; name: string; salary: number; energy: number; stress: number; exp: number;
  req: { level: number; edu: string; rep: number; exp: number };
}
export const JOBS: JobDef[] = [
  { id: "entregador", name: "Entregador de App", salary: 1400, energy: 20, stress: 8, exp: 5, req: { level: 1, edu: "", rep: 0, exp: 0 } },
  { id: "caixa", name: "Operador de Caixa", salary: 1500, energy: 22, stress: 10, exp: 6, req: { level: 1, edu: "", rep: 0, exp: 0 } },
  { id: "atendente", name: "Atendente", salary: 1600, energy: 20, stress: 12, exp: 7, req: { level: 1, edu: "", rep: 5, exp: 20 } },
  { id: "vendedor", name: "Vendedor", salary: 2200, energy: 22, stress: 15, exp: 10, req: { level: 2, edu: "", rep: 10, exp: 50 } },
  { id: "aux_adm", name: "Auxiliar Administrativo", salary: 2400, energy: 20, stress: 12, exp: 8, req: { level: 2, edu: "", rep: 10, exp: 40 } },
  { id: "assist_fin", name: "Assistente Financeiro", salary: 3500, energy: 22, stress: 16, exp: 12, req: { level: 3, edu: "curso_fin", rep: 20, exp: 120 } },
  { id: "social_media", name: "Gestor de Social Media", salary: 3800, energy: 20, stress: 14, exp: 10, req: { level: 3, edu: "curso_mkt", rep: 15, exp: 100 } },
  { id: "analista", name: "Analista de Sistemas", salary: 6000, energy: 24, stress: 18, exp: 15, req: { level: 4, edu: "superior", rep: 25, exp: 250 } },
  { id: "analista_fin", name: "Analista Financeiro", salary: 7000, energy: 24, stress: 20, exp: 15, req: { level: 4, edu: "superior_fin", rep: 30, exp: 280 } },
  { id: "gerente", name: "Gerente de Área", salary: 10000, energy: 26, stress: 25, exp: 20, req: { level: 5, edu: "superior", rep: 45, exp: 500 } },
  { id: "diretor", name: "Diretor de Operações", salary: 18000, energy: 28, stress: 28, exp: 25, req: { level: 6, edu: "mba", rep: 60, exp: 900 } },
  { id: "executivo", name: "Executivo Sênior", salary: 35000, energy: 30, stress: 30, exp: 30, req: { level: 7, edu: "mba", rep: 80, exp: 1500 } },
  { id: "ceo", name: "CEO de Corporação", salary: 80000, energy: 32, stress: 35, exp: 40, req: { level: 8, edu: "mba", rep: 95, exp: 3000 } },
];

export interface CourseDef { id: string; name: string; cost: number; days: number; knowledge: number; edu: string; area: string; }
export const COURSES: CourseDef[] = [
  { id: "ingles", name: "Inglês Básico", cost: 300, days: 10, knowledge: 8, edu: "ingles", area: "geral" },
  { id: "excel", name: "Excel Avançado", cost: 200, days: 7, knowledge: 6, edu: "excel", area: "financas" },
  { id: "fin_pessoal", name: "Finanças Pessoais", cost: 150, days: 5, knowledge: 10, edu: "fin_pessoal", area: "financas" },
  { id: "mkt_digital", name: "Marketing Digital", cost: 500, days: 15, knowledge: 12, edu: "curso_mkt", area: "marketing" },
  { id: "prog_basico", name: "Programação Básica", cost: 400, days: 20, knowledge: 15, edu: "curso_prog", area: "tecnologia" },
  { id: "prog_avanc", name: "Programação Avançada", cost: 800, days: 25, knowledge: 18, edu: "curso_prog_avanc", area: "tecnologia" },
  { id: "gestao_proj", name: "Gestão de Projetos", cost: 600, days: 12, knowledge: 10, edu: "gestao_proj", area: "administracao" },
  { id: "invest_basico", name: "Investimentos Básicos", cost: 350, days: 10, knowledge: 12, edu: "curso_fin", area: "financas" },
  { id: "invest_avanc", name: "Investimentos Avançados", cost: 1200, days: 20, knowledge: 20, edu: "curso_fin_avanc", area: "financas" },
  { id: "faculdade_adm", name: "Faculdade de Administração", cost: 800, days: 120, knowledge: 50, edu: "superior", area: "administracao" },
  { id: "faculdade_fin", name: "Faculdade de Finanças", cost: 900, days: 120, knowledge: 55, edu: "superior_fin", area: "financas" },
  { id: "faculdade_cc", name: "Ciência da Computação", cost: 1000, days: 150, knowledge: 60, edu: "superior_cc", area: "tecnologia" },
  { id: "mba", name: "MBA em Gestão Empresarial", cost: 5000, days: 90, knowledge: 40, edu: "mba", area: "administracao" },
];

export interface FreelanceDef { id: string; name: string; income: number; energy: number; time: number; risk: number; rep: number; req: { level?: number; knowledge?: number; edu?: string }; }
export const FREELANCES: FreelanceDef[] = [
  { id: "delivery", name: "Delivery", income: 80, energy: 15, time: 1, risk: 0.05, rep: 0, req: { level: 1 } },
  { id: "design_basic", name: "Design Básico", income: 200, energy: 18, time: 1, risk: 0.1, rep: 1, req: { level: 2, knowledge: 10 } },
  { id: "social_media_free", name: "Gestão de Redes", income: 350, energy: 20, time: 1, risk: 0.12, rep: 2, req: { level: 2, knowledge: 12 } },
  { id: "copywriting", name: "Copywriting", income: 400, energy: 18, time: 1, risk: 0.15, rep: 2, req: { level: 3, knowledge: 15 } },
  { id: "prog_freelance", name: "Programação Freelance", income: 800, energy: 25, time: 2, risk: 0.18, rep: 3, req: { level: 4, knowledge: 30, edu: "curso_prog" } },
  { id: "consultoria", name: "Consultoria", income: 2000, energy: 22, time: 2, risk: 0.2, rep: 5, req: { level: 5, knowledge: 40, edu: "superior" } },
  { id: "mentorship", name: "Mentoria", income: 3000, energy: 15, time: 1, risk: 0.05, rep: 4, req: { level: 6, knowledge: 50, edu: "mba" } },
];

export interface BusinessDef { id: string; name: string; cost: number; rev: number; exp: number; emp: number; req: { level: number; knowledge?: number; edu?: string }; icon: string; }
export const BUSINESSES: BusinessDef[] = [
  { id: "lanchonete", name: "Lanchonete", cost: 20000, rev: 4000, exp: 2200, emp: 2, req: { level: 3, knowledge: 20 }, icon: "Sandwich" },
  { id: "loja_roupa", name: "Loja de Roupas", cost: 35000, rev: 7000, exp: 3800, emp: 3, req: { level: 4, knowledge: 25 }, icon: "Shirt" },
  { id: "cafeteria", name: "Cafeteria", cost: 50000, rev: 10000, exp: 5000, emp: 4, req: { level: 4, knowledge: 30 }, icon: "Coffee" },
  { id: "agencia_mkt", name: "Agência de Marketing", cost: 80000, rev: 18000, exp: 9000, emp: 6, req: { level: 5, knowledge: 35, edu: "curso_mkt" }, icon: "Megaphone" },
  { id: "ecomm", name: "E-commerce", cost: 60000, rev: 15000, exp: 7000, emp: 3, req: { level: 5, knowledge: 30 }, icon: "ShoppingCart" },
  { id: "restaurante", name: "Restaurante", cost: 150000, rev: 35000, exp: 18000, emp: 10, req: { level: 6, knowledge: 40 }, icon: "Utensils" },
  { id: "startup_tech", name: "Startup de Tecnologia", cost: 300000, rev: 80000, exp: 35000, emp: 15, req: { level: 7, knowledge: 50, edu: "superior_cc" }, icon: "Cpu" },
  { id: "consultoria_emp", name: "Empresa de Consultoria", cost: 200000, rev: 55000, exp: 20000, emp: 8, req: { level: 6, knowledge: 45, edu: "mba" }, icon: "Handshake" },
  { id: "imobiliaria", name: "Imobiliária", cost: 500000, rev: 120000, exp: 50000, emp: 20, req: { level: 8, knowledge: 55, edu: "mba" }, icon: "Building2" },
  { id: "fintech", name: "Fintech", cost: 1000000, rev: 280000, exp: 100000, emp: 40, req: { level: 9, knowledge: 65, edu: "superior_cc" }, icon: "Coins" },
];

export interface InvestDef { id: string; name: string; type: "fixed" | "variable"; risk: number; ret: number; min: number; vol: number; icon: string; }
export const INVEST_TYPES: InvestDef[] = [
  { id: "poupanca", name: "Poupança", type: "fixed", risk: 0, ret: 0.005, min: 50, vol: 0, icon: "PiggyBank" },
  { id: "tesouro", name: "Tesouro Selic", type: "fixed", risk: 0.05, ret: 0.008, min: 100, vol: 0.001, icon: "Landmark" },
  { id: "cdb", name: "CDB", type: "fixed", risk: 0.08, ret: 0.01, min: 500, vol: 0.001, icon: "FileText" },
  { id: "fii", name: "Fundos Imobiliários", type: "variable", risk: 0.35, ret: 0.012, min: 1000, vol: 0.015, icon: "Building" },
  { id: "acoes", name: "Ações", type: "variable", risk: 0.55, ret: 0.018, min: 500, vol: 0.025, icon: "TrendingUp" },
  { id: "cripto", name: "Criptomoedas", type: "variable", risk: 0.8, ret: 0.03, min: 200, vol: 0.06, icon: "Bitcoin" },
  { id: "startup_inv", name: "Investimento em Startups", type: "variable", risk: 0.7, ret: 0.035, min: 5000, vol: 0.04, icon: "Rocket" },
];

export interface PropertyDef { id: string; name: string; cost: number; rent: number; icon: string; type: string; apreciation?: number; }
export const PROPERTIES: PropertyDef[] = [
  { id: "kitnet", name: "Kitnet Alugada", cost: 80000, rent: 600, icon: "Home", type: "residencial" },
  { id: "apartamento", name: "Apartamento", cost: 250000, rent: 1800, icon: "Building", type: "residencial" },
  { id: "casa_cond", name: "Casa em Condomínio", cost: 450000, rent: 3200, icon: "House", type: "residencial" },
  { id: "sala_comercial", name: "Sala Comercial", cost: 200000, rent: 2500, icon: "Store", type: "comercial" },
  { id: "galpao", name: "Galpão Logístico", cost: 800000, rent: 8000, icon: "Warehouse", type: "comercial" },
  { id: "terreno", name: "Terreno", cost: 150000, rent: 0, icon: "Mountain", type: "terreno", apreciation: 0.015 },
  { id: "cobertura", name: "Cobertura Premium", cost: 1200000, rent: 8000, icon: "Building2", type: "residencial" },
  { id: "predio_comercial", name: "Prédio Comercial", cost: 3000000, rent: 25000, icon: "Landmark", type: "comercial" },
];

export interface GoodDef {
  id: string; name: string; cost: number; happy: number; rep: number; icon: string;
  special?: "moradia"; equipSlot?: "outfit" | "watch" | "accessory";
}
export const GOODS: GoodDef[] = [
  { id: "celular", name: "Celular Básico", cost: 800, happy: 5, rep: 2, icon: "Smartphone" },
  { id: "celular_good", name: "Smartphone Premium", cost: 3500, happy: 8, rep: 5, icon: "Smartphone" },
  { id: "notebook", name: "Notebook", cost: 3000, happy: 5, rep: 3, icon: "Laptop" },
  { id: "moto", name: "Moto", cost: 8000, happy: 10, rep: 5, icon: "Bike" },
  { id: "carro_pop", name: "Carro Popular", cost: 45000, happy: 15, rep: 10, icon: "Car" },
  { id: "carro_med", name: "Carro Médio", cost: 100000, happy: 20, rep: 18, icon: "Car" },
  { id: "carro_luxo", name: "Carro de Luxo", cost: 350000, happy: 30, rep: 40, icon: "Car" },
  { id: "relogio", name: "Relógio Elegante", cost: 5000, happy: 8, rep: 12, icon: "Watch", equipSlot: "watch" },
  { id: "relogio_lux", name: "Relógio de Luxo", cost: 25000, happy: 12, rep: 25, icon: "Watch", equipSlot: "watch" },
  { id: "roupa_fina", name: "Roupas de Grife", cost: 3000, happy: 10, rep: 8, icon: "Shirt", equipSlot: "outfit" },
  { id: "roupa_alta", name: "Alta Costura", cost: 12000, happy: 14, rep: 18, icon: "Shirt", equipSlot: "outfit" },
  { id: "oculos_lux", name: "Óculos Premium", cost: 2200, happy: 5, rep: 6, icon: "Glasses", equipSlot: "accessory" },
  { id: "joia", name: "Joia Rara", cost: 18000, happy: 10, rep: 22, icon: "Gem", equipSlot: "accessory" },
  { id: "viagem_nac", name: "Viagem Nacional", cost: 4000, happy: 25, rep: 5, icon: "Plane" },
  { id: "viagem_int", name: "Viagem Internacional", cost: 15000, happy: 40, rep: 15, icon: "PlaneTakeoff" },
  { id: "apartamento_prop", name: "Apartamento Próprio", cost: 300000, happy: 35, rep: 30, icon: "Home", special: "moradia" },
];

export interface LifeActionDef { id: string; name: string; cost: number; energy: number; happy: number; health: number; icon: string; }
export const LIFE_ACTIONS: LifeActionDef[] = [
  { id: "comida_rua", name: "Comida de Rua", cost: 15, energy: 8, happy: 3, health: -2, icon: "UtensilsCrossed" },
  { id: "refeicao", name: "Refeição Completa", cost: 35, energy: 20, happy: 8, health: 5, icon: "Utensils" },
  { id: "restaurante_lx", name: "Restaurante", cost: 80, energy: 22, happy: 15, health: 8, icon: "Wine" },
  { id: "academia", name: "Academia", cost: 60, energy: -15, happy: 10, health: 15, icon: "Dumbbell" },
  { id: "descanso", name: "Descansar", cost: 0, energy: 30, happy: 5, health: 5, icon: "Bed" },
  { id: "cinema", name: "Cinema", cost: 40, energy: -5, happy: 18, health: 0, icon: "Film" },
  { id: "bar", name: "Sair com Amigos", cost: 100, energy: -10, happy: 22, health: -3, icon: "Beer" },
  { id: "meditacao", name: "Meditação", cost: 0, energy: 10, happy: 12, health: 10, icon: "Sparkles" },
  { id: "psicologo", name: "Psicólogo", cost: 200, energy: 5, happy: 20, health: 15, icon: "Brain" },
  { id: "viagem_fim", name: "Fim de Semana fora", cost: 500, energy: -5, happy: 35, health: 5, icon: "Umbrella" },
];

// Cartões de crédito (sistema novo)
export interface CardDef {
  type: CardAccount["type"];
  name: string;
  baseLimit: number;        // limite base em R$
  incomeMult: number;       // limite extra = renda mensal × incomeMult
  monthlyInterest: number;  // juros por mês sobre saldo rotativo
  annualFeePerMonth: number;// anuidade cobrada mês a mês
  cashback: number;         // 0..1 (sobre compras)
  scoreReq: number;         // score mínimo
  reputation: number;       // bônus de reputação ao abrir
  happiness: number;        // bônus felicidade
  gradient: string;         // bg-tailwind class
  unlimited?: boolean;
}
export const CARDS: CardDef[] = [
  { type: "basico",   name: "Cartão Básico",    baseLimit: 500,    incomeMult: 0.3, monthlyInterest: 0.14, annualFeePerMonth: 0,   cashback: 0,     scoreReq: 0,    reputation: 0,  happiness: 2, gradient: "from-slate-700 to-slate-800" },
  { type: "standard", name: "Cartão Standard",  baseLimit: 2000,   incomeMult: 0.5, monthlyInterest: 0.12, annualFeePerMonth: 30,  cashback: 0.005, scoreReq: 300,  reputation: 2,  happiness: 4, gradient: "from-cyan-700 to-blue-800" },
  { type: "gold",     name: "Cartão Gold",      baseLimit: 8000,   incomeMult: 1,   monthlyInterest: 0.09, annualFeePerMonth: 80,  cashback: 0.01,  scoreReq: 550,  reputation: 6,  happiness: 8, gradient: "from-amber-500 to-yellow-600" },
  { type: "platinum", name: "Cartão Platinum",  baseLimit: 30000,  incomeMult: 2,   monthlyInterest: 0.07, annualFeePerMonth: 200, cashback: 0.015, scoreReq: 750,  reputation: 12, happiness: 12, gradient: "from-zinc-300 to-zinc-500" },
  { type: "black",    name: "Cartão Black",     baseLimit: 0,      incomeMult: 0,   monthlyInterest: 0.05, annualFeePerMonth: 600, cashback: 0.02,  scoreReq: 900,  reputation: 25, happiness: 20, gradient: "from-zinc-900 to-black", unlimited: true },
];

// Eventos aleatórios — estado é mutado in-place; retorna mensagem.
import type { GameState } from "./types";
const _fmt = (n: number) => "R$ " + Math.floor(n).toLocaleString("pt-BR");

export interface EventDef { id: string; name: string; prob: number; effect: (s: GameState) => string; negative?: boolean; }
export const EVENTS: EventDef[] = [
  { id: "crise", name: "Crise Econômica", prob: 0.02, negative: true, effect: (s) => {
    for (const k in s.investments) {
      const v = s.investments[k]; if (v <= 0) continue;
      const it = INVEST_TYPES.find((t) => t.id === k);
      if (it && it.type === "variable") { const loss = v * Math.random() * 0.2; s.investments[k] -= loss; }
    }
    s.stress = Math.min(100, s.stress + 10);
    return "Investimentos variáveis sofreram perdas.";
  } },
  { id: "boom", name: "Boom Econômico", prob: 0.02, effect: (s) => {
    for (const k in s.investments) {
      const v = s.investments[k]; if (v <= 0) continue;
      const it = INVEST_TYPES.find((t) => t.id === k);
      if (it && it.type === "variable") { const gain = v * Math.random() * 0.15; s.investments[k] += gain; }
    }
    s.happiness = Math.min(100, s.happiness + 5);
    return "Investimentos variáveis se valorizaram!";
  } },
  { id: "promocao", name: "Promoção Inesperada", prob: 0.015, effect: (s) => {
    if (s.job) { const j = JOBS.find((x) => x.id === s.job)!; const bonus = j.salary * 2; s.money += bonus; s.happiness = Math.min(100, s.happiness + 15); return `Bônus de ${_fmt(bonus)}!`; }
    return "Você não tem emprego atual.";
  } },
  { id: "demissao", name: "Demissão", prob: 0.01, negative: true, effect: (s) => {
    if (s.job) { const j = JOBS.find((x) => x.id === s.job); s.job = null; s.stress = Math.min(100, s.stress + 20); s.happiness = Math.max(0, s.happiness - 15); return `Demitido do cargo de ${j?.name ?? "..."}.`; }
    return "Você já está desempregado.";
  } },
  { id: "heranca", name: "Herança", prob: 0.005, effect: (s) => {
    const val = Math.floor(5000 + Math.random() * 20000); s.money += val; s.happiness = Math.min(100, s.happiness + 20); return `Recebeu ${_fmt(val)} de herança!`;
  } },
  { id: "golpe", name: "Tentativa de Golpe", prob: 0.015, negative: true, effect: (s) => {
    if (Math.random() < 0.5) { const loss = Math.min(s.money, Math.floor(500 + Math.random() * 2000)); s.money -= loss; s.stress = Math.min(100, s.stress + 10); return `Caiu no golpe e perdeu ${_fmt(loss)}!`; }
    return "Identificou o golpe a tempo. Nada perdido.";
  } },
  { id: "doenca", name: "Problema de Saúde", prob: 0.02, negative: true, effect: (s) => {
    const cost = Math.floor(200 + Math.random() * 800); s.money -= cost; s.health = Math.max(0, s.health - 20); s.energy = Math.max(0, s.energy - 20); return `Gasto médico: ${_fmt(cost)}. Saúde caiu.`;
  } },
  { id: "oportunidade", name: "Oportunidade de Negócio", prob: 0.015, effect: (s) => {
    const val = Math.floor(1000 + Math.random() * 5000); s.money += val; s.knowledge = Math.min(100, s.knowledge + 3); return `Lucrou ${_fmt(val)} com a oportunidade!`;
  } },
  { id: "inflacao", name: "Alta da Inflação", prob: 0.025, negative: true, effect: (s) => {
    s.livingCost = Math.floor(s.livingCost * 1.05); s.stress = Math.min(100, s.stress + 5); return "Custo de vida aumentou 5%.";
  } },
  { id: "viral", name: "Viralização", prob: 0.008, effect: (s) => {
    s.reputation = Math.min(100, s.reputation + 10); s.happiness = Math.min(100, s.happiness + 15); return "Reputação aumentou com a viralização!";
  } },
  { id: "imprevisto", name: "Gasto Imprevisto", prob: 0.03, negative: true, effect: (s) => {
    const cost = Math.floor(300 + Math.random() * 1500); s.money -= cost; return `Gasto imprevisto de ${_fmt(cost)}.`;
  } },
  { id: "sorte", name: "Dia de Sorte", prob: 0.005, effect: (s) => {
    const val = Math.floor(50 + Math.random() * 500); s.money += val; s.happiness = Math.min(100, s.happiness + 5); return `Encontrou ${_fmt(val)}!`;
  } },
];

import { getNetWorth, getLevel } from "./engine";
export interface AchievementDef { id: string; name: string; desc: string; icon: string; check: (s: GameState) => boolean; }
export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first_job", name: "Primeiro Emprego", desc: "Consiga seu primeiro emprego", icon: "Briefcase", check: (s) => s.totalJobs >= 1 },
  { id: "first_1000", name: "Primeiro Mil", desc: "Tenha R$ 1.000 em dinheiro", icon: "Banknote", check: (s) => s.money >= 1000 },
  { id: "first_course", name: "Estudioso", desc: "Complete seu primeiro curso", icon: "GraduationCap", check: (s) => s.completedCourses.length >= 1 },
  { id: "first_biz", name: "Empreendedor", desc: "Abra seu primeiro negócio", icon: "Store", check: (s) => s.businesses.length >= 1 },
  { id: "first_invest", name: "Investidor", desc: "Faça seu primeiro investimento", icon: "PieChart", check: (s) => Object.values(s.investments).some((v) => v > 0) },
  { id: "first_property", name: "Proprietário", desc: "Compre seu primeiro imóvel", icon: "Home", check: (s) => s.properties.length >= 1 },
  { id: "net_100k", name: "Patrimônio 100K", desc: "Alcance R$ 100.000 de patrimônio", icon: "Gem", check: (s) => getNetWorth(s) >= 100000 },
  { id: "net_1m", name: "Milionário", desc: "Alcance R$ 1.000.000 de patrimônio", icon: "Crown", check: (s) => getNetWorth(s) >= 1000000 },
  { id: "net_10m", name: "Multi-Milionário", desc: "Alcance R$ 10.000.000 de patrimônio", icon: "Trophy", check: (s) => getNetWorth(s) >= 10000000 },
  { id: "net_100m", name: "Bilionário", desc: "Alcance R$ 100.000.000 de patrimônio", icon: "Star", check: (s) => getNetWorth(s) >= 100000000 },
  { id: "level_5", name: "Gerente", desc: "Alcance o nível 5", icon: "UserRoundCog", check: (s) => getLevel(s) >= 5 },
  { id: "level_8", name: "Magnata", desc: "Alcance o nível 8", icon: "Landmark", check: (s) => getLevel(s) >= 8 },
  { id: "degree", name: "Diplomado", desc: "Complete uma faculdade", icon: "ScrollText", check: (s) => s.education.some((e) => e.startsWith("superior")) },
  { id: "mba_done", name: "MBA", desc: "Complete um MBA", icon: "Award", check: (s) => s.education.includes("mba") },
  { id: "5_biz", name: "Conglomerado", desc: "Tenha 5 negócios ativos", icon: "Building2", check: (s) => s.businesses.length >= 5 },
  { id: "all_goods", name: "Consumista", desc: "Compre 10 bens diferentes", icon: "ShoppingBag", check: (s) => s.goods.length >= 10 },
  { id: "no_debt", name: "Livre de Dívidas", desc: "Quite todas as dívidas com dinheiro positivo", icon: "CheckCircle2", check: (s) => s.loans.length === 0 && s.cards.every((c) => c.balance === 0) && s.money > 0 },
  { id: "rep_100", name: "Famoso", desc: "Alcance 100 de reputação", icon: "Star", check: (s) => s.reputation >= 100 },
  // Novos
  { id: "first_card", name: "Primeiro Cartão", desc: "Solicite seu primeiro cartão de crédito", icon: "CreditCard", check: (s) => s.cards.length >= 1 },
  { id: "score_900", name: "Score Excelente", desc: "Alcance 900 de score de crédito", icon: "Gauge", check: (s) => s.creditScore >= 900 },
  { id: "black_card", name: "Black Card", desc: "Conquiste o Cartão Black", icon: "Sparkles", check: (s) => s.cards.some((c) => c.type === "black") },
  { id: "well_dressed", name: "Bem Vestido", desc: "Equipe roupa, relógio e acessório", icon: "Shirt", check: (s) => !!(s.equipped.outfit && s.equipped.watch && s.equipped.accessory) },
];
