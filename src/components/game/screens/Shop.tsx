import { useState } from "react";
import { useGame, fmt } from "@/game/store";
import { GOODS } from "@/game/data";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle2, Lock, Smartphone, Car, Shirt, Plane, Star } from "lucide-react";

const CATEGORIES = [
  { id: "tech", label: "Tecnologia", icon: Smartphone, items: ["celular", "celular_good", "notebook"] },
  { id: "vehicles", label: "Veículos", icon: Car, items: ["moto", "carro_pop", "carro_med", "carro_luxo"] },
  { id: "fashion", label: "Moda & Acessórios", icon: Shirt, items: ["relogio", "relogio_lux", "roupa_fina", "roupa_alta", "oculos_lux", "joia"] },
  { id: "lifestyle", label: "Estilo de Vida", icon: Plane, items: ["viagem_nac", "viagem_int", "apartamento_prop"] },
];

export function Shop() {
  const s = useGame((x) => x.state)!;
  const { buyGood, equipItem } = useGame();
  const [pay, setPay] = useState<Record<string, string>>({});

  return (
    <div className="space-y-4 pb-12">
      <div>
        <h2 className="text-2xl font-black font-display text-gradient-primary">Catálogo Premium</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Adquira bens, melhore seu estilo de vida e aumente sua felicidade.</p>
      </div>

      <Tabs defaultValue="tech">
        <TabsList className="bg-surface rounded-xl p-1 mb-4 flex overflow-x-auto no-scrollbar justify-start">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <TabsTrigger key={cat.id} value={cat.id} className="rounded-lg text-xs whitespace-nowrap">
                <Icon size={12} className="mr-1.5" />{cat.label}
              </TabsTrigger>
            );
          })}
        </TabsList>

        {CATEGORIES.map((cat) => (
          <TabsContent key={cat.id} value={cat.id} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {GOODS.filter((g) => cat.items.includes(g.id)).map((g) => {
                const owned = s.goods.includes(g.id);
                const payment = pay[g.id] ?? "money";
                const afford = payment === "money" ? s.money >= g.cost : true; // simplificado, a lógica real de limite está no store
                const isEquippable = !!g.equipSlot;
                const isEquipped = s.equipped[g.equipSlot as keyof typeof s.equipped] === g.id;

                return (
                  <div key={g.id} className={`card-premium overflow-hidden group transition-all ${owned ? "border-primary/30" : ""}`}>
                    {/* Imagem do Produto (SVG) */}
                    <div className="relative h-40 flex items-center justify-center bg-gradient-to-br from-surface-elevated to-surface group-hover:from-surface-elevated/80 group-hover:to-surface overflow-hidden">
                      <div className="absolute inset-0 bg-grid-white/[0.02] bg-[length:16px_16px]" />
                      <div className="relative z-10 scale-90 group-hover:scale-100 transition-transform duration-500">
                        <ItemIllustration id={g.id} />
                      </div>
                      
                      {/* Distintivo de Posse */}
                      {owned && (
                        <div className="absolute top-3 right-3 bg-accent/20 text-accent border border-accent/40 text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1">
                          <CheckCircle2 size={10} /> Adquirido
                        </div>
                      )}
                    </div>

                    {/* Informações do Produto */}
                    <div className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-bold text-base font-display leading-tight">{g.name}</h3>
                          <div className="flex gap-2 text-[10px] mt-1 text-muted-foreground">
                            <span className="flex items-center gap-0.5 text-warning"><Star size={9} fill="currentColor" /> +{g.happy} Fel.</span>
                            <span className="flex items-center gap-0.5 text-purple-DEFAULT"><Star size={9} /> +{g.rep} Rep.</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] text-muted-foreground uppercase">Valor</div>
                          <div className="font-black text-sm number-mono text-gradient-gold">{fmt(g.cost)}</div>
                        </div>
                      </div>

                      {/* Ações */}
                      <div className="mt-4 flex gap-2">
                        {!owned ? (
                          <>
                            <Select value={payment} onValueChange={(v) => setPay((p) => ({ ...p, [g.id]: v }))}>
                              <SelectTrigger className="w-[120px] h-9 text-xs bg-surface border-border/50">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="money">Dinheiro</SelectItem>
                                {s.cards.filter((c) => !c.blocked).map((c) => (
                                  <SelectItem key={c.id} value={c.id}>Cartão {c.type}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <button
                              disabled={!afford}
                              onClick={() => buyGood(g.id, payment === "money" ? undefined : payment)}
                              className="flex-1 rounded-xl text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                              style={{ background: afford ? "var(--grad-primary)" : "hsl(228 28% 18%)", color: "white" }}
                            >
                              {!afford && <Lock size={10} />}
                              {afford ? "Comprar" : "Saldo Insuf."}
                            </button>
                          </>
                        ) : isEquippable ? (
                          <button
                            onClick={() => equipItem(g.equipSlot as any, isEquipped ? "default" : g.id)}
                            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-2 ${
                              isEquipped 
                                ? "bg-accent/10 border-accent/40 text-accent hover:bg-accent/20" 
                                : "bg-surface-elevated border-border text-foreground hover:border-primary/50"
                            }`}
                          >
                            {isEquipped ? "Desequipar" : "Equipar no Avatar"}
                          </button>
                        ) : (
                          <div className="flex-1 py-2 rounded-xl text-xs font-bold bg-surface-elevated text-muted-foreground text-center border border-border/50">
                            Já na sua coleção
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

// ==========================================
// ILUSTRAÇÕES PREMIUM DOS BENS
// ==========================================

function ItemIllustration({ id }: { id: string }) {
  // SVGs otimizados com cores tailwind premium (var(--primary), etc)
  switch (id) {
    case "celular":
      return (
        <svg width="60" height="100" viewBox="0 0 60 100">
          <rect x="5" y="5" width="50" height="90" rx="8" fill="hsl(230 20% 12%)" stroke="hsl(230 20% 25%)" strokeWidth="2" />
          <rect x="10" y="10" width="40" height="75" rx="4" fill="hsl(230 30% 8%)" />
          <circle cx="30" cy="90" r="3" fill="hsl(230 20% 25%)" />
        </svg>
      );
    case "celular_good":
      return (
        <svg width="64" height="104" viewBox="0 0 64 104">
          <defs>
            <linearGradient id="phone-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="hsl(188 100% 50%)" />
              <stop offset="100%" stopColor="hsl(268 90% 68%)" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="60" height="100" rx="10" fill="hsl(230 15% 10%)" stroke="url(#phone-grad)" strokeWidth="2" className="animate-pulse-slow" />
          <rect x="6" y="6" width="52" height="92" rx="6" fill="hsl(230 25% 6%)" />
          {/* Câmeras */}
          <circle cx="16" cy="16" r="4" fill="hsl(230 20% 15%)" stroke="hsl(230 20% 30%)" />
          <circle cx="26" cy="16" r="3" fill="hsl(230 20% 15%)" stroke="hsl(230 20% 30%)" />
        </svg>
      );
    case "notebook":
      return (
        <svg width="120" height="80" viewBox="0 0 120 80">
          <rect x="20" y="10" width="80" height="50" rx="4" fill="hsl(230 20% 15%)" stroke="hsl(230 20% 30%)" strokeWidth="2" />
          <rect x="24" y="14" width="72" height="42" rx="2" fill="hsl(230 25% 8%)" />
          <polygon points="10,65 110,65 100,75 20,75" fill="hsl(230 20% 20%)" />
          <rect x="45" y="67" width="30" height="4" rx="2" fill="hsl(230 20% 12%)" />
          <circle cx="60" cy="35" r="6" fill="hsl(188 100% 50%)" opacity="0.8" className="animate-pulse" />
        </svg>
      );
    case "moto":
      return (
        <svg width="100" height="60" viewBox="0 0 100 60">
          <circle cx="20" cy="40" r="14" fill="none" stroke="hsl(230 20% 30%)" strokeWidth="4" />
          <circle cx="80" cy="40" r="14" fill="none" stroke="hsl(230 20% 30%)" strokeWidth="4" />
          <path d="M 20 40 L 40 20 L 60 20 L 80 40" fill="none" stroke="hsl(188 100% 50%)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 40 20 L 35 10 L 45 10" fill="none" stroke="hsl(230 20% 40%)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 50 20 C 50 10, 70 10, 70 25" fill="none" stroke="hsl(230 20% 15%)" strokeWidth="8" strokeLinecap="round" />
        </svg>
      );
    case "carro_pop":
      return (
        <svg width="120" height="60" viewBox="0 0 120 60">
          <path d="M 10 40 L 10 25 L 30 15 L 80 15 L 110 30 L 110 40 Z" fill="hsl(230 20% 25%)" />
          <path d="M 35 18 L 75 18 L 75 25 L 35 25 Z" fill="hsl(230 30% 10%)" />
          <circle cx="30" cy="40" r="10" fill="hsl(230 20% 10%)" stroke="hsl(230 20% 40%)" strokeWidth="2" />
          <circle cx="90" cy="40" r="10" fill="hsl(230 20% 10%)" stroke="hsl(230 20% 40%)" strokeWidth="2" />
        </svg>
      );
    case "carro_med":
      return (
        <svg width="120" height="60" viewBox="0 0 120 60">
          <path d="M 5 40 L 10 20 L 40 10 L 85 10 L 115 25 L 115 40 Z" fill="hsl(230 25% 35%)" />
          <path d="M 45 12 L 80 12 L 80 20 L 40 20 Z" fill="hsl(230 30% 8%)" />
          <circle cx="25" cy="40" r="12" fill="hsl(230 20% 10%)" stroke="hsl(230 20% 50%)" strokeWidth="3" />
          <circle cx="95" cy="40" r="12" fill="hsl(230 20% 10%)" stroke="hsl(230 20% 50%)" strokeWidth="3" />
          <rect x="110" y="28" width="5" height="4" fill="hsl(348 95% 62%)" />
        </svg>
      );
    case "carro_luxo":
      return (
        <svg width="130" height="60" viewBox="0 0 130 60">
          <defs>
            <linearGradient id="lux-car" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="hsl(220 30% 15%)" />
              <stop offset="100%" stopColor="hsl(220 40% 8%)" />
            </linearGradient>
          </defs>
          <path d="M 5 40 L 15 25 L 50 15 L 90 15 L 125 30 L 125 40 Z" fill="url(#lux-car)" stroke="hsl(45 100% 58%)" strokeWidth="1" />
          <path d="M 55 18 L 85 18 L 85 24 L 50 24 Z" fill="hsl(230 40% 4%)" stroke="hsl(230 20% 20%)" strokeWidth="1" />
          <circle cx="30" cy="40" r="12" fill="hsl(230 30% 6%)" stroke="hsl(45 100% 58%)" strokeWidth="2" className="animate-pulse" />
          <circle cx="100" cy="40" r="12" fill="hsl(230 30% 6%)" stroke="hsl(45 100% 58%)" strokeWidth="2" className="animate-pulse" />
          <path d="M 5 30 L 15 30" stroke="hsl(188 100% 50%)" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "relogio":
      return (
        <svg width="60" height="80" viewBox="0 0 60 80">
          <rect x="20" y="10" width="20" height="60" rx="2" fill="hsl(230 20% 30%)" />
          <circle cx="30" cy="40" r="18" fill="hsl(230 20% 15%)" stroke="hsl(230 20% 40%)" strokeWidth="4" />
          <circle cx="30" cy="40" r="14" fill="hsl(230 20% 10%)" />
          <line x1="30" y1="40" x2="30" y2="30" stroke="white" strokeWidth="2" strokeLinecap="round" />
          <line x1="30" y1="40" x2="38" y2="40" stroke="white" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "relogio_lux":
      return (
        <svg width="60" height="80" viewBox="0 0 60 80">
          <rect x="20" y="10" width="20" height="60" rx="2" fill="hsl(45 80% 30%)" />
          <circle cx="30" cy="40" r="20" fill="hsl(230 30% 10%)" stroke="hsl(45 100% 58%)" strokeWidth="4" />
          <circle cx="30" cy="40" r="16" fill="hsl(230 30% 5%)" />
          <circle cx="30" cy="40" r="2" fill="hsl(45 100% 58%)" />
          <line x1="30" y1="40" x2="30" y2="28" stroke="hsl(45 100% 58%)" strokeWidth="2" strokeLinecap="round" />
          <line x1="30" y1="40" x2="40" y2="40" stroke="hsl(45 100% 58%)" strokeWidth="2" strokeLinecap="round" />
          <circle cx="30" cy="40" r="24" fill="none" stroke="hsl(45 100% 58%)" strokeWidth="1" opacity="0.3" className="animate-pulse-slow" />
        </svg>
      );
    case "roupa_fina":
      return (
        <svg width="80" height="80" viewBox="0 0 80 80">
          <path d="M 20 20 L 40 10 L 60 20 L 70 40 L 60 45 L 55 30 L 55 70 L 25 70 L 25 30 L 20 45 L 10 40 Z" fill="hsl(230 25% 25%)" />
          <path d="M 35 15 L 40 25 L 45 15 Z" fill="hsl(230 20% 15%)" />
        </svg>
      );
    case "roupa_alta":
      return (
        <svg width="80" height="80" viewBox="0 0 80 80">
          <path d="M 20 20 L 40 10 L 60 20 L 75 40 L 65 45 L 55 25 L 55 70 L 25 70 L 25 25 L 15 45 L 5 40 Z" fill="hsl(268 50% 25%)" stroke="hsl(268 60% 40%)" strokeWidth="1" />
          <path d="M 35 15 L 40 30 L 45 15 Z" fill="hsl(230 30% 10%)" />
          <path d="M 40 30 L 40 70" stroke="hsl(230 30% 10%)" strokeWidth="2" />
        </svg>
      );
    case "oculos_lux":
      return (
        <svg width="80" height="40" viewBox="0 0 80 40">
          <path d="M 5 15 C 20 10, 35 15, 40 20 C 45 15, 60 10, 75 15" fill="none" stroke="hsl(45 100% 58%)" strokeWidth="3" />
          <circle cx="22" cy="20" r="10" fill="hsl(230 40% 10%)" stroke="hsl(45 100% 58%)" strokeWidth="2" />
          <circle cx="58" cy="20" r="10" fill="hsl(230 40% 10%)" stroke="hsl(45 100% 58%)" strokeWidth="2" />
          <path d="M 28 15 L 35 25" stroke="white" strokeWidth="1" opacity="0.5" />
          <path d="M 64 15 L 71 25" stroke="white" strokeWidth="1" opacity="0.5" />
        </svg>
      );
    case "joia":
      return (
        <svg width="60" height="60" viewBox="0 0 60 60">
          <polygon points="30,10 50,25 40,50 20,50 10,25" fill="hsl(188 100% 50%)" opacity="0.8" />
          <polygon points="30,10 40,25 30,50 20,25" fill="hsl(152 90% 48%)" opacity="0.9" />
          <polygon points="20,25 40,25 30,50" fill="hsl(188 100% 70%)" />
          <circle cx="30" cy="30" r="25" fill="none" stroke="hsl(188 100% 50%)" strokeWidth="1" opacity="0.4" className="animate-pulse" />
        </svg>
      );
    case "viagem_nac":
      return (
        <svg width="80" height="60" viewBox="0 0 80 60">
          <path d="M 10 40 Q 40 10 70 30 L 60 40 Z" fill="hsl(230 20% 30%)" />
          <path d="M 50 20 L 70 20 L 65 35" fill="hsl(188 100% 50%)" />
        </svg>
      );
    case "viagem_int":
      return (
        <svg width="80" height="60" viewBox="0 0 80 60">
          <circle cx="40" cy="30" r="25" fill="hsl(230 30% 15%)" />
          <path d="M 15 30 C 15 10, 65 10, 65 30 C 65 50, 15 50, 15 30" fill="none" stroke="hsl(268 90% 68%)" strokeWidth="2" opacity="0.5" />
          <path d="M 10 50 Q 40 -10 70 20 L 60 30 Z" fill="hsl(230 20% 30%)" />
          <path d="M 50 10 L 70 10 L 65 25" fill="hsl(268 90% 68%)" />
          <circle cx="40" cy="30" r="30" fill="none" stroke="hsl(268 90% 68%)" strokeWidth="1" opacity="0.3" className="animate-pulse-slow" />
        </svg>
      );
    case "apartamento_prop":
      return (
        <svg width="80" height="80" viewBox="0 0 80 80">
          <rect x="20" y="20" width="40" height="60" fill="hsl(230 25% 15%)" />
          <rect x="25" y="30" width="10" height="10" fill="hsl(45 100% 58%)" opacity="0.8" />
          <rect x="45" y="30" width="10" height="10" fill="hsl(230 30% 10%)" />
          <rect x="25" y="50" width="10" height="10" fill="hsl(230 30% 10%)" />
          <rect x="45" y="50" width="10" height="10" fill="hsl(45 100% 58%)" opacity="0.8" />
          <polygon points="15,20 40,5 65,20" fill="hsl(230 30% 25%)" />
        </svg>
      );
    default:
      return (
        <div className="size-12 rounded-full bg-surface flex items-center justify-center">
          <Star size={24} className="text-muted-foreground" />
        </div>
      );
  }
}
