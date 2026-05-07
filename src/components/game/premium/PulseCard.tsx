import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

export function PulseCard({ children, className, onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  return (
    <Card
      onClick={onClick}
      className={cn(
        "surface-card p-4 cursor-pointer hover-glow animate-pulse-glow border-primary/40",
        className,
      )}
    >
      {children}
    </Card>
  );
}
