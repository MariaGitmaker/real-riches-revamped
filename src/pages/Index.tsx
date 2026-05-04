import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useGame } from "@/game/store";
import { LogIn, Play, Plus, Sparkles, TrendingUp } from "lucide-react";
import scene from "@/assets/scene-menu.jpg";

const Index = () => {
  const nav = useNavigate();
  const { userId, setUser, loadCloud, state } = useGame();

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
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-12 text-center relative overflow-hidden">
      <div
        className="absolute inset-0 -z-10 opacity-30"
        style={{ backgroundImage: `url(${scene})`, backgroundSize: "cover", backgroundPosition: "center" }}
        aria-hidden
      />

      <div className="animate-fade-in">
        <div className="inline-flex items-center gap-2 mb-4 px-4 py-1.5 rounded-full glass">
          <Sparkles className="size-4 text-primary" />
          <span className="text-xs uppercase tracking-widest text-muted-foreground">Simulador Financeiro</span>
        </div>
        <h1 className="font-display text-6xl md:text-8xl font-bold tracking-tight text-gradient-primary">
          Riqueza Real
        </h1>
        <p className="mt-4 text-muted-foreground max-w-md mx-auto">
          Construa seu império do zero. Carreira, investimentos, negócios, cartões e patrimônio na palma da mão.
        </p>
      </div>

      <Card className="surface-card p-6 max-w-md w-full mt-10 animate-slide-up space-y-3">
        {userId ? (
          <>
            <Button className="w-full" size="lg" onClick={handleContinue}>
              <Play /> {state ? "Continuar" : "Carregar progresso"}
            </Button>
            <Button variant="outline" className="w-full" size="lg" onClick={() => nav("/criar")}>
              <Plus /> Novo jogo
            </Button>
            <Button variant="ghost" className="w-full text-xs" onClick={async () => { await supabase.auth.signOut(); }}>
              Sair da conta
            </Button>
          </>
        ) : (
          <>
            <Button className="w-full" size="lg" asChild>
              <Link to="/auth"><LogIn /> Entrar / Criar conta</Link>
            </Button>
            <p className="text-xs text-muted-foreground">
              Salve seu progresso na nuvem e jogue de qualquer lugar.
            </p>
          </>
        )}
      </Card>

      <div className="mt-8 flex items-center gap-2 text-xs text-muted-foreground">
        <TrendingUp className="size-3.5" /> Cartões · Score · Investimentos · Negócios · Imóveis
      </div>
    </main>
  );
};

export default Index;
