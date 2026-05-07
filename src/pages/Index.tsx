import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useGame } from "@/game/store";
import {
  ArrowRight, BarChart3, Briefcase, Building2, CreditCard,
  Gem, LogIn, Play, Plus, Sparkles, TrendingUp, Users, Zap
} from "lucide-react";
import scene from "@/assets/scene-menu.jpg";

const FEATURES = [
  { icon: Briefcase,  label: "Carreira & Emprego",      desc: "Suba na hierarquia do zero." },
  { icon: TrendingUp, label: "Bolsa & Investimentos",   desc: "Ações, cripto, FIIs e renda fixa." },
  { icon: Building2,  label: "Negócios & Imóveis",      desc: "Abra empresas e monte portfólio." },
  { icon: CreditCard, label: "Cartões & Score",         desc: "Gerencie crédito e reputação." },
  { icon: Gem,        label: "Luxo & Patrimônio",       desc: "Do aluguel à mansão." },
  { icon: BarChart3,  label: "Ciclos Econômicos",       desc: "Bolhas, recessões e oportunidades." },
];

const STATS = [
  { value: "6", suffix: " Classes", label: "de ativos disponíveis" },
  { value: "∞", suffix: "", label: "possibilidades de jogo" },
  { value: "R$ 0", suffix: "", label: "para começar sua jornada" },
];

