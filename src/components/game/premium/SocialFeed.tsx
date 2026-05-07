import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { generateFeed } from "@/game/systems/feed";
import { useGame } from "@/game/store";
import { getNetWorth } from "@/game/engine";
import { MessageSquare } from "lucide-react";

export function SocialFeed() {
  const s = useGame((x) => x.state)!;
  const items = useMemo(() => generateFeed(getNetWorth(s), 10), [s.day, s.month]);
  return (
    <Card className="surface-card p-4">
      <div className="flex items-center gap-2 mb-3">
        <MessageSquare className="size-4 text-primary" />
        <h3 className="font-bold">Feed dos Ricos</h3>
      </div>
      <div className="space-y-2 max-h-[420px] overflow-y-auto">
        {items.map((p) => (
          <div key={p.id} className="surface-card p-2.5">
            <div className="text-[11px] text-primary font-semibold">{p.author}</div>
            <div className="text-xs text-foreground/90 mt-0.5">{p.text}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}
