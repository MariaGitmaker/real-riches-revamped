import type { AvatarParts } from "@/game/types";
import { GOODS } from "@/game/data";

const SKINS = ["#f4d4b0", "#e0b487", "#c89968", "#a07349", "#6e4a2c"];
const HAIR_COLORS = ["#1f1410", "#5a3623", "#a25b2c", "#d4a04a", "#cfd2d9"];

interface Props {
  parts: AvatarParts;
  size?: number;
  className?: string;
}

export function Avatar({ parts, size = 120, className }: Props) {
  const skin = SKINS[parts.skin] ?? SKINS[0];
  const hair = HAIR_COLORS[parts.hairColor] ?? HAIR_COLORS[0];
  const outfitItem = parts.outfit && parts.outfit !== "default" ? GOODS.find((g) => g.id === parts.outfit) : null;
  const outfitColor = outfitItem ? "hsl(45 100% 55%)" : "hsl(188 100% 47%)";
  const watch = parts.watch && parts.watch !== "none";
  const acc = parts.accessory && parts.accessory !== "none";

  return (
    <svg
      viewBox="0 0 120 160"
      width={size}
      height={(size * 160) / 120}
      className={className}
      role="img"
      aria-label="Avatar do personagem"
    >
      <defs>
        <radialGradient id="bg-glow" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="hsl(188 100% 47% / 0.35)" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <linearGradient id="outfit-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={outfitColor} />
          <stop offset="100%" stopColor="hsl(228 32% 15%)" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="120" height="160" fill="url(#bg-glow)" />

      {/* Pescoço */}
      <rect x="52" y="62" width="16" height="14" fill={skin} />

      {/* Roupa (corpo) */}
      <path
        d="M 25 150 L 30 90 Q 45 75 60 75 Q 75 75 90 90 L 95 150 Z"
        fill="url(#outfit-grad)"
        stroke="hsl(228 22% 20%)"
        strokeWidth="1"
      />
      {/* Decote */}
      <path d="M 50 76 Q 60 84 70 76 L 70 80 Q 60 88 50 80 Z" fill={skin} />

      {/* Cabeça */}
      <ellipse cx="60" cy="44" rx="22" ry="26" fill={skin} />

      {/* Cabelo - varia por id */}
      {renderHair(parts.gender, parts.hair, hair)}

      {/* Olhos */}
      <ellipse cx="52" cy="44" rx="2.2" ry="3" fill="#1a1a1a" />
      <ellipse cx="68" cy="44" rx="2.2" ry="3" fill="#1a1a1a" />
      {/* Boca */}
      <path d="M 54 56 Q 60 60 66 56" stroke="#5a2a2a" strokeWidth="1.5" fill="none" strokeLinecap="round" />

      {/* Acessório (óculos/joia) */}
      {acc && (
        <g>
          <circle cx="52" cy="44" r="5" fill="none" stroke="hsl(45 100% 55%)" strokeWidth="1.5" />
          <circle cx="68" cy="44" r="5" fill="none" stroke="hsl(45 100% 55%)" strokeWidth="1.5" />
          <line x1="57" y1="44" x2="63" y2="44" stroke="hsl(45 100% 55%)" strokeWidth="1.5" />
        </g>
      )}

      {/* Relógio no pulso */}
      {watch && (
        <g>
          <rect x="22" y="135" width="8" height="6" rx="2" fill="hsl(45 100% 55%)" />
          <rect x="23" y="136" width="6" height="4" rx="1" fill="hsl(228 32% 11%)" />
        </g>
      )}

      {/* Braços */}
      <rect x="22" y="92" width="10" height="48" rx="4" fill="url(#outfit-grad)" />
      <rect x="88" y="92" width="10" height="48" rx="4" fill="url(#outfit-grad)" />
      {/* Mãos */}
      <circle cx="27" cy="143" r="5" fill={skin} />
      <circle cx="93" cy="143" r="5" fill={skin} />
    </svg>
  );
}

function renderHair(gender: AvatarParts["gender"], style: number, color: string) {
  // 6 estilos
  switch (style % 6) {
    case 0: // curto
      return <path d="M 38 36 Q 60 14 82 36 L 82 44 Q 60 30 38 44 Z" fill={color} />;
    case 1: // moicano
      return (
        <>
          <path d="M 38 38 Q 60 18 82 38 L 82 42 Q 60 32 38 42 Z" fill={color} />
          <rect x="56" y="14" width="8" height="22" rx="4" fill={color} />
        </>
      );
    case 2: // longo
      return (
        <>
          <path d="M 34 40 Q 60 10 86 40 L 88 90 L 80 90 L 80 50 Q 60 40 40 50 L 40 90 L 32 90 Z" fill={color} />
        </>
      );
    case 3: // careca
      return null;
    case 4: // cacheado
      return (
        <g fill={color}>
          <circle cx="44" cy="30" r="8" />
          <circle cx="56" cy="22" r="8" />
          <circle cx="68" cy="22" r="8" />
          <circle cx="80" cy="30" r="8" />
          <circle cx="40" cy="40" r="6" />
          <circle cx="84" cy="40" r="6" />
        </g>
      );
    case 5: // rabo
    default:
      return (
        <>
          <path d="M 38 36 Q 60 14 82 36 L 82 44 Q 60 30 38 44 Z" fill={color} />
          <ellipse cx="92" cy="58" rx="6" ry="14" fill={color} />
        </>
      );
  }
  return null;
}
