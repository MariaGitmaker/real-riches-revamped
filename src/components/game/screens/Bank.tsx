import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useGame, fmt } from "@/game/store";
import { CARDS } from "@/game/data";
import { cardLimit } from "@/game/engine";
import { Ban, CheckCircle2, CreditCard, Gauge, Lock } from "lucide-react";

export function Bank() {
  const s = useGame((x) => x.state)!;
  const { takeLoan, requestCard, payCard, closeCard } = useGame();
  const [loanAmt, setLoanAmt] = useState("5000");
  const [loanMon, setLoanMon] = useState("12");

  return (
    <Tabs defaultValue="cards">
      <TabsList className="grid grid-cols-4 w-full max-w-xl mb-4">
        <TabsTrigger value="cards">Cartões</TabsTrigger>
        <TabsTrigger value="score">Score</TabsTrigger>
        <TabsTrigger value="loans">Empréstimos</TabsTrigger>
        <TabsTrigger value="invoice">Fatura</TabsTrigger>
      </TabsList>

      <TabsContent value="cards" className="space-y-4">
        <h3 className="font-semibold">Meus cartões</h3>
        {s.cards.length === 0 && <p className="text-sm text-muted-foreground">Nenhum cartão ainda. Solicite o seu abaixo.</p>}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {s.cards.map((c) => {
            const def = CARDS.find((d) => d.type === c.type)!;
            const util = isFinite(c.limit) ? (c.balance / c.limit) * 100 : (c.balance / 50000) * 100;
            return (
              <Card key={c.id} className={`p-4 relative overflow-hidden bg-gradient-to-br ${def.gradient} text-white`}>
                {c.blocked && <div className="absolute inset-0 bg-black/60 flex items-center justify-center"><Lock className="size-8" /></div>}
                <div className="flex items-center justify-between">
                  <CreditCard className="size-6" />
                  <span className="text-xs uppercase opacity-80">{def.name}</span>
                </div>
                <div className="mt-6 text-xs opacity-80">Saldo da fatura</div>
                <div className="text-xl font-bold number-mono">{fmt(c.balance)}</div>
                <div className="text-xs opacity-80 mt-2">Limite: {def.unlimited ? "Ilimitado" : fmt(c.limit)}</div>
                <Progress value={Math.min(100, util)} className="mt-1 h-1.5 bg-white/20" />
                <div className="flex gap-2 mt-3">
                  <Button size="sm" variant="secondary" onClick={() => payCard(c.id, c.balance)} disabled={c.balance === 0 || s.money < c.balance}>
                    Pagar tudo
                  </Button>
                  <Button size="sm" variant="ghost" className="text-white hover:bg-white/10" onClick={() => closeCard(c.id)}>
                    <Ban className="size-3" /> Cancelar
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>

        <h3 className="font-semibold mt-6">Solicitar cartão</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {CARDS.map((c) => {
            const has = s.cards.some((x) => x.type === c.type);
            const eligible = s.creditScore >= c.scoreReq;
            const limit = cardLimit(s, c.type);
            return (
              <Card key={c.type} className="surface-card p-4 hover-glow">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{c.name}</span>
                  {has ? <CheckCircle2 className="size-4 text-accent" /> : eligible ? <CheckCircle2 className="size-4 text-primary" /> : <Lock className="size-4 text-muted-foreground" />}
                </div>
                <div className="text-xs text-muted-foreground mt-2 space-y-0.5">
                  <div>Limite estimado: <span className="text-foreground">{c.unlimited ? "Ilimitado" : fmt(limit)}</span></div>
                  <div>Juros mês: {(c.monthlyInterest * 100).toFixed(1)}%</div>
                  <div>Anuidade: {fmt(c.annualFeePerMonth)}/mês</div>
                  <div>Cashback: {(c.cashback * 100).toFixed(1)}%</div>
                  <div>Score mín.: {c.scoreReq}</div>
                </div>
                <Button size="sm" className="w-full mt-3" disabled={has || !eligible} onClick={() => requestCard(c.type)}>
                  {has ? "Já possui" : eligible ? "Solicitar" : `Score insuficiente`}
                </Button>
              </Card>
            );
          })}
        </div>
      </TabsContent>

      <TabsContent value="score">
        <Card className="surface-card p-6 max-w-md mx-auto text-center">
          <Gauge className="size-10 text-primary mx-auto" />
          <div className="text-5xl font-bold text-gradient-primary mt-2 number-mono">{s.creditScore}</div>
          <div className="text-sm text-muted-foreground">de 1000</div>
          <Progress value={(s.creditScore / 1000) * 100} className="mt-4" />
          <div className="text-left text-xs text-muted-foreground mt-4 space-y-1">
            <div>• Histórico de pagamento (60%)</div>
            <div>• Utilização do limite (25%)</div>
            <div>• Diversidade de cartões (15%)</div>
            <div className="mt-2">Pague suas faturas em dia para subir.</div>
          </div>
        </Card>
      </TabsContent>

      <TabsContent value="loans" className="space-y-4">
        <Card className="surface-card p-4">
          <h3 className="font-semibold mb-3">Empréstimos ativos</h3>
          {s.loans.length === 0 && <p className="text-sm text-muted-foreground">Nenhum empréstimo ativo.</p>}
          {s.loans.map((l, i) => (
            <div key={i} className="flex justify-between items-center py-2 border-b border-border/30 last:border-0">
              <div>
                <div className="text-sm">{fmt(l.amount)} contratado</div>
                <div className="text-xs text-muted-foreground">{l.monthsLeft} meses · parcela {fmt(l.monthlyPayment)}</div>
              </div>
              <div className="text-right text-sm number-mono">{fmt(l.remaining)}</div>
            </div>
          ))}
        </Card>
        <Card className="surface-card p-4">
          <h3 className="font-semibold mb-3">Solicitar empréstimo</h3>
          <div className="flex flex-col md:flex-row gap-2">
            <Input type="number" placeholder="Valor" value={loanAmt} onChange={(e) => setLoanAmt(e.target.value)} />
            <Input type="number" placeholder="Meses" value={loanMon} onChange={(e) => setLoanMon(e.target.value)} />
            <Button onClick={() => takeLoan(Number(loanAmt), Number(loanMon))}>Solicitar</Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">Juros 2.5% ao mês.</p>
        </Card>
      </TabsContent>

      <TabsContent value="invoice">
        <Card className="surface-card p-4">
          <h3 className="font-semibold mb-3">Fatura total</h3>
          <div className="text-3xl font-bold number-mono text-warning">{fmt(s.cards.reduce((a, c) => a + c.balance, 0))}</div>
          <p className="text-xs text-muted-foreground mt-2">A fatura é cobrada automaticamente todo mês. Pagamento mínimo gera juros sobre o restante.</p>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
