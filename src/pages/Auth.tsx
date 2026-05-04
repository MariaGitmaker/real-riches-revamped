import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Loader2, Sparkles } from "lucide-react";

export default function Auth() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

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

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <Card className="surface-card w-full max-w-md p-8 animate-scale-in">
        <div className="flex items-center gap-3 mb-6">
          <Sparkles className="text-primary" />
          <h1 className="text-2xl font-bold text-gradient-primary">Riqueza Real</h1>
        </div>
        <Tabs defaultValue="login">
          <TabsList className="grid grid-cols-2 w-full mb-4">
            <TabsTrigger value="login">Entrar</TabsTrigger>
            <TabsTrigger value="signup">Criar conta</TabsTrigger>
          </TabsList>
          <TabsContent value="login" className="space-y-3">
            <Input type="email" placeholder="email@exemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input type="password" placeholder="senha" value={password} onChange={(e) => setPassword(e.target.value)} />
            <Button className="w-full" onClick={signIn} disabled={loading || !email || !password}>
              {loading && <Loader2 className="animate-spin" />} Entrar
            </Button>
          </TabsContent>
          <TabsContent value="signup" className="space-y-3">
            <Input placeholder="Seu nome" value={name} onChange={(e) => setName(e.target.value)} />
            <Input type="email" placeholder="email@exemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input type="password" placeholder="senha (mín. 6 caracteres)" value={password} onChange={(e) => setPassword(e.target.value)} />
            <Button className="w-full" onClick={signUp} disabled={loading || !email || password.length < 6}>
              {loading && <Loader2 className="animate-spin" />} Criar conta
            </Button>
          </TabsContent>
        </Tabs>
        <Button variant="ghost" className="w-full mt-4 text-muted-foreground" onClick={() => nav("/")}>Voltar</Button>
      </Card>
    </main>
  );
}
