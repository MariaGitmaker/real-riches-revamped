import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useGame, fmt, getMonthlyExpenses, getMonthlyIncome, getNetWorth } from "@/game/store";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider,
  SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar";
import { Avatar } from "@/components/game/Avatar";
import { LevelRing } from "@/components/game/LevelRing";
import { BottomNav } from "@/components/game/BottomNav";
import { WealthBackground } from "@/components/game/WealthBackground";
import { AnimatedNumber } from "@/components/game/AnimatedNumber";
import {
  Award, Briefcase, Building2, CreditCard, Gem, GraduationCap, Home,
  LayoutDashboard, LogOut, PieChart, Settings, ShoppingBag, Sparkles,
  Trophy, User, Utensils, Zap, TrendingUp, ChevronRight,
} from "lucide-react";
import { Dashboard } from "@/components/game/screens/Dashboard";
import { Bank } from "@/components/game/screens/Bank";
import { Career } from "@/components/game/screens/Career";
import { Investments } from "@/components/game/screens/Investments";
import { Shop } from "@/components/game/screens/Shop";
import { Properties } from "@/components/game/screens/Properties";
import { Profile } from "@/components/game/screens/Profile";
import { Education } from "@/components/game/screens/Education";
import { Life } from "@/components/game/screens/Life";
import { Achievements } from "@/components/game/screens/Achievements";
import { Settings as SettingsScreen } from "@/components/game/screens/Settings";
import { Tutorial } from "@/components/game/Tutorial";
import { Hub } from "@/components/game/screens/Hub";
import { Social } from "@/components/game/screens/Social";
import { LuxuryShowroom } from "@/components/game/screens/Luxury";
import { MoneyParticles } from "@/components/game/premium/MoneyParticles";
import { CycleBadge } from "@/components/game/premium/CycleBadge";
import { TemptationPopup } from "@/components/game/premium/TemptationPopup";
import { getLevelData, fmtShort } from "@/game/engine";

type Screen = "hub" | "dashboard" | "career" | "education" | "bank" | "investments" | "properties" | "shop" | "luxury" | "life" | "social" | "profile" | "achievements" | "settings";

const NAV: { id: Screen; label: string; icon: typeof Home }[] = [
  { id: "hub",          label: "Comando",      icon: Sparkles     },
  { id: "dashboard",    label: "Resumo",       icon: LayoutDashboard },
  { id: "career",       label: "Carreira",     icon: Briefcase    },
  { id: "education",    label: "Estudos",      icon: GraduationCap },
  { id: "bank",         label: "Banco",        icon: CreditCard   },
  { id: "investments",  label: "Investir",     icon: PieChart     },
  { id: "properties",   label: "Imóveis",      icon: Building2    },
  { id: "shop",         label: "Loja",         icon: ShoppingBag  },
  { id: "luxury",       label: "Luxo",         icon: Gem          },
  { id: "life",         label: "Vida",         icon: Utensils     },
  { id: "social",       label: "Social",       icon: Trophy       },
  { id: "profile",      label: "Perfil",       icon: User         },
  { id: "achievements", label: "Conquistas",   icon: Award        },
  { id: "settings",     label: "Config",       icon: Settings     },
];

// Bottom nav shows only the 5 most used screens
const BOTTOM_NAV_ITEMS = NAV.filter((n) =>
  ["hub", "dashboard", "investments", "bank", "profile"].includes(n.id)
);

