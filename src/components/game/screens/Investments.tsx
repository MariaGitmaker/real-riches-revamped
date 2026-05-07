import { useGame, fmt } from "@/game/store";
import { INVEST_TYPES } from "@/game/data";
import { CandleChart } from "@/components/game/premium/CandleChart";
import { CycleBadge } from "@/components/game/premium/CycleBadge";
import { AnimatedNumber } from "@/components/game/AnimatedNumber";
import { fmtShort } from "@/game/engine";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import {
  TrendingUp, TrendingDown, ArrowUpRight,
  ArrowDownRight, DollarSign, BarChart3, Info,
  Building, Bitcoin, Rocket, PiggyBank, Landmark, FileText
} from "lucide-react";

export function Investments() {
  const s = useGame((x) => x.state)!;
  const market = useGame((x) => x.market);
  const { invest, withdraw } = useGame();
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<"all" | "fixed" | "variable">("all");

  const totalInvested = Object.values(s.investments).reduce((a, b) => a + b, 0);

  const filtered = INVEST_TYPES.filter((it) => {
    if (activeTab === "fixed") return it.type === "fixed";
    if (activeTab === "variable") return it.type === "variable";
    return true;
  });

  return (
    <div className="space-y-4 pb-12">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black font-display text-gradient-primary">Mesa de Operações</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Renda fixa, ações, cripto, fundos imobiliários e startups.
          </p>
        </div>
        <CycleBadge />
      </div>

      {/* Portfolio summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="card-premium p-4 flex flex-col justify-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-accent/10 rounded-bl-full pointer-events-none" />
          <div className="text-[9px] text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1">
            <DollarSign size={10} className="text-accent" /> Total Investido
          </div>
          <div className="text-xl font-black text-gradient-gold number-mono">
            <AnimatedNumber value={totalInvested} format={fmtShort} />
          </div>
        </div>
        <div className="card-premium p-4 flex flex-col justify-center">
          <div className="text-[9px] text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1">
            <BarChart3 size={10} className="text-primary" /> Ativos Ativos
          </div>
          <div className="text-xl font-black text-primary number-mono">
            {Object.values(s.investments).filter((v) => v > 0).length}
          </div>
        </div>
        <div className="card-premium p-4 flex flex-col justify-center">
          <div className="text-[9px] text-muted-foreground uppercase tracking-wider mb-1">Renda Fixa</div>
          <div className="text-xl font-black text-accent number-mono">
            {fmtShort(
              INVEST_TYPES.filter((it) => it.type === "fixed")
                .reduce((a, it) => a + (s.investments[it.id] || 0), 0)
            )}
          </div>
        </div>
        <div className="card-premium p-4 flex flex-col justify-center">
          <div className="text-[9px] text-muted-foreground uppercase tracking-wider mb-1">Renda Variável</div>
          <div className="text-xl font-black text-purple-DEFAULT number-mono">
            {fmtShort(
              INVEST_TYPES.filter((it) => it.type === "variable")
                .reduce((a, it) => a + (s.investments[it.id] || 0), 0)
            )}
          </div>
        </div>
      </div>

      {/* Tab filter */}
      <div className="flex gap-2">
        {(["all", "fixed", "variable"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex-1 md:flex-none ${
              activeTab === tab
                ? "text-primary-foreground shadow-lg shadow-primary/20"
                : "bg-surface-elevated text-muted-foreground border border-border/50 hover:text-foreground hover:border-primary/30"
            }`}
            style={activeTab === tab ? { background: "var(--grad-primary)" } : {}}
          >
            {tab === "all" ? "Visão Geral" : tab === "fixed" ? "Renda Fixa" : "Renda Variável"}
          </button>
        ))}
      </div>

      {/* Asset cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
        {filtered.map((it) => {
          const cur = s.investments[it.id] || 0;
          const v = amounts[it.id] || "";
          const hist = market[it.id] || [];
          const last = hist[hist.length - 1] ?? 100;
          const prev = hist[hist.length - 2] ?? last;
          const delta = ((last - prev) / prev) * 100;
          const isVar = it.type === "variable";
          const hasFunds = cur > 0;

          return (
            <div
              key={it.id}
              className={`card-premium overflow-hidden transition-all duration-300 ${hasFunds ? "border-primary/30 shadow-[0_4px_20px_hsl(var(--primary)/0.05)]" : ""}`}
            >
              {/* Card Header Premium */}
              <div className="p-4 border-b border-border/30 bg-gradient-to-r from-surface-elevated/50 to-transparent">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="size-12 rounded-xl bg-surface-elevated border border-border flex items-center justify-center shrink-0">
                      <InvestmentIllustration id={it.id} />
                    </div>
                    <div>
                      <div className="font-bold text-base font-display flex items-center gap-2">
                        {it.name}
                        {isVar && (
                          <span className={`flex items-center text-[10px] px-1.5 py-0.5 rounded-sm font-bold ${delta >= 0 ? "bg-accent/10 text-accent" : "bg-destructive/10 text-destructive"}`}>
                            {delta >= 0 ? <TrendingUp size={10} className="mr-0.5"/> : <TrendingDown size={10} className="mr-0.5"/>}
                            {Math.abs(delta).toFixed(1)}%
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-muted-foreground flex items-center gap-1.5 mt-0.5">
                        <span className={`px-1.5 py-0.5 rounded uppercase font-bold text-[8px] ${isVar ? "bg-purple-500/20 text-purple-400" : "bg-accent/20 text-accent"}`}>
                          {isVar ? "Variável" : "Fixa"}
                        </span>
                        <span>Rentabilidade base: {(it.ret * 100).toFixed(1)}%/mês</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[9px] text-muted-foreground uppercase tracking-wider mb-0.5">Posição Atual</div>
                    <div className={`font-black number-mono text-xl ${hasFunds ? "text-gradient-gold" : "text-muted-foreground/30"}`}>
                      {hasFunds ? <AnimatedNumber value={cur} format={fmtShort} /> : "R$ 0,00"}
                    </div>
                  </div>
                  {isVar && hasFunds && (
                    <div className={`text-right ${delta >= 0 ? "text-accent" : "text-destructive"}`}>
                      <div className="text-[9px] uppercase tracking-wider mb-0.5 opacity-80">Hoje</div>
                      <div className="text-sm font-bold number-mono flex items-center gap-0.5 justify-end">
                        {delta >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                        {Math.abs(cur * (delta/100)).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Chart for variable */}
              {isVar && (
                <div className="px-4 pt-3 pb-1 border-b border-border/20">
                  <CandleChart history={hist} height={70} />
                </div>
              )}

              {/* Info & Actions */}
              <div className="p-4 space-y-4">
                {/* Fixed rate info */}
                {!isVar && (
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground p-2.5 bg-surface-elevated/50 border border-border/30 rounded-lg">
                    <Info size={12} className="text-primary shrink-0" />
                    <span>Investimento seguro. Rendimento estável de <b className="text-accent">{(it.ret * 100).toFixed(2)}% ao mês</b>.</span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <span
                    className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                      it.risk < 0.05 ? "badge-common text-emerald-400 border-emerald-400/20" :
                      it.risk < 0.15 ? "badge-rare text-blue-400 border-blue-400/20" :
                      it.risk < 0.30 ? "badge-epic text-purple-400 border-purple-400/20" : "badge-legendary text-amber-400 border-amber-400/20"
                    }`}
                  >
                    Risco {(it.risk * 100).toFixed(0)}%
                  </span>
                  <span className="text-[9px] text-muted-foreground bg-surface-elevated px-2 py-0.5 rounded-full">
                    Mínimo: {fmtShort(it.min)}
                  </span>
                </div>

                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder={`Aporte (Min ${fmtShort(it.min)})`}
                    value={v}
                    onChange={(e) => setAmounts((a) => ({ ...a, [it.id]: e.target.value }))}
                    className="text-xs bg-surface border-border/60 focus:border-primary/50 h-9 font-mono"
                    min={it.min}
                  />
                  <div className="flex gap-1">
                    <button
                      onClick={() => { invest(it.id, Number(v)); setAmounts((a) => ({ ...a, [it.id]: "" })); }}
                      disabled={!v || Number(v) < it.min || s.money < Number(v)}
                      className="px-3 h-9 rounded-lg text-[10px] font-bold text-primary-foreground transition-all hover:opacity-90 disabled:opacity-40 shrink-0"
                      style={{ background: "var(--grad-primary)" }}
                    >
                      Aportar
                    </button>
                    <button
                      onClick={() => { withdraw(it.id, Number(v) || cur); setAmounts((a) => ({ ...a, [it.id]: "" })); }}
                      disabled={cur <= 0}
                      className="px-3 h-9 rounded-lg text-[10px] font-bold border border-border hover:border-destructive/40 hover:text-destructive hover:bg-destructive/10 transition-all disabled:opacity-40 shrink-0 text-muted-foreground"
                    >
                      Resgatar
                    </button>
                  </div>
                </div>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}

// ==========================================
// ÍCONES/SVGs DOS INVESTIMENTOS
// ==========================================
function InvestmentIllustration({ id }: { id: string }) {
  const iconProps = { size: 24, strokeWidth: 1.5 };
  
  switch (id) {
    case "poupanca":
      return <PiggyBank {...iconProps} className="text-emerald-400" />;
    case "tesouro":
      return <Landmark {...iconProps} className="text-amber-500" />;
    case "cdb":
      return <FileText {...iconProps} className="text-blue-400" />;
    case "fii":
      return <Building {...iconProps} className="text-indigo-400" />;
    case "acoes":
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-purple-400">
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline>
          <polyline points="16 7 22 7 22 13"></polyline>
        </svg>
      );
    case "cripto":
      return <Bitcoin {...iconProps} className="text-yellow-500 animate-pulse-slow" />;
    case "startup_inv":
      return <Rocket {...iconProps} className="text-pink-400" />;
    default:
      return <DollarSign {...iconProps} className="text-muted-foreground" />;
  }
}
