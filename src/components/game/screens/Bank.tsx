import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGame, fmt } from "@/game/store";
import { CARDS } from "@/game/data";
import { cardLimit } from "@/game/engine";
import { fmtShort } from "@/game/engine";
import {
  Ban, CheckCircle2, CreditCard, Lock, TrendingUp,
  Shield, AlertTriangle, Banknote, Receipt, Info
} from "lucide-react";
import { AnimatedNumber } from "@/components/game/AnimatedNumber";

// Score gauge ring
function ScoreRing({ score }: { score: number }) {
  const pct = (score / 1000) * 100;
  const size = 160;
  const sw = 12;
  const r = (size - sw * 2) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  const cx = size / 2;

  const color =
    score >= 800 ? "hsl(152 90% 48%)" :
    score >= 600 ? "hsl(188 100% 50%)" :
    score >= 400 ? "hsl(38 100% 58%)" : "hsl(348 95% 62%)";

  const label =
    score >= 800 ? "Excelente" :
    score >= 600 ? "Bom" :
    score >= 400 ? "Regular" : "Ruim";

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="rotate-[-90deg]" aria-hidden>
          <defs>
            <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={color} stopOpacity={0.4} />
              <stop offset="100%" stopColor={color} />
            </linearGradient>
            <filter id="scoreGlow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          {/* Track */}
          <circle cx={cx} cy={cx} r={r} fill="none" stroke="hsl(228 28% 14%)" strokeWidth={sw} />
          {/* Progress */}
          <circle
            cx={cx} cy={cx} r={r} fill="none"
            stroke="url(#scoreGrad)"
            strokeWidth={sw}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ - dash}
            filter="url(#scoreGlow)"
            style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.34, 1.56, 0.64, 1)" }}
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-4xl font-black number-mono font-display" style={{ color }}>{score}</div>
          <div className="text-xs text-muted-foreground mt-0.5">de 1000</div>
          <div className="text-[11px] font-bold mt-1" style={{ color }}>{label}</div>
        </div>
      </div>
    </div>
  );
}

