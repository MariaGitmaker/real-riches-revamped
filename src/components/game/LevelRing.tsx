interface LevelRingProps {
  pct: number;        // 0-100
  level: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

/**
 * Circular SVG progress ring for player level — premium feel with gradient stroke.
 */
export function LevelRing({ pct, level, size = 64, strokeWidth = 5, className = "" }: LevelRingProps) {
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;
  const cx = size / 2;
  const id = `level-grad-${size}`;

  return (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="rotate-[-90deg]" aria-hidden>
        <defs>
          <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(188 100% 50%)" />
            <stop offset="50%" stopColor="hsl(152 90% 48%)" />
            <stop offset="100%" stopColor="hsl(45 100% 58%)" />
          </linearGradient>
          <filter id="glow-ring">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {/* Track */}
        <circle
          cx={cx} cy={cx} r={radius}
          fill="none"
          stroke="hsl(228 28% 16%)"
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          cx={cx} cy={cx} r={radius}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          filter="url(#glow-ring)"
          style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)" }}
        />
      </svg>
      {/* Center label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[10px] font-medium text-muted-foreground leading-none">Nv</span>
        <span className="text-sm font-bold text-gradient-primary leading-none">{level}</span>
      </div>
    </div>
  );
}
