import { useGame, fmt } from "@/game/store";
import { PROPERTIES, BUSINESSES } from "@/game/data";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { fmtShort } from "@/game/engine";
import {
  Briefcase, Megaphone, Rocket, Sparkles, UserMinus,
  UserPlus, Home, TrendingUp, Lock, CheckCircle2,
  Building2, MonitorSmartphone, Utensils, Shirt, Coffee, Handshake, Landmark, Cpu, Database
} from "lucide-react";

const TIER_NAMES = ["Loja Local", "Rede Regional", "Franquia Nacional", "Multinacional", "Conglomerado Global"];
const TIER_COLORS = [
  { bg: "hsl(220 30% 20%)", text: "hsl(220 15% 80%)", grad: "linear-gradient(135deg, hsl(220 30% 18%), hsl(220 25% 24%))" },
  { bg: "hsl(188 50% 20%)", text: "hsl(188 80% 70%)", grad: "linear-gradient(135deg, hsl(188 50% 16%), hsl(188 40% 22%))" },
  { bg: "hsl(38 60% 20%)",  text: "hsl(45 100% 70%)", grad: "linear-gradient(135deg, hsl(38 60% 16%), hsl(45 80% 22%))" },
  { bg: "hsl(268 50% 22%)", text: "hsl(268 80% 80%)", grad: "linear-gradient(135deg, hsl(268 50% 18%), hsl(268 40% 26%))" },
  { bg: "hsl(0 0% 8%)",     text: "hsl(0 0% 90%)",    grad: "linear-gradient(135deg, hsl(228 20% 10%), hsl(0 0% 6%))" },
];