export function Bank() {
  const s = useGame((x) => x.state)!;
  const { takeLoan, requestCard, payCard, closeCard } = useGame();
  const [loanAmt, setLoanAmt] = useState("5000");
  const [loanMon, setLoanMon] = useState("12");
  const [payAmounts, setPayAmounts] = useState<Record<string, string>>({});

  const totalDebt = s.cards.reduce((a, c) => a + c.balance, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="size-10 rounded-xl flex items-center justify-center" style={{ background: "var(--grad-primary)" }}>
          <CreditCard size={20} className="text-primary-foreground" />
        </div>
        <div>
          <h2 className="text-2xl font-black font-display text-gradient-primary">Central Bancária</h2>
          <p className="text-xs text-muted-foreground">Cartões, score, empréstimos e faturas.</p>
        </div>
      </div>

      <Tabs defaultValue="cards">
        <TabsList className="grid grid-cols-4 max-w-lg bg-surface rounded-xl p-1">
          <TabsTrigger value="cards" className="rounded-lg text-xs">Cartões</TabsTrigger>
          <TabsTrigger value="score" className="rounded-lg text-xs">Score</TabsTrigger>
          <TabsTrigger value="loans" className="rounded-lg text-xs">Empréstimos</TabsTrigger>
          <TabsTrigger value="invoice" className="rounded-lg text-xs">Faturas</TabsTrigger>
        </TabsList>

        {/* ── CARDS ── */}
        <TabsContent value="cards" className="space-y-5 mt-4">
          {/* My cards */}
          <div>
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <CreditCard size={13} className="text-primary" />
              Meus Cartões ({s.cards.length})
            </h3>
            {s.cards.length === 0 && (
              <div className="card-premium p-8 text-center">
                <CreditCard size={32} className="text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">Nenhum cartão ainda. Solicite o seu abaixo.</p>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {s.cards.map((c) => {
                const def = CARDS.find((d) => d.type === c.type)!;
                const util = isFinite(c.limit) ? (c.balance / c.limit) * 100 : (c.balance / 50000) * 100;
                const payAmt = payAmounts[c.id] || "";

                return (
                  <div key={c.id} className="credit-card-3d">
                    <div className="credit-card-inner">
                      <div
                        className={`credit-card-front bg-gradient-to-br ${def.gradient} text-white relative overflow-hidden`}
                        style={{
                          minHeight: 180,
                          boxShadow: "0 20px 50px hsl(0 0% 0% / 0.5), 0 0 0 1px hsl(220 30% 97% / 0.1)",
                        }}
                      >
                        {/* Decorative circles */}
                        <div className="absolute -top-8 -right-8 size-28 rounded-full bg-white/5" aria-hidden />
                        <div className="absolute -bottom-4 -left-4 size-20 rounded-full bg-white/5" aria-hidden />

                        {/* Blocked overlay */}
                        {c.blocked && (
                          <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center rounded-xl z-10">
                            <Lock size={24} className="text-destructive mb-1" />
                            <span className="text-xs text-destructive font-bold">BLOQUEADO</span>
                          </div>
                        )}

                        {/* Card content */}
                        <div className="relative z-10 h-full flex flex-col">
                          <div className="flex items-center justify-between">
                            <CreditCard size={22} className="opacity-90" />
                            <span className="text-[10px] uppercase tracking-[0.2em] opacity-75">{def.name}</span>
                          </div>

                          <div className="mt-auto">
                            <div className="text-[10px] uppercase opacity-70 mb-0.5">Fatura</div>
                            <div className="text-2xl font-black number-mono">{fmt(c.balance)}</div>
                            <div className="text-[10px] opacity-70 mt-1">
                              Limite: {def.unlimited ? "Ilimitado" : fmt(c.limit)}
                            </div>
                            {/* Utilization bar */}
                            <div className="mt-2 h-1 bg-white/20 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-700"
                                style={{
                                  width: `${Math.min(100, util)}%`,
                                  background: util > 80 ? "hsl(348 95% 62%)" : "rgba(255,255,255,0.7)",
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Actions below card */}
                    <div className="mt-3 flex gap-2">
                      <Input
                        type="number"
                        placeholder="Valor a pagar"
                        value={payAmt}
                        onChange={(e) => setPayAmounts((p) => ({ ...p, [c.id]: e.target.value }))}
                        className="text-xs h-8 bg-surface border-border/60"
                      />
                      <button
                        onClick={() => payCard(c.id, Number(payAmt) || c.balance)}
                        disabled={c.balance === 0}
                        className="px-3 h-8 rounded-lg text-[10px] font-bold text-primary-foreground transition-all hover:opacity-90 disabled:opacity-40 shrink-0"
                        style={{ background: "var(--grad-primary)" }}
                      >
                        Pagar
                      </button>
                      <button
                        onClick={() => closeCard(c.id)}
                        className="px-2 h-8 rounded-lg border border-border hover:border-destructive/40 hover:text-destructive text-muted-foreground transition-all"
                      >
                        <Ban size={12} />
                      </button>
                    </div>

                    {/* Card meta */}
                    <div className="mt-2 flex items-center gap-3 text-[10px] text-muted-foreground">
                      <span>Cashback: <b className="text-accent">{(def.cashback * 100).toFixed(1)}%</b></span>
                      <span>Juros: <b className="text-warning">{(def.monthlyInterest * 100).toFixed(1)}%/mês</b></span>
                      <span className="flex items-center gap-0.5">
                        Em dia: <b className="text-primary">{c.monthsOnTime}m</b>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Request card */}
          <div>
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <TrendingUp size={13} className="text-accent" />
              Solicitar Cartão
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {CARDS.map((c) => {
                const has = s.cards.some((x) => x.type === c.type);
                const eligible = s.creditScore >= c.scoreReq;
                const limit = cardLimit(s, c.type);

                return (
                  <div key={c.type} className={`card-premium p-4 ${!eligible ? "opacity-60" : ""}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className={`size-9 rounded-xl bg-gradient-to-br ${c.gradient} flex items-center justify-center`}>
                          <CreditCard size={16} className="text-white" />
                        </div>
                        <span className="font-bold text-sm font-display">{c.name}</span>
                      </div>
                      {has ? <CheckCircle2 size={16} className="text-accent" /> :
                       eligible ? <CheckCircle2 size={16} className="text-primary" /> :
                       <Lock size={16} className="text-muted-foreground/50" />}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px] mb-3">
                      {[
                        { l: "Limite est.", v: c.unlimited ? "Ilimitado" : fmtShort(limit) },
                        { l: "Juros/mês",  v: `${(c.monthlyInterest * 100).toFixed(1)}%` },
                        { l: "Anuidade",   v: fmt(c.annualFeePerMonth) + "/mês" },
                        { l: "Cashback",   v: `${(c.cashback * 100).toFixed(1)}%` },
                      ].map((item) => (
                        <div key={item.l} className="bg-surface-elevated rounded-lg p-1.5">
                          <div className="text-muted-foreground">{item.l}</div>
                          <div className="font-bold text-foreground/90">{item.v}</div>
                        </div>
                      ))}
                    </div>

                    <div className="text-[10px] text-muted-foreground mb-2">
                      Score mínimo: <span className={eligible ? "text-accent font-bold" : "text-destructive font-bold"}>{c.scoreReq}</span>
                      {!eligible && <span className="ml-1 text-muted-foreground/60">(seu: {s.creditScore})</span>}
                    </div>

                    <button
                      disabled={has || !eligible}
                      onClick={() => requestCard(c.type)}
                      className="w-full py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed text-primary-foreground"
                      style={{ background: has || !eligible ? "hsl(228 28% 18%)" : "var(--grad-primary)" }}
                    >
                      {has ? "Já possui" : eligible ? "Solicitar" : "Score insuficiente"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </TabsContent>

        {/* ── SCORE ── */}
        <TabsContent value="score" className="mt-4">
          <div className="max-w-md mx-auto space-y-4">
            <div className="card-premium p-6 text-center">
              <h3 className="text-sm font-semibold mb-4 flex items-center justify-center gap-2">
                <Shield size={14} className="text-primary" />
                Score de Crédito
              </h3>
              <ScoreRing score={s.creditScore} />
            </div>

            <div className="card-premium p-4 space-y-3">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Como funciona</h4>
              {[
                { label: "Histórico de pagamento", pct: 60, color: "hsl(188 100% 50%)" },
                { label: "Utilização do limite",   pct: 25, color: "hsl(152 90% 48%)" },
                { label: "Diversidade de cartões", pct: 15, color: "hsl(268 90% 68%)" },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-[10px] mb-1 text-muted-foreground">
                    <span>{item.label}</span>
                    <span style={{ color: item.color }}>{item.pct}%</span>
                  </div>
                  <div className="stat-bar">
                    <div className="stat-bar-fill" style={{ width: `${item.pct}%`, background: item.color }} />
                  </div>
                </div>
              ))}
              <p className="text-[10px] text-muted-foreground">Pague suas faturas em dia para subir o score.</p>
            </div>
          </div>
        </TabsContent>

        {/* ── LOANS ── */}
        <TabsContent value="loans" className="space-y-4 mt-4">
          <div className="card-premium p-5 relative overflow-hidden group">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-warning/5 rounded-bl-full pointer-events-none" />
            <div className="absolute -left-10 top-10 text-warning/5 transform -rotate-12 pointer-events-none">
              <Banknote size={120} strokeWidth={1} />
            </div>

            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2 relative z-10">
              <Banknote size={16} className="text-warning" />
              Empréstimos Ativos
            </h3>

            {s.loans.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 text-center relative z-10">
                <div className="size-12 rounded-full bg-surface flex items-center justify-center mb-3 border border-border/50">
                  <CheckCircle2 size={24} className="text-muted-foreground/40" />
                </div>
                <p className="text-sm text-muted-foreground">Nenhum empréstimo ativo.</p>
                <p className="text-[10px] text-muted-foreground/60 mt-1">Seu nome está limpo na praça.</p>
              </div>
            ) : (
              <div className="space-y-3 relative z-10">
                {s.loans.map((l, i) => (
                  <div key={i} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 rounded-xl bg-surface-elevated/80 border border-border/50 hover:border-warning/30 transition-all">
                    <div>
                      <div className="text-[10px] uppercase tracking-widest text-warning/80 mb-1 font-bold">Contrato #{1000 + i}</div>
                      <div className="text-lg font-black number-mono">{fmt(l.amount)}</div>
                      <div className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-2">
                        <span className="bg-surface px-1.5 py-0.5 rounded">{l.monthsLeft} meses restantes</span>
                        <span>{fmt(l.monthlyPayment)}/mês</span>
                      </div>
                    </div>
                    <div className="text-left sm:text-right mt-3 sm:mt-0 w-full sm:w-auto pt-3 sm:pt-0 border-t border-border/30 sm:border-0">
                      <div className="text-[9px] uppercase tracking-wider text-muted-foreground mb-0.5">Saldo Devedor</div>
                      <div className="text-base font-black text-warning number-mono">{fmt(l.remaining)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card-premium p-5 relative overflow-hidden">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <AlertTriangle size={16} className="text-warning" />
              Nova Solicitação de Crédito
            </h3>
            
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Valor (R$)</label>
                <Input
                  type="number"
                  placeholder="Ex: 10.000"
                  value={loanAmt}
                  onChange={(e) => setLoanAmt(e.target.value)}
                  className="mt-1 text-sm bg-surface-elevated border-border/60 h-10 font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Prazo (Meses)</label>
                <Input
                  type="number"
                  placeholder="Ex: 24"
                  value={loanMon}
                  onChange={(e) => setLoanMon(e.target.value)}
                  className="mt-1 text-sm bg-surface-elevated border-border/60 h-10 font-mono"
                />
              </div>
            </div>

            {loanAmt && loanMon && Number(loanAmt) > 0 && Number(loanMon) > 0 && (
              <div className="bg-gradient-to-br from-surface-elevated to-surface border border-warning/20 rounded-xl p-4 mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-muted-foreground">CET (Juros):</span>
                  <span className="text-xs font-bold text-warning">2.5% a.m.</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-muted-foreground">Valor da Parcela:</span>
                  <span className="text-sm font-black text-warning number-mono">
                    {fmt(Math.ceil(Number(loanAmt) * (1 + 0.025 * Number(loanMon)) / Number(loanMon)))}
                  </span>
                </div>
                <div className="h-px bg-border/50 my-2" />
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Custo Total:</span>
                  <span className="text-sm font-black text-destructive number-mono">
                    {fmt(Math.floor(Number(loanAmt) * (1 + 0.025 * Number(loanMon))))}
                  </span>
                </div>
              </div>
            )}

            <button
              onClick={() => takeLoan(Number(loanAmt), Number(loanMon))}
              disabled={!loanAmt || Number(loanAmt) <= 0 || !loanMon || Number(loanMon) < 1}
              className="w-full py-3 rounded-xl text-xs font-bold text-black transition-all hover:opacity-90 disabled:opacity-40 uppercase tracking-wider"
              style={{ background: loanAmt && Number(loanAmt) > 0 ? "hsl(45 100% 58%)" : "hsl(228 28% 18%)", color: loanAmt && Number(loanAmt) > 0 ? "#000" : "hsl(228 15% 50%)" }}
            >
              Assinar Contrato
            </button>
          </div>
        </TabsContent>

        {/* ── INVOICE ── */}
        <TabsContent value="invoice" className="mt-4">
          <div className="max-w-md mx-auto card-premium p-0 overflow-hidden">
            {/* Header Fatura (Estilo Nubank/Inter) */}
            <div className="bg-surface-elevated p-6 border-b border-border/50 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-destructive/5 rounded-bl-full pointer-events-none" />
              <Receipt size={24} className="text-destructive mb-4 opacity-80" />
              <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Fatura Atual</div>
              <div className={`text-5xl font-black number-mono font-display tracking-tight ${totalDebt > 0 ? "text-destructive" : "text-primary"}`}>
                <AnimatedNumber value={totalDebt} format={fmt} />
              </div>
              <div className="mt-2 text-[11px] text-muted-foreground">
                {totalDebt === 0 ? (
                  <span className="text-primary font-bold">Tudo certo! Sem faturas abertas.</span>
                ) : (
                  <span>Fechamento no próximo ciclo.</span>
                )}
              </div>
            </div>
            
            {/* Breakdown */}
            <div className="p-6 bg-surface">
              <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-4">Cartões com Fatura</div>
              {totalDebt === 0 ? (
                <div className="text-center py-4">
                  <div className="size-10 rounded-full bg-surface-elevated flex items-center justify-center mx-auto mb-2 border border-border/50">
                    <CheckCircle2 size={18} className="text-primary" />
                  </div>
                  <p className="text-xs text-muted-foreground">Você está em dia com todas as suas faturas.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {s.cards.filter((c) => c.balance > 0).map((c) => {
                    const def = CARDS.find((d) => d.type === c.type)!;
                    return (
                      <div key={c.id} className="flex justify-between items-center p-3 rounded-lg bg-surface-elevated/50 border border-border/30">
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-8 rounded-full bg-gradient-to-b ${def.gradient}`} />
                          <div>
                            <div className="text-xs font-bold">{def.name}</div>
                            <div className="text-[9px] text-muted-foreground uppercase">Terminado em {c.id.substring(c.id.length - 4)}</div>
                          </div>
                        </div>
                        <div className="text-sm font-black number-mono">{fmt(c.balance)}</div>
                      </div>
                    );
                  })}
                </div>
              )}
              
              <div className="mt-6 p-3 rounded-lg bg-warning/10 border border-warning/20 text-[10px] text-warning/90 leading-relaxed flex gap-2 items-start">
                <Info size={14} className="shrink-0 mt-0.5" />
                <p>
                  A fatura dos cartões é cobrada automaticamente do seu saldo em conta a cada mês. Pagar o mínimo ou atrasar gera juros rotativos que podem comprometer seu patrimônio rapidamente.
                </p>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
