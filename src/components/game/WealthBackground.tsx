import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface WealthBackgroundProps {
  netWorth: number;
}

type Tier = "base" | "growing" | "rich" | "elite" | "billionaire";

/**
 * Ambient background that evolves with the player's net worth.
 */
export function WealthBackground({ netWorth }: WealthBackgroundProps) {
  const [tier, setTier] = useState<Tier>("base");

  useEffect(() => {
    if (netWorth >= 1_000_000_000) setTier("billionaire");
    else if (netWorth >= 10_000_000) setTier("elite");
    else if (netWorth >= 1_000_000) setTier("rich");
    else if (netWorth >= 100_000) setTier("growing");
    else setTier("base");
  }, [netWorth]);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-background">
      <AnimatePresence mode="wait">
        {tier === "base" && <BaseScene key="base" />}
        {tier === "growing" && <GrowingScene key="growing" />}
        {tier === "rich" && <RichScene key="rich" />}
        {tier === "elite" && <EliteScene key="elite" />}
        {tier === "billionaire" && <BillionaireScene key="billionaire" />}
      </AnimatePresence>

      {/* Camada WebP Realista (Cobre o SVG se a imagem existir na pasta /webp/) */}
      <AnimatePresence mode="wait">
        <WebPBackground key={`webp-${tier}`} tier={tier} />
      </AnimatePresence>

      {/* Global CSS Particles Overlay */}
      <ParticlesOverlay tier={tier} />
    </div>
  );
}

const sceneVariants: any = {
  initial: { opacity: 0, scale: 1.05 },
  animate: { opacity: 1, scale: 1, transition: { duration: 1.5, ease: "easeOut" } },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 1.2 } },
};