export default function Game() {
  const nav = useNavigate();
  const { state, setUser, loadCloud, advanceDays } = useGame();
  const [screen, setScreen] = useState<Screen>("hub");
  const [bootChecked, setBootChecked] = useState(false);
  const [prevScreen, setPrevScreen] = useState<Screen | null>(null);

  const handleSetScreen = useCallback((s: Screen) => {
    setPrevScreen(screen);
    setScreen(s);
  }, [screen]);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      const id = session?.user.id ?? null;
      setUser(id);
      if (!id) nav("/auth", { replace: true });
    });
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) { nav("/auth", { replace: true }); return; }
      setUser(data.session.user.id);
      if (!useGame.getState().state) {
        const ok = await loadCloud();
        if (!ok) nav("/criar", { replace: true });
      }
      setBootChecked(true);
    });
    return () => sub.subscription.unsubscribe();
  }, [nav, setUser, loadCloud]);

  if (!bootChecked || !state) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-4">
        {/* Premium loading */}
        <div className="relative">
          <div
            className="size-16 rounded-2xl flex items-center justify-center animate-pulse-glow"
            style={{ background: "var(--grad-primary)" }}
          >
            <Sparkles className="size-8 text-primary-foreground" />
          </div>
        </div>
        <div className="space-y-2 text-center">
          <div className="text-sm font-medium text-foreground/80">Carregando seu império...</div>
          <div className="flex gap-1.5 justify-center">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="size-1.5 rounded-full bg-primary"
                style={{ animation: `bounce-subtle 1.2s ease-in-out ${i * 0.2}s infinite` }}
              />
            ))}
          </div>
        </div>
        {/* Skeleton */}
        <div className="mt-6 flex gap-4 opacity-30">
          {[120, 80, 100].map((w, i) => (
            <div key={i} className="skeleton h-8 rounded-lg" style={{ width: w }} />
          ))}
        </div>
      </main>
    );
  }

  const netWorth = getNetWorth(state);

  return (
    <SidebarProvider>
      <WealthBackground netWorth={netWorth} />
      <div className="min-h-screen flex w-full relative z-10">
        <GameSidebar current={screen} onChange={handleSetScreen} />

        <div className="flex-1 flex flex-col min-w-0">
          <TopHud onAdvance={advanceDays} />

          <main className="flex-1 p-3 md:p-5 max-w-7xl w-full mx-auto bottom-safe">
            {/* Screen content with key-based remount for transition */}
            <div key={screen} className="animate-fade-in">
              {screen === "hub"          && <Hub onNavigate={(s) => handleSetScreen(s as Screen)} />}
              {screen === "dashboard"    && <Dashboard onNavigate={(s) => handleSetScreen(s as Screen)} />}
              {screen === "career"       && <Career />}
              {screen === "education"    && <Education />}
              {screen === "bank"         && <Bank />}
              {screen === "investments"  && <Investments />}
              {screen === "properties"   && <Properties />}
              {screen === "shop"         && <Shop />}
              {screen === "luxury"       && <LuxuryShowroom />}
              {screen === "life"         && <Life />}
              {screen === "social"       && <Social />}
              {screen === "profile"      && <Profile />}
              {screen === "achievements" && <Achievements />}
              {screen === "settings"     && <SettingsScreen />}
            </div>
          </main>
        </div>

        {/* Overlays */}
        <Tutorial />
        <MoneyParticles />
        <TemptationPopup />
      </div>

      {/* Mobile bottom nav */}
      <BottomNav
        items={BOTTOM_NAV_ITEMS}
        current={screen}
        onChange={(s) => handleSetScreen(s as Screen)}
      />
    </SidebarProvider>
  );
}

