import { useEffect, useState } from "react";

type Particle = { id: number; x: number; y: number; v: string };
let nextId = 1;
const listeners = new Set<(p: Particle) => void>();

export function spawnMoney(amount: number, x?: number, y?: number) {
  const p: Particle = {
    id: nextId++,
    x: x ?? window.innerWidth / 2,
    y: y ?? window.innerHeight / 2,
    v: "+R$ " + Math.floor(amount).toLocaleString("pt-BR"),
  };
  listeners.forEach((fn) => fn(p));
}

export function MoneyParticles() {
  const [items, setItems] = useState<Particle[]>([]);
  useEffect(() => {
    const fn = (p: Particle) => {
      setItems((arr) => [...arr.slice(-11), p]);
      setTimeout(() => setItems((arr) => arr.filter((x) => x.id !== p.id)), 1100);
    };
    listeners.add(fn);
    return () => { listeners.delete(fn); };
  }, []);
  return (
    <div className="pointer-events-none fixed inset-0 z-[200]">
      {items.map((p) => (
        <span
          key={p.id}
          className="absolute font-bold text-accent number-mono drop-shadow-[0_0_8px_hsl(var(--accent)/0.7)]"
          style={{ left: p.x, top: p.y, animation: "money-pop 1s ease-out forwards" }}
        >
          {p.v}
        </span>
      ))}
    </div>
  );
}
