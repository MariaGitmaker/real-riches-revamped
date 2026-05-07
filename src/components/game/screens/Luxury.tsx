// Showroom de luxo — vitrine cinematográfica com imagens AI premium.
import { useGame, fmt } from "@/game/store";
import { Gem, Lock, CheckCircle2, Sparkles } from "lucide-react";
import { fmtShort } from "@/game/engine";

const LUXURY = [
  {
    id: "lux_watch",
    name: "Relógio Suíço Diamond",
    cost: 250_000,
    emoji: "⌚",
    desc: "Status absoluto no pulso. Peça única com 288 diamantes.",
    badge: "Raro",
    badgeClass: "badge-rare",
    happiness: 10,
    rep: 5,
    accentColor: "hsl(45 100% 58%)",
    img: null,
  },
  {
    id: "lux_super",
    name: "Hipercarro Edição Limitada",
    cost: 4_500_000,
    emoji: "🏎️",
    desc: "0–100 km/h em 2,3s. Motor V12 biturbo de 1.200cv.",
    badge: "Épico",
    badgeClass: "badge-epic",
    happiness: 20,
    rep: 10,
    accentColor: "hsl(18 100% 62%)",
    img: "/asset-carro.png",
  },
  {
    id: "lux_yacht",
    name: "Iate Privado 30m",
    cost: 18_000_000,
    emoji: "🛥️",
    desc: "Caribe, Mediterrâneo, qualquer mar. Cabine para 12 pessoas.",
    badge: "Épico",
    badgeClass: "badge-epic",
    happiness: 25,
    rep: 15,
    accentColor: "hsl(188 100% 50%)",
    img: "/asset-iate.png",
  },
  {
    id: "lux_jet",
    name: "Jato Particular",
    cost: 75_000_000,
    emoji: "✈️",
    desc: "Sem fronteiras, sem fila. Interior em couro italiano.",
    badge: "Lendário",
    badgeClass: "badge-legendary",
    happiness: 30,
    rep: 20,
    accentColor: "hsl(268 90% 68%)",
    img: "/asset-jet.png",
  },
  {
    id: "lux_island",
    name: "Ilha Privada",
    cost: 250_000_000,
    emoji: "🏝️",
    desc: "Seu nome no mapa-múndi. 40 hectares, heliporto e marina.",
    badge: "Lendário",
    badgeClass: "badge-legendary",
    happiness: 40,
    rep: 30,
    accentColor: "hsl(152 90% 48%)",
    img: "/asset-mansao.png",
  },
];

export function LuxuryShowroom() {
  const s = useGame((x) => x.state)!;
  const mutate = useGame((x) => x.mutate);

  const buy = (id: string, cost: number, name: string, happiness: number, rep: number) => {
    mutate((st) => {
      if (st.money < cost) return { toasts: [{ msg: "Patrimônio insuficiente para esse luxo.", type: "error" }] };
      st.money -= cost;
      st.totalSpent += cost;
      if (!st.goods.includes(id)) st.goods.push(id);
      st.happiness = Math.min(100, st.happiness + happiness);
      st.reputation = Math.min(100, st.reputation + rep);
      return { toasts: [{ msg: `Você adquiriu: ${name}!`, type: "success" }] };
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div
          className="size-10 rounded-xl flex items-center justify-center"
          style={{ background: "var(--grad-gold)" }}
        >
          <Gem size={20} className="text-primary-foreground" />
        </div>
        <div>
          <h2 className="text-2xl font-black font-display text-gradient-gold">Showroom de Luxo</h2>
          <p className="text-xs text-muted-foreground">Itens exclusivos que definem seu status no mundo financeiro.</p>
        </div>
      </div>

      {/* Balance */}
      <div className="card-premium p-3 flex items-center gap-2 border border-gold-DEFAULT/20">
        <Sparkles size={13} className="text-gold-DEFAULT" />
        <span className="text-xs text-muted-foreground">Saldo disponível:</span>
        <span className="text-sm font-bold text-gradient-gold number-mono ml-auto">{fmt(s.money)}</span>
      </div>

      {/* Luxury items grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {LUXURY.map((l) => {
          const owned = s.goods.includes(l.id);
          const canBuy = s.money >= l.cost;

          return (
            <div
              key={l.id}
              className={`asset-card group ${owned ? "border-gold-DEFAULT/40" : ""}`}
              style={{
                boxShadow: owned
                  ? `0 0 30px ${l.accentColor}20, 0 8px 30px hsl(0 0% 0% / 0.4)`
                  : "0 8px 30px hsl(0 0% 0% / 0.4)",
              }}
            >
              {/* Image or emoji fallback */}
              {l.img ? (
                <img
                  src={l.img}
                  alt={l.name}
                  className="asset-card-img"
                  loading="lazy"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              ) : (
                <div
                  className="w-full aspect-video flex items-center justify-center text-6xl"
                  style={{ background: `linear-gradient(135deg, ${l.accentColor}20, ${l.accentColor}08)` }}
                  aria-hidden
                >
                  {l.emoji}
                </div>
              )}

              {/* Overlay content */}
              <div className="asset-card-overlay">
                <div className="flex items-end justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-semibold ${l.badgeClass}`}>
                        {l.badge}
                      </span>
                      {owned && (
                        <span className="text-[9px] px-2 py-0.5 rounded-full font-semibold bg-accent/20 text-accent border border-accent/30">
                          ✓ Possuído
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold font-display leading-tight">{l.name}</h3>
                    <p className="text-[10px] text-muted-foreground/80 mt-0.5 leading-snug">{l.desc}</p>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-3 text-[9px] text-muted-foreground mb-2">
                  <span>+{l.happiness} Felicidade</span>
                  <span>+{l.rep} Reputação</span>
                </div>

                {/* Price + action */}
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[9px] text-muted-foreground/60">Preço</div>
                    <div className="text-sm font-black text-gradient-gold number-mono">{fmtShort(l.cost)}</div>
                  </div>
                  {owned ? (
                    <div className="flex items-center gap-1 text-accent text-xs font-bold">
                      <CheckCircle2 size={14} />
                      Adquirido
                    </div>
                  ) : (
                    <button
                      onClick={() => buy(l.id, l.cost, l.name, l.happiness, l.rep)}
                      disabled={!canBuy}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                        canBuy
                          ? "text-primary-foreground hover:opacity-90 active:scale-95"
                          : "text-muted-foreground border border-border cursor-not-allowed"
                      }`}
                      style={canBuy ? { background: "var(--grad-gold)" } : {}}
                    >
                      {!canBuy && <Lock size={11} />}
                      {canBuy ? "Comprar" : "Insuficiente"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