/* ── Premium Sidebar ── */
function GameSidebar({ current, onChange }: { current: Screen; onChange: (s: Screen) => void }) {
  const { state: sidebarState } = useSidebar();
  const collapsed = sidebarState === "collapsed";
  const game = useGame((s) => s.state)!;
  const lv = getLevelData(game);
  const nw = getNetWorth(game);

  return (
    <Sidebar collapsible="icon" className="border-r border-border/40">
      <SidebarContent style={{ background: "var(--grad-sidebar)" }}>
        {/* Player header */}
        <div
          className={`p-3 flex flex-col items-center gap-2 border-b border-border/20 relative overflow-hidden ${collapsed ? "py-3" : "py-4"}`}
        >
          {/* Glow bg */}
          {!collapsed && (
            <div
              className="absolute inset-0 opacity-20"
              style={{ background: "radial-gradient(ellipse at 50% 0%, hsl(188 100% 50% / 0.4), transparent 70%)" }}
              aria-hidden
            />
          )}

          {collapsed ? (
            <LevelRing pct={lv.pct} level={lv.level} size={40} strokeWidth={4} />
          ) : (
            <>
              <div className="relative">
                <Avatar parts={game.avatar} size={72} />
                {/* Online indicator */}
                <div
                  className="absolute bottom-0 right-0 size-3.5 rounded-full border-2 border-sidebar bg-accent"
                  title="Online"
                />
              </div>
              <div className="text-center relative z-10">
                <div className="text-sm font-bold truncate max-w-[130px] text-foreground/95">{game.playerName}</div>
                <div className="text-[10px] text-primary font-medium">{lv.name}</div>
              </div>
              <LevelRing pct={lv.pct} level={lv.level} size={52} strokeWidth={4} />
              <div className="w-full text-center text-[10px] text-muted-foreground">
                Patrimônio: <span className="text-gradient-gold font-bold number-mono">{fmtShort(nw)}</span>
              </div>
            </>
          )}
        </div>

        {/* Nav items */}
        <SidebarGroup className="px-1 py-2">
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV.map((n) => (
                <SidebarMenuItem key={n.id}>
                  <SidebarMenuButton
                    isActive={current === n.id}
                    onClick={() => onChange(n.id)}
                    className="rounded-lg transition-all duration-200 group"
                    tooltip={collapsed ? n.label : undefined}
                  >
                    <n.icon
                      className={`size-4 transition-colors ${current === n.id ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`}
                    />
                    {!collapsed && (
                      <span className={current === n.id ? "text-foreground font-medium" : "text-muted-foreground"}>
                        {n.label}
                      </span>
                    )}
                    {!collapsed && current === n.id && (
                      <ChevronRight size={12} className="ml-auto text-primary/60" />
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}

              {/* Logout */}
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={async () => { await supabase.auth.signOut(); }}
                  className="rounded-lg text-destructive/70 hover:text-destructive hover:bg-destructive/10 transition-all"
                  tooltip={collapsed ? "Sair" : undefined}
                >
                  <LogOut className="size-4" />
                  {!collapsed && <span>Sair</span>}
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

/* ── Premium Top HUD ── */
function TopHud({ onAdvance }: { onAdvance: (d: number) => void }) {
  const s = useGame((x) => x.state)!;
  const inc = getMonthlyIncome(s);
  const exp = getMonthlyExpenses(s);
  const nw = getNetWorth(s);
  const flow = inc - exp;

  return (
    <header className="sticky top-0 z-30 glass-heavy border-b border-border/30 px-3 md:px-5 py-2.5 flex items-center gap-3 md:gap-5 flex-wrap">
      <SidebarTrigger className="shrink-0" />

      {/* Patrimônio — sempre visível */}
      <div className="flex flex-col">
        <span className="text-[9px] uppercase tracking-wider text-muted-foreground">Patrimônio</span>
        <span className="text-base md:text-lg font-black text-gradient-gold number-mono font-display">
          <AnimatedNumber value={nw} format={fmtShort} />
        </span>
      </div>

      {/* Saldo */}
      <div className="flex flex-col">
        <span className="text-[9px] uppercase tracking-wider text-muted-foreground">Saldo</span>
        <span className="text-sm font-bold text-accent number-mono">
          <AnimatedNumber value={s.money} format={fmt} />
        </span>
      </div>

      {/* Renda e Despesas — desktop */}
      <div className="hidden lg:flex items-center gap-4">
        <div className="flex flex-col">
          <span className="text-[9px] uppercase tracking-wider text-muted-foreground">Renda/Mês</span>
          <span className="text-xs font-bold text-accent number-mono">+{fmtShort(inc)}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[9px] uppercase tracking-wider text-muted-foreground">Despesas/Mês</span>
          <span className="text-xs font-bold text-destructive number-mono">-{fmtShort(exp)}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[9px] uppercase tracking-wider text-muted-foreground">Fluxo</span>
          <span className={`text-xs font-bold number-mono ${flow >= 0 ? "text-accent" : "text-destructive"}`}>
            {flow >= 0 ? "+" : ""}{fmtShort(flow)}
          </span>
        </div>
      </div>

      {/* Right side */}
      <div className="ml-auto flex items-center gap-2">
        <CycleBadge />

        {/* Date */}
        <span className="hidden sm:flex items-center gap-1.5 text-[10px] text-muted-foreground bg-surface rounded-lg px-2.5 py-1.5 border border-border/40">
          <Sparkles size={10} className="text-primary" />
          {String(s.day).padStart(2, "0")}/{String(s.month).padStart(2, "0")}/{s.year}
        </span>

        {/* Advance time buttons */}
        <div className="flex items-center gap-1">
          <button
            id="btn-advance-1d"
            onClick={() => onAdvance(1)}
            className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-[10px] font-bold border border-border hover:border-primary/40 hover:bg-surface-elevated transition-all text-muted-foreground hover:text-foreground"
            title="Avançar 1 dia"
          >
            <Zap size={10} />+1d
          </button>
          <button
            id="btn-advance-7d"
            onClick={() => onAdvance(7)}
            className="px-2 py-1.5 rounded-lg text-[10px] font-bold border border-border hover:border-primary/40 hover:bg-surface-elevated transition-all text-muted-foreground hover:text-foreground"
          >
            +7d
          </button>
          <button
            id="btn-advance-30d"
            onClick={() => onAdvance(30)}
            className="px-2 py-1.5 rounded-lg text-[10px] font-bold text-primary-foreground transition-all hover:opacity-90"
            style={{ background: "var(--grad-primary)" }}
          >
            +30d
          </button>
        </div>
      </div>
    </header>
  );
}
