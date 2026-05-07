import { type LucideIcon } from "lucide-react";

interface BottomNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
}

interface BottomNavProps {
  items: BottomNavItem[];
  current: string;
  onChange: (id: string) => void;
}

/**
 * Premium mobile bottom navigation bar — glassmorphism, active indicator, smooth transitions.
 */
export function BottomNav({ items, current, onChange }: BottomNavProps) {
  return (
    <nav className="bottom-nav md:hidden" aria-label="Navegação principal">
      <div className="flex items-center justify-around px-1 py-1.5">
        {items.map((item) => {
          const active = current === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onChange(item.id)}
              aria-current={active ? "page" : undefined}
              className={`
                relative flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl
                transition-all duration-250
                ${active
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
                }
              `}
              style={{ minWidth: 52 }}
            >
              {/* Active glow pill */}
              {active && (
                <span
                  className="absolute inset-0 rounded-xl"
                  style={{
                    background: "hsl(188 100% 50% / 0.12)",
                    boxShadow: "inset 0 1px 0 hsl(188 100% 50% / 0.2)",
                  }}
                />
              )}

              {/* Active top indicator */}
              {active && (
                <span
                  className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-6 rounded-full"
                  style={{ background: "var(--grad-primary)" }}
                />
              )}

              <Icon
                className={`relative z-10 transition-all duration-250 ${
                  active ? "scale-110" : "scale-100"
                }`}
                size={active ? 20 : 19}
                strokeWidth={active ? 2.5 : 2}
              />
              <span
                className={`relative z-10 text-[9px] font-medium leading-none transition-all duration-200 ${
                  active ? "opacity-100" : "opacity-60"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
