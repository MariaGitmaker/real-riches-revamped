import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  ArrowLeft, BarChart3, Eye, EyeOff, Loader2,
  Lock, Mail, Sparkles, TrendingUp, User, Zap
} from "lucide-react";

const FEATURES = [
  { icon: TrendingUp, text: "Investimentos em tempo real" },
  { icon: BarChart3,  text: "Dashboard financeiro completo" },
  { icon: Zap,        text: "Sistema idle de renda passiva" },
];

export default function Auth() {
  const nav = useNavigate();
  const [tab, setTab] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 60);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) nav("/jogo", { replace: true });
    });
  }, [nav]);

  const signIn = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) toast.error(error.message);
    else { toast.success("Bem-vindo de volta!"); nav("/jogo"); }
  };

  const signUp = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email, password,
      options: {
        emailRedirectTo: `${window.location.origin}/jogo`,
        data: { display_name: name || email.split("@")[0] },
      },
    });
    setLoading(false);
    if (error) toast.error(error.message);
    else { toast.success("Conta criada! Você já pode jogar."); nav("/jogo"); }
  };

  const passStrength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : 3;
  const passColors = ["", "hsl(348 95% 62%)", "hsl(38 100% 58%)", "hsl(152 90% 48%)"];
  const passLabels = ["", "Fraca", "Média", "Forte"];

  return (
    <main className="min-h-screen flex flex-col md:flex-row" role="main">
      {/* ── Left branding panel (desktop) ── */}
      <div
        className="hidden md:flex flex-col justify-between w-[420px] shrink-0 p-10 relative overflow-hidden"
        style={{
          background: "radial-gradient(ellipse 80% 60% at 20% 20%, hsl(188 80% 22% / 0.4), transparent 60%), radial-gradient(ellipse 60% 50% at 85% 90%, hsl(152 80% 18% / 0.3), transparent 60%), hsl(228 40% 5%)",
        }}
      >
        {/* Grid bg */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "linear-gradient(hsl(188 100% 50%) 1px, transparent 1px), linear-gradient(90deg, hsl(188 100% 50%) 1px, transparent 1px)",
            backgroundSize: "50px 50px",
          }}
          aria-hidden
        />

        {/* Logo */}
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <div
              className="size-9 rounded-xl flex items-center justify-center"
              style={{ background: "var(--grad-primary)" }}
            >
              <Sparkles size={18} className="text-primary-foreground" strokeWidth={2.5} />
            </div>
            <span className="font-display font-bold text-lg text-gradient-primary">Ascensão Financeira</span>
          </div>

          <h2 className="text-4xl font-black font-display leading-tight text-foreground/95 mt-8">
            Construa seu
            <br />
            <span className="text-gradient-primary">Império</span>
            <br />
            Financeiro
          </h2>

          <p className="text-sm text-muted-foreground mt-4 leading-relaxed max-w-[280px]">
            O simulador mais completo de finanças pessoais e empresariais do Brasil.
          </p>
        </div>

        {/* Features */}
        <div className="relative z-10 space-y-3 mb-6">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i} className="flex items-center gap-3">
                <span className="size-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon size={14} className="text-primary" strokeWidth={2.5} />
                </span>
                <span className="text-sm text-muted-foreground">{f.text}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 py-10 relative">
        {/* Mobile logo */}
        <div className="md:hidden flex items-center gap-2 mb-8 self-start">
          <button
            onClick={() => nav("/")}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Voltar para início"
          >
            <ArrowLeft size={16} />
            <span className="text-sm">Início</span>
          </button>
        </div>

        <div
          className={`w-full max-w-sm transition-all duration-500 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
        >
          {/* Desktop back button */}
          <button
            onClick={() => nav("/")}
            className="hidden md:flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeft size={13} />
            Voltar ao início
          </button>

          <h1 className="font-display font-bold text-2xl text-foreground mb-1">
            {tab === "login" ? "Bem-vindo de volta" : "Criar conta"}
          </h1>
          <p className="text-sm text-muted-foreground mb-6">
            {tab === "login" ? "Continue sua jornada financeira" : "Comece sua ascensão hoje"}
          </p>

          <Tabs value={tab} onValueChange={(v) => setTab(v as "login" | "signup")}>
            <TabsList className="grid grid-cols-2 w-full mb-6 bg-surface rounded-xl p-1">
              <TabsTrigger value="login" className="rounded-lg data-[state=active]:bg-surface-elevated data-[state=active]:shadow-sm">
                Entrar
              </TabsTrigger>
              <TabsTrigger value="signup" className="rounded-lg data-[state=active]:bg-surface-elevated data-[state=active]:shadow-sm">
                Criar conta
              </TabsTrigger>
            </TabsList>

            {/* Login */}
            <TabsContent value="login" className="space-y-3 mt-0">
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="login-email"
                  type="email"
                  placeholder="email@exemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9 bg-surface border-border/60 focus:border-primary/50 transition-colors"
                  autoComplete="email"
                />
              </div>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="login-password"
                  type={showPass ? "text" : "password"}
                  placeholder="Senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9 pr-10 bg-surface border-border/60 focus:border-primary/50 transition-colors"
                  autoComplete="current-password"
                  onKeyDown={(e) => e.key === "Enter" && signIn()}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showPass ? "Ocultar senha" : "Mostrar senha"}
                >
                  {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>

              <button
                id="btn-login"
                disabled={loading || !email || !password}
                onClick={signIn}
                className="w-full py-3.5 rounded-xl font-bold text-sm text-primary-foreground flex items-center justify-center gap-2 transition-all duration-300 hover:opacity-90 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: "var(--grad-primary)" }}
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                Entrar
              </button>
            </TabsContent>

            {/* Signup */}
            <TabsContent value="signup" className="space-y-3 mt-0">
              <div className="relative">
                <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="signup-name"
                  placeholder="Seu nome"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-9 bg-surface border-border/60 focus:border-primary/50 transition-colors"
                  autoComplete="name"
                />
              </div>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="signup-email"
                  type="email"
                  placeholder="email@exemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9 bg-surface border-border/60 focus:border-primary/50 transition-colors"
                  autoComplete="email"
                />
              </div>
              <div>
                <div className="relative">
                  <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="signup-password"
                    type={showPass ? "text" : "password"}
                    placeholder="Senha (mín. 6 caracteres)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-9 pr-10 bg-surface border-border/60 focus:border-primary/50 transition-colors"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={showPass ? "Ocultar senha" : "Mostrar senha"}
                  >
                    {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                {/* Password strength */}
                {password.length > 0 && (
                  <div className="mt-1.5 flex items-center gap-1.5">
                    {[1, 2, 3].map((s) => (
                      <div
                        key={s}
                        className="flex-1 h-1 rounded-full transition-all duration-300"
                        style={{ background: passStrength >= s ? passColors[passStrength] : "hsl(228 28% 18%)" }}
                      />
                    ))}
                    <span className="text-[10px] text-muted-foreground ml-1" style={{ color: passColors[passStrength] }}>
                      {passLabels[passStrength]}
                    </span>
                  </div>
                )}
              </div>

              <button
                id="btn-signup"
                disabled={loading || !email || password.length < 6}
                onClick={signUp}
                className="w-full py-3.5 rounded-xl font-bold text-sm text-primary-foreground flex items-center justify-center gap-2 transition-all duration-300 hover:opacity-90 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: "var(--grad-primary)" }}
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                Começar Jornada
              </button>
            </TabsContent>
          </Tabs>

          <p className="text-[10px] text-muted-foreground text-center mt-5 leading-relaxed">
            Ao criar conta, você concorda com os Termos de Uso.<br />
            Progresso salvo automaticamente na nuvem.
          </p>
        </div>
      </div>
    </main>
  );
}