export default function Index() {
  const nav = useNavigate();
  const { userId, setUser, loadCloud, state } = useGame();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 80);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user.id ?? null);
    });
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user.id ?? null));
    return () => sub.subscription.unsubscribe();
  }, [setUser]);

  const handleContinue = async () => {
    const ok = await loadCloud();
    if (ok) nav("/jogo");
    else nav("/criar");
  };

  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center px-4 py-12 text-center relative overflow-hidden"
      role="main"
    >
      {/* Background image with overlay */}
      <div
        className="absolute inset-0 -z-20"
        style={{
          backgroundImage: `url(${scene})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "brightness(0.18) saturate(0.8)",
        }}
        aria-hidden
      />

      {/* Gradient overlays */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background: `
            radial-gradient(ellipse 60% 50% at 25% 20%, hsl(188 100% 50% / 0.12), transparent 60%),
            radial-gradient(ellipse 50% 40% at 80% 80%, hsl(152 90% 48% / 0.10), transparent 60%),
            radial-gradient(ellipse 40% 50% at 60% 10%, hsl(268 90% 68% / 0.07), transparent 60%),
            linear-gradient(180deg, hsl(230 40% 4% / 0.5), hsl(230 40% 4% / 0.9))
          `,
        }}
        aria-hidden
      />

      {/* Floating particles */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden>
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="particle"
            style={{
              width: [2, 3, 1, 2, 4, 1, 2, 3][i],
              height: [2, 3, 1, 2, 4, 1, 2, 3][i],
              left: `${[10, 20, 35, 50, 65, 75, 85, 92][i]}%`,
              bottom: "-10px",
              background: ["hsl(188 100% 50%)", "hsl(152 90% 48%)", "hsl(45 100% 58%)", "hsl(268 90% 68%)", "hsl(188 100% 50%)", "hsl(152 90% 48%)", "hsl(45 100% 58%)", "hsl(268 90% 68%)"][i],
              boxShadow: `0 0 8px ${["hsl(188 100% 50%)", "hsl(152 90% 48%)", "hsl(45 100% 58%)", "hsl(268 90% 68%)", "hsl(188 100% 50%)", "hsl(152 90% 48%)", "hsl(45 100% 58%)", "hsl(268 90% 68%)"][i]}`,
              "--dur": `${[12, 18, 10, 14, 20, 9, 16, 22][i]}s`,
              "--delay": `${[0, 2, 4, 1, 6, 3, 8, 5][i]}s`,
            } as React.CSSProperties}
          />
        ))}
      </div>

      {/* Hero section */}
      <div className={`transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
        {/* Badge */}
        <div className="inline-flex items-center gap-2 mb-5 px-4 py-1.5 rounded-full glass border border-primary/20">
          <Sparkles className="size-3.5 text-primary animate-pulse" />
          <span className="text-[10px] uppercase tracking-[0.2em] text-primary font-medium">
            Simulador Financeiro Premium
          </span>
        </div>

        {/* Main headline */}
        <h1 className="font-display font-black text-6xl md:text-8xl lg:text-9xl tracking-tighter leading-none mb-2">
          <span className="text-gradient-primary">Ascensão</span>
          <br />
          <span className="text-foreground/90">Financeira</span>
        </h1>

        <p className="mt-5 text-muted-foreground max-w-lg mx-auto text-base md:text-lg leading-relaxed">
          Construa seu <span className="text-foreground font-semibold">império do zero</span>.
          Carreira, investimentos, negócios, cartões e patrimônio — tudo na palma da mão.
        </p>

        {/* Stats bar */}
        <div className="flex items-center justify-center gap-8 mt-8 mb-2">
          {STATS.map((s, i) => (
            <div key={i} className="text-center">
              <div className="text-xl md:text-2xl font-black font-display text-gradient-primary number-mono">
                {s.value}<span className="text-foreground/80">{s.suffix}</span>
              </div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Card */}
      <div
        className={`mt-10 card-premium w-full max-w-sm p-6 space-y-3 transition-all duration-700 delay-200 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
        style={{
          boxShadow: "0 0 60px hsl(188 100% 50% / 0.1), 0 20px 60px hsl(0 0% 0% / 0.5)",
        }}
      >
        {userId ? (
          <>
            <button
              id="btn-continuar"
              className="w-full py-3.5 px-6 rounded-xl font-bold text-sm text-primary-foreground flex items-center justify-center gap-2 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] animate-pulse-glow"
              style={{ background: "var(--grad-primary)" }}
              onClick={handleContinue}
            >
              <Play size={16} strokeWidth={3} />
              {state ? "Continuar Jornada" : "Carregar Progresso"}
              <ArrowRight size={15} />
            </button>
            <button
              id="btn-novo-jogo"
              className="w-full py-3 px-6 rounded-xl font-semibold text-sm border border-border hover:border-primary/40 transition-all duration-300 hover:bg-surface-elevated flex items-center justify-center gap-2 text-muted-foreground hover:text-foreground"
              onClick={() => nav("/criar")}
            >
              <Plus size={15} />
              Novo Jogo
            </button>
            <button
              className="w-full text-xs text-muted-foreground/60 hover:text-muted-foreground py-1 transition-colors"
              onClick={async () => { await supabase.auth.signOut(); }}
            >
              Sair da conta
            </button>
          </>
        ) : (
          <>
            <Button className="w-full py-6 text-sm font-bold" asChild>
              <Link to="/auth" id="btn-entrar">
                <LogIn size={16} />
                Entrar / Criar conta
                <ArrowRight size={14} />
              </Link>
            </Button>
            <p className="text-[11px] text-muted-foreground text-center leading-relaxed">
              Gratuito. Salve seu progresso na nuvem e jogue de qualquer dispositivo.
            </p>
          </>
        )}
      </div>

      {/* Features grid */}
      <div
        className={`mt-12 grid grid-cols-2 md:grid-cols-3 gap-3 max-w-2xl w-full transition-all duration-700 delay-300 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
      >
        {FEATURES.map((f, i) => {
          const Icon = f.icon;
          return (
            <div
              key={i}
              className="glass rounded-xl p-3 flex items-start gap-2.5 text-left hover:border-primary/30 transition-all duration-300 hover:-translate-y-1"
            >
              <span className="p-1.5 rounded-lg bg-primary/10 shrink-0 mt-0.5">
                <Icon size={13} className="text-primary" strokeWidth={2.5} />
              </span>
              <div>
                <div className="text-xs font-semibold text-foreground/90">{f.label}</div>
                <div className="text-[10px] text-muted-foreground">{f.desc}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="mt-10 flex items-center gap-2 text-[11px] text-muted-foreground/50">
        <Users size={12} />
        <span>Jogo idle financeiro · Sem compras obrigatórias · 100% gratuito</span>
      </div>
    </main>
  );
}