function WebPBackground({ tier }: { tier: Tier }) {
  const [error, setError] = useState(false);
  
  if (error) return null;

  return (
    <motion.img 
      src={`/webp/bg_${tier}.webp`} 
      alt={`Cenário ${tier}`}
      onError={() => setError(true)}
      variants={sceneVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="absolute inset-0 w-full h-full object-cover opacity-80 mix-blend-screen mix-blend-normal z-10"
      style={{ opacity: 0.7 }}
    />
  );
}

// 1. Nível Inicial (< 100k): Quarto escuro, janela pequena, lua.
function BaseScene() {
  return (
    <motion.div variants={sceneVariants} initial="initial" animate="animate" exit="exit" className="absolute inset-0 flex items-center justify-center opacity-30">
      <svg width="100%" height="100%" preserveAspectRatio="xMidYMid slice" className="absolute inset-0">
        <defs>
          <radialGradient id="base-moon" cx="50%" cy="30%" r="50%">
            <stop offset="0%" stopColor="hsl(220 30% 90%)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="hsl(220 30% 90%)" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Wall */}
        <rect width="100%" height="100%" fill="hsl(230 40% 4%)" />
        {/* Window */}
        <rect x="35%" y="20%" width="30%" height="40%" fill="hsl(230 35% 8%)" stroke="hsl(228 25% 15%)" strokeWidth="8" rx="8" />
        <rect x="50%" y="20%" width="2" height="40%" fill="hsl(228 25% 15%)" />
        <rect x="35%" y="40%" width="30%" height="2" fill="hsl(228 25% 15%)" />
        {/* Moon */}
        <circle cx="55%" cy="30%" r="4%" fill="url(#base-moon)" className="animate-pulse-slow" />
      </svg>
    </motion.div>
  );
}

// 2. Nível Intermediário (< 1M): Apartamento, janela maior, skyline distante.
function GrowingScene() {
  return (
    <motion.div variants={sceneVariants} initial="initial" animate="animate" exit="exit" className="absolute inset-0 opacity-40">
      <svg width="100%" height="100%" preserveAspectRatio="xMidYMid slice" className="absolute inset-0">
        <defs>
          <linearGradient id="grow-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(220 40% 12%)" />
            <stop offset="100%" stopColor="hsl(152 40% 8%)" />
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#grow-sky)" />
        {/* Distant Skyline */}
        <path d="M0,80% L10%,70% L15%,75% L25%,60% L35%,65% L45%,50% L55%,60% L70%,45% L85%,65% L100%,55% L100%,100% L0,100% Z" fill="hsl(230 35% 5%)" opacity="0.6" />
        {/* Desk silhouette */}
        <rect x="10%" y="85%" width="80%" height="15%" fill="hsl(230 40% 3%)" rx="4" />
        {/* Lamp glow */}
        <ellipse cx="20%" cy="80%" rx="10%" ry="15%" fill="hsl(152 90% 48%)" opacity="0.1" className="animate-pulse" />
      </svg>
    </motion.div>
  );
}

// 3. Nível Avançado (< 10M): Vista panorâmica, skyline iluminado.
function RichScene() {
  return (
    <motion.div variants={sceneVariants} initial="initial" animate="animate" exit="exit" className="absolute inset-0 opacity-50">
      <svg width="100%" height="100%" preserveAspectRatio="xMidYMid slice" className="absolute inset-0">
        <defs>
          <linearGradient id="rich-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(268 40% 15%)" />
            <stop offset="100%" stopColor="hsl(188 60% 8%)" />
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#rich-sky)" />
        {/* Rich Skyline */}
        <path d="M0,70% L5%,50% L10%,55% L18%,35% L25%,45% L32%,25% L40%,40% L50%,20% L60%,35% L70%,15% L80%,30% L90%,40% L100%,25% L100%,100% L0,100% Z" fill="hsl(230 40% 4%)" />
        {/* Neon highlights on buildings */}
        <rect x="31%" y="30%" width="2px" height="15%" fill="hsl(188 100% 50%)" opacity="0.5" />
        <rect x="49%" y="25%" width="2px" height="15%" fill="hsl(268 90% 68%)" opacity="0.5" />
        <rect x="69%" y="20%" width="2px" height="15%" fill="hsl(152 90% 48%)" opacity="0.5" />
        {/* Glass Reflection */}
        <path d="M0,0 L100%,0 L100%,100% L0,100% Z" fill="url(#rich-sky)" opacity="0.1" className="animate-pulse-slow" />
      </svg>
    </motion.div>
  );
}

// 4. Elite (< 1B): Cobertura luxuosa, estrelas, pilares de mansão.
function EliteScene() {
  return (
    <motion.div variants={sceneVariants} initial="initial" animate="animate" exit="exit" className="absolute inset-0 opacity-60">
      <svg width="100%" height="100%" preserveAspectRatio="xMidYMid slice" className="absolute inset-0">
        <defs>
          <linearGradient id="elite-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(280 50% 12%)" />
            <stop offset="100%" stopColor="hsl(45 80% 8%)" />
          </linearGradient>
          <radialGradient id="star-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="white" stopOpacity="0.8" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#elite-sky)" />
        
        {/* Stars */}
        <circle cx="10%" cy="15%" r="1.5" fill="url(#star-glow)" className="animate-pulse" />
        <circle cx="25%" cy="8%" r="2" fill="url(#star-glow)" className="animate-pulse delay-100" />
        <circle cx="45%" cy="20%" r="1" fill="url(#star-glow)" className="animate-pulse delay-200" />
        <circle cx="75%" cy="12%" r="2.5" fill="url(#star-glow)" className="animate-pulse delay-300" />
        <circle cx="90%" cy="25%" r="1.5" fill="url(#star-glow)" className="animate-pulse delay-75" />

        {/* Mansion Columns */}
        <rect x="5%" y="0" width="8%" height="100%" fill="hsl(230 50% 3%)" />
        <rect x="87%" y="0" width="8%" height="100%" fill="hsl(230 50% 3%)" />
        <rect x="4.5%" y="0" width="1%" height="100%" fill="hsl(45 100% 58%)" opacity="0.3" />
        <rect x="94.5%" y="0" width="1%" height="100%" fill="hsl(45 100% 58%)" opacity="0.3" />

        {/* Golden Horizon glow */}
        <ellipse cx="50%" cy="80%" rx="60%" ry="20%" fill="hsl(45 100% 58%)" opacity="0.08" className="animate-pulse-slow" />
      </svg>
    </motion.div>
  );
}

// 5. Bilionário (>= 1B): Cenário Supremo - Oceano, iate, luzes douradas e platinadas.
function BillionaireScene() {
  return (
    <motion.div variants={sceneVariants} initial="initial" animate="animate" exit="exit" className="absolute inset-0 opacity-70">
      <svg width="100%" height="100%" preserveAspectRatio="xMidYMid slice" className="absolute inset-0">
        <defs>
          <linearGradient id="bill-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(220 80% 6%)" />
            <stop offset="50%" stopColor="hsl(268 60% 12%)" />
            <stop offset="100%" stopColor="hsl(220 80% 6%)" />
          </linearGradient>
          <linearGradient id="ocean" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(188 100% 15%)" opacity="0.8" />
            <stop offset="100%" stopColor="hsl(230 100% 5%)" opacity="0.9" />
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#bill-sky)" />
        
        {/* Ocean Horizon */}
        <rect x="0" y="60%" width="100%" height="40%" fill="url(#ocean)" />
        
        {/* Yacht deck silhouette */}
        <path d="M-10,100% L-10,75% Q30%,75% 50%,80% Q70%,85% 110%,85% L110%,100% Z" fill="hsl(220 20% 8%)" />
        <path d="M-10,78% Q30%,78% 50%,83% Q70%,88% 110%,88%" stroke="hsl(45 100% 58%)" strokeWidth="2" fill="none" opacity="0.5" className="animate-pulse" />
        
        {/* Distant islands / structures */}
        <path d="M60%,60% L65%,55% L75%,58% L85%,52% L95%,59% L100%,60% Z" fill="hsl(230 50% 3%)" />
      </svg>
      {/* Grid overlay for billionaire */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(hsl(45 100% 58% / 0.5) 1px, transparent 1px), linear-gradient(90deg, hsl(45 100% 58% / 0.5) 1px, transparent 1px)",
          backgroundSize: "100px 100px",
        }}
      />
    </motion.div>
  );
}


