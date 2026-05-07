import { type ReactNode } from "react";
import { type LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: ReactNode;
  icon?: LucideIcon;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  accentColor?: string;
  gradientVar?: string;
  className?: string;
  onClick?: () => void;
}

/**
 * Premium stat/KPI card with animated top border, icon glow, and trend indicator.
 */
export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  trendValue,
  accentColor = "hsl(188 100% 50%)",
  gradientVar,
  className = "",
  onClick,
}: StatCardProps) {
  const trendColor =
    trend === "up" ? "text-accent" :
    trend === "down" ? "text-destructive" :
    "text-muted-foreground";

  const trendSymbol = trend === "up" ? "▲" : trend === "down" ? "▼" : "—";

  return (
    <div
      className={`kpi-card group ${onClick ? "cursor-pointer" : ""} ${className}`}
      style={{ "--kpi-accent": gradientVar ?? `linear-gradient(90deg, ${accentColor}, transparent)` } as React.CSSProperties}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === "Enter" && onClick() : undefined}
    >
      {/* Top accent bar */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-t-lg"
        style={{ background: gradientVar ?? `linear-gradient(90deg, ${accentColor}, transparent)` }}
      />

      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
          {label}
        </span>
        {Icon && (
          <span
            className="p-1.5 rounded-lg transition-all duration-300 group-hover:scale-110"
            style={{
              background: `${accentColor}18`,
              boxShadow: `0 0 12px ${accentColor}20`,
            }}
          >
            <Icon size={13} style={{ color: accentColor }} strokeWidth={2.5} />
          </span>
        )}
      </div>

      {/* Value */}
      <div className="text-xl font-bold number-mono font-display leading-none mt-1">
        {value}
      </div>

      {/* Trend */}
      {(trend || trendValue) && (
        <div className={`flex items-center gap-1 mt-2 text-[11px] font-medium ${trendColor}`}>
          <span>{trendSymbol}</span>
          {trendValue && <span>{trendValue}</span>}
        </div>
      )}
    </div>
  );
}
