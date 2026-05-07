// Loop idle: calcula renda passiva por hora e acumula em idleAccumulated
// para que o jogador colete via clique. Não substitui o engine — apenas
// adiciona uma camada de dopamina contínua.
import { useGame, getMonthlyIncome, getMonthlyExpenses } from "@/game/store";

let timer: ReturnType<typeof setInterval> | null = null;

export function passiveIncomePerHour(): number {
  const s = useGame.getState().state;
  if (!s) return 0;
  const inc = getMonthlyIncome(s);
  const exp = getMonthlyExpenses(s);
  // Renda líquida mensal -> por hora (30d * 24h)
  return Math.max(0, (inc - exp) / 720);
}

export function startIdleLoop() {
  if (timer) return;
  timer = setInterval(() => {
    const st = useGame.getState();
    const s = st.state;
    if (!s) return;
    const perHour = passiveIncomePerHour();
    if (perHour <= 0) return;
    // Acumula 1 segundo de renda
    const inc = perHour / 3600;
    s.idleAccumulated = (s.idleAccumulated ?? 0) + inc;
    // Não dispara save a cada segundo — atualiza in-place silenciosamente
    useGame.setState({ state: { ...s } });
  }, 1000);
}

export function stopIdleLoop() {
  if (timer) { clearInterval(timer); timer = null; }
}

export function collectIdle(): number {
  const s = useGame.getState().state;
  if (!s) return 0;
  const v = Math.floor(s.idleAccumulated ?? 0);
  if (v <= 0) return 0;
  s.idleAccumulated = (s.idleAccumulated ?? 0) - v;
  s.money += v;
  s.totalEarned += v;
  useGame.setState({ state: { ...s } });
  return v;
}

// Sistema de clique com combo
export function clickWork(baseAmount: number): { gained: number; combo: number; mult: number } {
  const s = useGame.getState().state;
  if (!s) return { gained: 0, combo: 0, mult: 1 };
  const now = Date.now();
  const last = s.lastWorkClickAt ?? 0;
  let combo = s.comboCount ?? 0;
  if (now - last < 1500) combo = Math.min(50, combo + 1);
  else combo = 1;
  const mult = 1 + Math.min(5, combo * 0.05) * (now < (s.boostUntil ?? 0) ? (s.boostMultiplier ?? 1) : 1);
  const gained = Math.max(1, Math.floor(baseAmount * mult));
  s.comboCount = combo;
  s.comboMultiplier = mult;
  s.lastWorkClickAt = now;
  s.totalClicks = (s.totalClicks ?? 0) + 1;
  s.money += gained;
  s.totalEarned += gained;
  useGame.setState({ state: { ...s } });
  return { gained, combo, mult };
}

export function activateBoost(seconds = 30, mult = 3) {
  const s = useGame.getState().state;
  if (!s) return;
  s.boostUntil = Date.now() + seconds * 1000;
  s.boostMultiplier = mult;
  useGame.setState({ state: { ...s } });
}

export function claimDailyStreak(): { reward: number; streak: number } | null {
  const s = useGame.getState().state;
  if (!s) return null;
  if (s.lastStreakDay === s.day) return null;
  const consecutive = s.lastStreakDay === s.day - 1;
  const streak = consecutive ? (s.streakDays ?? 0) + 1 : 1;
  const reward = 100 * streak;
  s.streakDays = streak;
  s.lastStreakDay = s.day;
  s.money += reward;
  s.totalEarned += reward;
  useGame.setState({ state: { ...s } });
  return { reward, streak };
}
