import { useEffect, useState } from "react";
import { generateHeadlines } from "@/game/systems/news";
import { TrendingUp } from "lucide-react";

export function NewsTicker() {
  const [items, setItems] = useState<string[]>(() => generateHeadlines(8));
  useEffect(() => {
    const t = setInterval(() => setItems(generateHeadlines(8)), 25000);
    return () => clearInterval(t);
  }, []);
  const text = items.join("   •   ");
  return (
    <div className="surface-card overflow-hidden flex items-center gap-2 px-3 py-2">
      <TrendingUp className="size-3.5 text-primary shrink-0" />
      <div className="overflow-hidden whitespace-nowrap relative w-full">
        <div className="inline-block animate-[ticker-scroll_50s_linear_infinite] text-xs text-muted-foreground">
          {text}   •   {text}
        </div>
      </div>
    </div>
  );
}