export function Properties() {
  const s = useGame((x) => x.state)!;
  const { buyProperty, buyBusiness, upgradeBusiness, bizAction } = useGame();

  return (
    <div className="space-y-4 pb-12">
      <div>
        <h2 className="text-2xl font-black font-display text-gradient-primary">Portfólio Real</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Empresas, imóveis e ativos do mundo real.</p>
      </div>

      <Tabs defaultValue="biz">
        <TabsList className="grid grid-cols-2 max-w-xs bg-surface rounded-xl p-1">
          <TabsTrigger value="biz" className="rounded-lg">
            <Briefcase size={12} className="mr-1.5" />Empresas
          </TabsTrigger>
          <TabsTrigger value="prop" className="rounded-lg">
            <Home size={12} className="mr-1.5" />Imóveis
          </TabsTrigger>
        </TabsList>

        {/* ── BUSINESSES ── */}
        <TabsContent value="biz" className="space-y-6 mt-4">
          
          {/* OWNED BUSINESSES */}
          {s.businesses.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Briefcase size={13} className="text-primary" />
                Meu Império Corporativo
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {s.businesses.map((b, i) => {
                  const def = BUSINESSES.find((x) => x.id === b.id)!;
                  const tier = b.tier ?? 1;
                  const eff = b.efficiency ?? 70;
                  const sat = b.satisfaction ?? 70;
                  const val = b.valuation ?? def.cost * b.level;
                  const profit = b.revenue - b.expenses - b.employees * 800;
                  const tc = TIER_COLORS[tier - 1];

                  return (
                    <div key={i} className="card-premium overflow-hidden group">
                      {/* Premium Header with SVG */}
                      <div className="relative p-5 overflow-hidden" style={{ background: tc.grad }}>
                        {/* Abstract background shapes */}
                        <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
                        
                        <div className="flex justify-between items-start relative z-10">
                          <div className="flex items-center gap-3">
                            <div className="size-12 rounded-xl bg-black/20 flex items-center justify-center shrink-0 border border-white/10 shadow-inner">
                              <BusinessIllustration id={def.id} />
                            </div>
                            <div>
                              <div className="text-[9px] uppercase tracking-wider mb-0.5" style={{ color: tc.text, opacity: 0.8 }}>
                                {TIER_NAMES[tier - 1]}
                              </div>
                              <div className="font-black text-lg font-display tracking-tight" style={{ color: tc.text }}>
                                {def.name}
                              </div>
                              <div className="text-[10px] flex items-center gap-2" style={{ color: tc.text, opacity: 0.8 }}>
                                <span className="bg-black/20 px-1.5 py-0.5 rounded">Nv {b.level}</span>
                                <span>{b.employees} funcionários</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-[9px] uppercase tracking-wider" style={{ color: tc.text, opacity: 0.8 }}>Valuation</div>
                            <div className="font-black number-mono text-base" style={{ color: tc.text }}>
                              {fmtShort(val)}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Stats & Controls */}
                      <div className="p-4 space-y-4">
                        <div className="grid grid-cols-3 gap-2">
                          <div className="bg-surface-elevated rounded-lg p-2 text-center border border-border/40">
                            <div className="text-[9px] text-muted-foreground uppercase">Receita</div>
                            <div className="text-xs font-bold number-mono text-accent">+{fmtShort(b.revenue)}</div>
                          </div>
                          <div className="bg-surface-elevated rounded-lg p-2 text-center border border-border/40">
                            <div className="text-[9px] text-muted-foreground uppercase">Custos</div>
                            <div className="text-xs font-bold number-mono text-destructive">-{fmtShort(b.expenses + b.employees * 800)}</div>
                          </div>
                          <div className="bg-surface-elevated rounded-lg p-2 text-center border border-border/40">
                            <div className="text-[9px] text-muted-foreground uppercase">Lucro</div>
                            <div className={`text-xs font-bold number-mono ${profit >= 0 ? "text-accent" : "text-destructive"}`}>
                              {fmtShort(profit)}
                            </div>
                          </div>
                        </div>

                        {/* Health Bars */}
                        <div className="space-y-2.5">
                          {[
                            { label: "Eficiência Operacional", val: eff, color: "hsl(188 100% 50%)", grad: "var(--grad-primary)" },
                            { label: "Satisfação dos Clientes", val: sat, color: "hsl(152 90% 48%)", grad: "var(--grad-money)" },
                          ].map((bar) => (
                            <div key={bar.label}>
                              <div className="flex justify-between text-[9px] font-semibold text-muted-foreground mb-1">
                                <span>{bar.label}</span>
                                <span style={{ color: bar.color }}>{Math.round(bar.val)}%</span>
                              </div>
                              <div className="h-1.5 bg-surface-elevated rounded-full overflow-hidden">
                                <div 
                                  className="h-full rounded-full transition-all duration-1000 relative" 
                                  style={{ width: `${bar.val}%`, background: bar.grad }}
                                >
                                  <div className="absolute inset-0 bg-white/20 animate-shimmer" style={{ backgroundSize: "200% 100%" }} />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Actions */}
                        <div className="grid grid-cols-3 gap-2 pt-1 border-t border-border/30">
                          {[
                            { label: "Marketing", icon: Megaphone, action: "marketing" as const, bg: "hover:bg-[hsl(188_100%_50%/0.1)] hover:text-[hsl(188_100%_50%)] hover:border-[hsl(188_100%_50%/0.4)]" },
                            { label: "Contratar", icon: UserPlus, action: "hire" as const, bg: "hover:bg-[hsl(152_90%_48%/0.1)] hover:text-[hsl(152_90%_48%)] hover:border-[hsl(152_90%_48%/0.4)]" },
                            { label: "Demitir",   icon: UserMinus, action: "fire" as const, bg: "hover:bg-[hsl(348_95%_62%/0.1)] hover:text-[hsl(348_95%_62%)] hover:border-[hsl(348_95%_62%/0.4)]" },
                            { label: "Inovar",    icon: Sparkles, action: "innovate" as const, bg: "hover:bg-[hsl(268_90%_68%/0.1)] hover:text-[hsl(268_90%_68%)] hover:border-[hsl(268_90%_68%/0.4)]" },
                            { label: "Upgrade",   icon: TrendingUp, action: null, bg: "hover:bg-[hsl(45_100%_58%/0.1)] hover:text-[hsl(45_100%_58%)] hover:border-[hsl(45_100%_58%/0.4)]" },
                            { label: "Expandir",  icon: Rocket, action: "expand" as const, bg: "hover:bg-[hsl(18_100%_62%/0.1)] hover:text-[hsl(18_100%_62%)] hover:border-[hsl(18_100%_62%/0.4)]" },
                          ].map((btn) => {
                            const Icon = btn.icon;
                            const disabled = btn.action === "expand" && tier >= 5;
                            return (
                              <button
                                key={btn.label}
                                disabled={disabled}
                                onClick={() => btn.action ? bizAction(i, btn.action) : upgradeBusiness(i)}
                                className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[10px] font-bold border border-border bg-surface text-muted-foreground transition-all disabled:opacity-30 disabled:cursor-not-allowed ${btn.bg}`}
                              >
                                <Icon size={12} strokeWidth={2.5} />
                                {btn.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* BUY NEW BUSINESS */}
          <div>
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <Building2 size={13} className="text-accent" />
              Mercado Corporativo
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {BUSINESSES.map((b) => {
                const ok = s.level >= b.req.level && (!b.req.knowledge || s.knowledge >= b.req.knowledge) && (!b.req.edu || s.education.includes(b.req.edu));
                const afford = s.money >= b.cost;
                const owned = s.businesses.some((x) => x.id === b.id);

                return (
                  <div key={b.id} className={`card-premium p-4 flex gap-4 transition-all hover:-translate-y-1 ${!ok ? "opacity-50 grayscale-[50%]" : ""}`}>
                    {/* Imagem do negócio */}
                    <div className="size-16 rounded-xl bg-gradient-to-br from-surface-elevated to-surface flex items-center justify-center shrink-0 border border-border/50">
                      <BusinessIllustration id={b.id} />
                    </div>
                    
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="font-bold text-sm font-display leading-tight">{b.name}</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5 mb-1.5">
                          Nv {b.req.level}+ · {b.emp} funcionários
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <div className="text-[9px] text-muted-foreground">Investimento</div>
                          <div className="text-sm font-black number-mono text-foreground">{fmtShort(b.cost)}</div>
                        </div>
                        <button
                          disabled={!ok || !afford || owned}
                          onClick={() => buyBusiness(b.id)}
                          className="px-4 py-1.5 rounded-lg text-[10px] font-bold transition-all disabled:opacity-40 text-primary-foreground flex items-center gap-1"
                          style={{ background: ok && afford && !owned ? "var(--grad-primary)" : "hsl(228 28% 18%)" }}
                        >
                          {owned ? <><CheckCircle2 size={12}/> Adquirido</> : !ok ? <><Lock size={10} /> Bloqueado</> : "Abrir"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </TabsContent>

        {/* ── PROPERTIES ── */}
        <TabsContent value="prop" className="space-y-4 mt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Home size={13} className="text-primary" />
              Mercado Imobiliário
              <span className="text-xs text-muted-foreground">({s.properties.length} imóveis possuídos)</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 md:grid-cols-2 gap-4">
            {PROPERTIES.map((p) => {
              const ownedCount = s.properties.filter((x) => x.id === p.id).length;
              const afford = s.money >= p.cost;

              return (
                <div key={p.id} className={`card-premium overflow-hidden group transition-all ${ownedCount > 0 ? "border-primary/40 ring-1 ring-primary/20" : ""}`}>
                  
                  {/* Real Estate SVG Canvas */}
                  <div className="relative h-48 bg-gradient-to-b from-surface to-surface-elevated flex items-end justify-center overflow-hidden border-b border-border/50">
                    <div className="absolute inset-0 bg-grid-white/[0.02]" />
                    <div className="relative z-10 w-full h-full flex items-end justify-center pb-2 scale-95 group-hover:scale-100 transition-transform duration-700">
                      <RealEstateIllustration id={p.id} />
                    </div>
                    {ownedCount > 0 && (
                      <div className="absolute top-3 right-3 z-20 bg-primary/20 text-primary border border-primary/40 text-[10px] font-bold px-2 py-1 rounded-full shadow-lg backdrop-blur-md">
                        ×{ownedCount} Possuído{ownedCount > 1 ? "s" : ""}
                      </div>
                    )}
                    <div className="absolute top-3 left-3 z-20 badge-common text-[9px] px-2 py-0.5 rounded-full font-semibold capitalize backdrop-blur-md bg-black/40">
                      {p.type}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-4 flex flex-col h-[140px]">
                    <div className="flex-1">
                      <h3 className="font-bold text-base font-display leading-tight">{p.name}</h3>
                      <div className="flex items-center gap-3 mt-1.5 text-[10px] text-muted-foreground">
                        {p.rent > 0 && (
                          <span className="flex items-center gap-0.5 text-accent font-semibold">
                            <TrendingUp size={10} /> +{fmtShort(p.rent)}/mês
                          </span>
                        )}
                        {p.apreciation && (
                          <span className="flex items-center gap-0.5 text-primary">
                            <Sparkles size={10} /> +{(p.apreciation * 100 * 30).toFixed(1)}% val.
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-end justify-between mt-auto">
                      <div>
                        <div className="text-[9px] text-muted-foreground uppercase tracking-wider mb-0.5">Valor</div>
                        <div className="font-black text-lg number-mono text-gradient-gold leading-none">{fmtShort(p.cost)}</div>
                      </div>
                      <button
                        onClick={() => buyProperty(p.id)}
                        disabled={!afford}
                        className="px-4 py-2 rounded-xl text-[10px] font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed text-primary-foreground flex items-center gap-1"
                        style={{ background: afford ? "var(--grad-primary)" : "hsl(228 28% 18%)" }}
                      >
                        {!afford && <Lock size={10} />}
                        {afford ? (ownedCount > 0 ? "+ Comprar Mais" : "Comprar") : "Sem Saldo"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ==========================================
// ILUSTRAÇÕES DE NEGÓCIOS (SVG)
// ==========================================
function BusinessIllustration({ id }: { id: string }) {
  const iconProps = { size: 28, strokeWidth: 1.5, className: "text-primary/80" };
  
  switch (id) {
    case "lanchonete": return <Utensils {...iconProps} className="text-orange-400" />;
    case "loja_roupa": return <Shirt {...iconProps} className="text-pink-400" />;
    case "cafeteria": return <Coffee {...iconProps} className="text-amber-500" />;
    case "agencia_mkt": return <Megaphone {...iconProps} className="text-blue-400" />;
    case "ecomm": return <MonitorSmartphone {...iconProps} className="text-indigo-400" />;
    case "restaurante": return <Utensils {...iconProps} className="text-red-400" />;
    case "startup_tech": return <Rocket {...iconProps} className="text-purple-400 animate-pulse-slow" />;
    case "consultoria_emp": return <Handshake {...iconProps} className="text-slate-300" />;
    case "imobiliaria": return <Building2 {...iconProps} className="text-emerald-400" />;
    case "fintech": return <Landmark {...iconProps} className="text-yellow-400" />;
    default: return <Briefcase {...iconProps} />;
  }
}

// ==========================================
// ILUSTRAÇÕES DE IMÓVEIS (SVG COMPLETO)
// ==========================================
function RealEstateIllustration({ id }: { id: string }) {
  switch (id) {
    case "kitnet":
      return (
        <svg width="120" height="100" viewBox="0 0 120 100" className="drop-shadow-lg">
          <rect x="30" y="40" width="60" height="60" fill="hsl(230 20% 20%)" stroke="hsl(230 20% 10%)" strokeWidth="2" />
          <polygon points="20,40 60,15 100,40" fill="hsl(348 40% 30%)" stroke="hsl(230 20% 10%)" strokeWidth="2" />
          <rect x="40" y="55" width="15" height="15" fill="hsl(45 80% 60%)" opacity="0.6" className="animate-pulse" />
          <rect x="65" y="65" width="15" height="35" fill="hsl(230 30% 15%)" />
        </svg>
      );
    case "apartamento":
      return (
        <svg width="140" height="140" viewBox="0 0 140 140" className="drop-shadow-xl">
          <rect x="40" y="20" width="60" height="120" fill="hsl(230 25% 18%)" stroke="hsl(230 25% 10%)" strokeWidth="2" />
          <rect x="45" y="30" width="20" height="15" fill="hsl(188 80% 50%)" opacity="0.4" />
          <rect x="75" y="30" width="20" height="15" fill="hsl(230 25% 10%)" />
          <rect x="45" y="55" width="20" height="15" fill="hsl(230 25% 10%)" />
          <rect x="75" y="55" width="20" height="15" fill="hsl(188 80% 50%)" opacity="0.4" className="animate-pulse-slow" />
          <rect x="45" y="80" width="20" height="15" fill="hsl(188 80% 50%)" opacity="0.4" />
          <rect x="75" y="80" width="20" height="15" fill="hsl(188 80% 50%)" opacity="0.4" />
          <rect x="60" y="110" width="20" height="30" fill="hsl(230 30% 12%)" />
        </svg>
      );
    case "casa_cond":
      return (
        <svg width="160" height="100" viewBox="0 0 160 100" className="drop-shadow-xl">
          {/* Main House */}
          <rect x="20" y="40" width="80" height="60" fill="hsl(230 15% 25%)" />
          <polygon points="10,40 60,10 110,40" fill="hsl(230 20% 15%)" />
          <rect x="40" y="60" width="40" height="20" fill="hsl(45 90% 60%)" opacity="0.5" />
          {/* Pool */}
          <ellipse cx="120" cy="85" rx="30" ry="10" fill="hsl(188 100% 40%)" opacity="0.7" />
          <path d="M 100 85 Q 120 80 140 85" stroke="white" strokeWidth="1" fill="none" opacity="0.5" className="animate-pulse" />
        </svg>
      );
    case "sala_comercial":
      return (
        <svg width="120" height="120" viewBox="0 0 120 120" className="drop-shadow-lg">
          <rect x="30" y="30" width="60" height="90" fill="hsl(230 30% 15%)" />
          {/* Large Glass Window */}
          <rect x="35" y="40" width="50" height="50" fill="hsl(188 60% 40%)" opacity="0.3" />
          <path d="M 35 40 L 85 90" stroke="white" strokeWidth="2" opacity="0.1" />
          <rect x="50" y="100" width="20" height="20" fill="hsl(230 30% 10%)" />
        </svg>
      );
    case "galpao":
      return (
        <svg width="160" height="80" viewBox="0 0 160 80" className="drop-shadow-lg">
          <path d="M 10 40 Q 80 10 150 40 L 150 80 L 10 80 Z" fill="hsl(230 15% 20%)" stroke="hsl(230 15% 15%)" strokeWidth="2" />
          <rect x="30" y="50" width="30" height="30" fill="hsl(230 20% 12%)" />
          <rect x="100" y="50" width="30" height="30" fill="hsl(230 20% 12%)" />
        </svg>
      );
    case "terreno":
      return (
        <svg width="140" height="60" viewBox="0 0 140 60">
          <ellipse cx="70" cy="40" rx="60" ry="15" fill="hsl(152 40% 20%)" />
          {/* Sign */}
          <rect x="65" y="15" width="4" height="20" fill="hsl(38 40% 30%)" />
          <rect x="55" y="5" width="24" height="15" fill="hsl(38 60% 40%)" />
          <text x="67" y="15" fontSize="6" fill="white" textAnchor="middle" fontWeight="bold">VENDE</text>
        </svg>
      );
    case "cobertura":
      return (
        <svg width="160" height="160" viewBox="0 0 160 160" className="drop-shadow-2xl">
          <rect x="40" y="60" width="80" height="100" fill="hsl(230 25% 12%)" />
          {/* Penthouse structure */}
          <rect x="50" y="30" width="60" height="30" fill="hsl(230 20% 20%)" />
          <rect x="45" y="25" width="70" height="5" fill="hsl(230 20% 30%)" />
          {/* Glass */}
          <rect x="55" y="35" width="50" height="25" fill="hsl(188 80% 60%)" opacity="0.4" className="animate-pulse" />
          {/* Trees on roof */}
          <circle cx="45" cy="20" r="8" fill="hsl(152 60% 30%)" />
          <circle cx="115" cy="20" r="8" fill="hsl(152 60% 30%)" />
          {/* Lower windows */}
          <rect x="50" y="70" width="60" height="15" fill="hsl(230 25% 8%)" />
          <rect x="50" y="95" width="60" height="15" fill="hsl(230 25% 8%)" />
          <rect x="50" y="120" width="60" height="15" fill="hsl(230 25% 8%)" />
        </svg>
      );
    case "predio_comercial":
      return (
        <svg width="140" height="180" viewBox="0 0 140 180" className="drop-shadow-2xl">
          <defs>
            <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="hsl(188 80% 30%)" stopOpacity="0.8" />
              <stop offset="50%" stopColor="hsl(188 60% 20%)" stopOpacity="0.9" />
              <stop offset="100%" stopColor="hsl(230 40% 15%)" stopOpacity="1" />
            </linearGradient>
          </defs>
          <path d="M 40 20 L 100 0 L 100 180 L 40 180 Z" fill="url(#glass)" />
          {/* Neon vertical line */}
          <rect x="68" y="10" width="2" height="170" fill="hsl(188 100% 50%)" opacity="0.6" className="animate-pulse-slow" />
          {/* Reflections */}
          <path d="M 40 40 L 100 20 L 100 35 L 40 55 Z" fill="white" opacity="0.05" />
          <path d="M 40 90 L 100 70 L 100 85 L 40 105 Z" fill="white" opacity="0.05" />
        </svg>
      );
    default:
      return (
        <div className="size-16 rounded-xl bg-surface flex items-center justify-center">
          <Home size={32} className="text-muted-foreground" />
        </div>
      );
  }
}
