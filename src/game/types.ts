// Tipos do jogo Riqueza Real
export type LogType = "info" | "success" | "warning" | "error" | "money";

export interface EventLog {
  type: LogType;
  text: string;
  day: number;
  month: number;
}

export interface AvatarParts {
  gender: "male" | "female";
  skin: number;        // 0-4
  hair: number;        // 0-5 (penteado)
  hairColor: number;   // 0-4
  outfit: string;      // id de bem equipado ou 'default'
  watch: string;       // id ou 'none'
  accessory: string;   // id ou 'none'
}

export interface CardAccount {
  id: string;          // uuid local
  type: "basico" | "standard" | "gold" | "platinum" | "black";
  limit: number;       // limite total (Infinity para Black)
  balance: number;     // dívida atual no cartão
  monthsOnTime: number;     // meses consecutivos em dia
  monthsLate: number;       // meses consecutivos atrasados
  totalDefaults: number;    // inadimplências acumuladas
  blocked: boolean;
  openedDay: number;
}

export interface OwnedProperty {
  id: string;          // catálogo
  ownedSince: number;  // s.day cumulativo
}

export interface OwnedBusiness {
  id: string;
  level: number;
  employees: number;
  marketing: number;
  revenue: number;
  expenses: number;
  // Rodada 2 — opcionais
  efficiency?: number;       // 0-100
  satisfaction?: number;     // 0-100 (clientes/funcionários)
  valuation?: number;        // valor de mercado
  tier?: 1 | 2 | 3 | 4 | 5;  // loja → rede → multinacional → conglomerado
}

export interface Loan {
  amount: number;
  total: number;
  remaining: number;
  monthlyPayment: number;
  monthsLeft: number;
  interestRate: number;
}

export interface GameState {
  // Identidade
  playerName: string;
  avatar: AvatarParts;

  // Recursos
  money: number;
  health: number;
  energy: number;
  happiness: number;
  knowledge: number;
  reputation: number;
  stress: number;

  // Progresso
  exp: number;
  totalExp: number;
  level: number;
  job: string | null;
  education: string[];
  completedCourses: string[];
  activeCourse: string | null;
  courseProgress: number;
  courseDaysLeft: number;

  // Patrimônio
  businesses: OwnedBusiness[];
  investments: Record<string, number>;
  properties: OwnedProperty[];
  goods: string[];          // ids comprados
  equipped: { outfit?: string; watch?: string; accessory?: string };
  loans: Loan[];

  // Banco — novo
  cards: CardAccount[];
  creditScore: number;       // 0-1000

  // Vida
  livingCost: number;
  ownsHouse: boolean;
  rentCost: number;

  // Tempo
  day: number;
  month: number;
  year: number;
  hoursToday: number;
  actionsToday: number;

  // Stats
  totalJobs: number;
  totalEarned: number;
  totalSpent: number;

  // Feedback
  eventLog: EventLog[];
  achievements: string[];
  netWorthHistory: { day: number; month: number; year: number; value: number }[];

  // Misc
  freelancerRep: number;
  tutorialDone: boolean;

  // Premium / Idle (Rodada 1) — todos opcionais para retrocompat
  comboCount?: number;          // cliques recentes em sequência
  comboMultiplier?: number;     // multiplicador atual do combo
  lastWorkClickAt?: number;     // timestamp do último clique
  streakDays?: number;          // dias consecutivos coletando bônus
  lastStreakDay?: number;       // s.day do último claim
  boostUntil?: number;          // timestamp ms de fim de boost
  boostMultiplier?: number;     // multiplicador do boost
  totalClicks?: number;
  idleAccumulated?: number;     // renda passiva acumulada não coletada
  lastIdleTickAt?: number;      // timestamp ms do último tick idle
  lastLoginAt?: number;         // timestamp do último login (para calcular inatividade)

  // Economia / Rodada 2
  economyCycle?: "normal" | "boom" | "euforia" | "recessao" | "panico" | "inflacao";
  economyPhaseDay?: number;     // dia em que a fase começou

  // Comportamento (Rodada 3) — IA comportamental
  behavior?: {
    impulsivity: number;   // 0-100
    greed: number;         // 0-100
    discipline: number;    // 0-100
    fearMissingOut: number;// 0-100
    riskAppetite: number;  // 0-100
  };
  // contadores brutos para alimentar a IA
  bxImpulseBuys?: number;       // compras impulsivas via tentação
  bxRejectedTemptations?: number;
  bxCasinoSpent?: number;
  bxCasinoWon?: number;
  bxDayTrades?: number;
  bxScamsHit?: number;

  // Eventos globais ativos (Rodada 3)
  activeGlobalEvent?: { id: string; name: string; effect: string; daysLeft: number; tag: "boom" | "crash" | "tech" | "war" | "scandal" | "bubble" } | null;
  globalEventLog?: { id: string; name: string; day: number; month: number; year: number }[];

  // Última tentação mostrada (cooldown)
  lastTemptationAt?: number;    // timestamp ms
}

export type MarketHistory = Record<string, number[]>;
