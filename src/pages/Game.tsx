import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useGame, fmt, getMonthlyExpenses, getMonthlyIncome, getNetWorth } from "@/game/store";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { Avatar } from "@/components/game/Avatar";
import { Button } from "@/components/ui/button";
import { Award, Briefcase, Building2, CreditCard, Gem, GraduationCap, Home, LayoutDashboard, LogOut, PieChart, Settings, ShoppingBag, Sparkles, Trophy, User, Utensils, Zap } from "lucide-react";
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
import { getLevelData } from "@/game/engine";

type Screen = "hub" | "dashboard" | "career" | "education" | "bank" | "investments" | "properties" | "shop" | "luxury" | "life" | "social" | "profile" | "achievements" | "settings";

const NAV: { id: Screen; label: string; icon: typeof Home }[] = [
  { id: "hub", label: "Comando", icon: Sparkles },
  { id: "dashboard", label: "Resumo", icon: LayoutDashboard },
  { id: "career", label: "Carreira", icon: Briefcase },
  { id: "education", label: "Estudos", icon: GraduationCap },
  { id: "bank", label: "Banco", icon: CreditCard },
  { id: "investments", label: "Investir", icon: PieChart },
  { id: "properties", label: "Imóveis", icon: Building2 },
  { id: "shop", label: "Loja", icon: ShoppingBag },
  { id: "luxury", label: "Luxo", icon: Gem },
  { id: "life", label: "Vida", icon: Utensils },
  { id: "social", label: "Social", icon: Trophy },
  { id: "profile", label: "Perfil", icon: User },
  { id: "achievements", label: "Conquistas", icon: Award },
  { id: "settings", label: "Configurações", icon: Settings },
];

export default function Game() {
  const nav = useNavigate();
  const { state, setUser, loadCloud, advanceDays } = useGame();
  const [screen, setScreen] = useState<Screen>("hub");
  const [bootChecked, setBootChecked] = useState(false);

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
      <main className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Carregando jogo...</div>
      </main>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <GameSidebar current={screen} onChange={setScreen} />
        <div className="flex-1 flex flex-col">
          <TopHud onAdvance={advanceDays} />
          <main className="flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto animate-fade-in">
            {screen === "hub" && <Hub onNavigate={(s) => setScreen(s as Screen)} />}
            {screen === "dashboard" && <Dashboard onNavigate={(s) => setScreen(s as Screen)} />}
            {screen === "career" && <Career />}
            {screen === "education" && <Education />}
            {screen === "bank" && <Bank />}
            {screen === "investments" && <Investments />}
            {screen === "properties" && <Properties />}
            {screen === "shop" && <Shop />}
            {screen === "luxury" && <LuxuryShowroom />}
            {screen === "life" && <Life />}
            {screen === "social" && <Social />}
            {screen === "profile" && <Profile />}
            {screen === "achievements" && <Achievements />}
            {screen === "settings" && <SettingsScreen />}
          </main>
        </div>
        <Tutorial />
        <MoneyParticles />
        <TemptationPopup />
      </div>
    </SidebarProvider>
  );
}

function GameSidebar({ current, onChange }: { current: Screen; onChange: (s: Screen) => void }) {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const game = useGame((s) => s.state)!;
  const lv = getLevelData(game);
  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <div className="p-3 flex flex-col items-center gap-2 border-b border-border/30">
          <Avatar parts={game.avatar} size={collapsed ? 36 : 80} />
          {!collapsed && (
            <div className="text-center">
              <div className="text-sm font-medium truncate max-w-[140px]">{game.playerName}</div>
              <div className="text-xs text-primary">Nv {lv.level} · {lv.name}</div>
            </div>
          )}
        </div>
        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel>Menu</SidebarGroupLabel>}
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV.map((n) => (
                <SidebarMenuItem key={n.id}>
                  <SidebarMenuButton isActive={current === n.id} onClick={() => onChange(n.id)}>
                    <n.icon className="size-4" />
                    {!collapsed && <span>{n.label}</span>}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              <SidebarMenuItem>
                <SidebarMenuButton onClick={async () => { await supabase.auth.signOut(); }}>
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

function TopHud({ onAdvance }: { onAdvance: (d: number) => void }) {
  const s = useGame((x) => x.state)!;
  const inc = getMonthlyIncome(s);
  const exp = getMonthlyExpenses(s);
  return (
    <header className="sticky top-0 z-30 glass border-b border-border/40 px-3 md:px-4 py-2 flex items-center gap-2 flex-wrap">
      <SidebarTrigger />
      <div className="flex flex-col">
        <span className="text-xs text-muted-foreground">Patrimônio</span>
        <span className="text-base md:text-lg font-bold text-gradient-gold number-mono">{fmt(getNetWorth(s))}</span>
      </div>
      <div className="flex flex-col">
        <span className="text-xs text-muted-foreground">Saldo</span>
        <span className="text-sm font-bold text-accent number-mono">{fmt(s.money)}</span>
      </div>
      <div className="hidden md:flex flex-col">
        <span className="text-xs text-muted-foreground">Renda / Mês</span>
        <span className="text-sm font-medium text-accent number-mono">+{fmt(inc)}</span>
      </div>
      <div className="hidden md:flex flex-col">
        <span className="text-xs text-muted-foreground">Despesas / Mês</span>
        <span className="text-sm font-medium text-destructive number-mono">-{fmt(exp)}</span>
      </div>
      <div className="ml-auto flex items-center gap-1">
        <CycleBadge />
        <span className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground mx-2">
          <Sparkles className="size-3" /> {String(s.day).padStart(2, "0")}/{String(s.month).padStart(2, "0")}/{s.year}
        </span>
        <Button size="sm" variant="outline" onClick={() => onAdvance(1)}><Zap className="size-3" />+1d</Button>
        <Button size="sm" variant="outline" onClick={() => onAdvance(7)}>+7d</Button>
        <Button size="sm" variant="default" onClick={() => onAdvance(30)}>+30d</Button>
      </div>
    </header>
  );
}