function ParticlesOverlay({ tier }: { tier: Tier }) {
  const particles = [
    { size: 2, dur: 12, delay: 0, left: "15%" },
    { size: 3, dur: 18, delay: 2, left: "25%" },
    { size: 1, dur: 10, delay: 4, left: "40%" },
    { size: 2, dur: 14, delay: 1, left: "55%" },
    { size: 4, dur: 20, delay: 6, left: "70%" },
    { size: 1, dur: 9,  delay: 3, left: "80%" },
    { size: 2, dur: 16, delay: 8, left: "90%" },
    { size: 3, dur: 22, delay: 5, left: "10%" },
  ];

  const tierColor =
    tier === "billionaire" ? "hsl(45 100% 58%)" :
    tier === "elite"       ? "hsl(45 100% 58%)" :
    tier === "rich"        ? "hsl(268 90% 68%)" :
    tier === "growing"     ? "hsl(152 90% 48%)" :
                             "hsl(188 100% 50%)";

  return (
    <>
      {particles.map((p, i) => (
        <div
          key={i}
          className="particle"
          style={{
            width: p.size,
            height: p.size,
            left: p.left,
            bottom: "-10px",
            background: tierColor,
            boxShadow: `0 0 ${p.size * 3}px ${tierColor}`,
            "--dur": `${p.dur}s`,
            "--delay": `${p.delay}s`,
          } as React.CSSProperties}
        />
      ))}
    </>
  );
}
