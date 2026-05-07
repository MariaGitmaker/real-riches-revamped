import { useMemo } from "react";

interface Props {
  history: number[];
  height?: number;
  positiveColor?: string;
  negativeColor?: string;
}

// Renderiza candles SVG agrupando pares de pontos do histórico de preço.
export function CandleChart({ history, height = 110, positiveColor = "hsl(var(--accent))", negativeColor = "hsl(var(--destructive))" }: Props) {
  const candles = useMemo(() => {
    if (!history || history.length < 2) return [];
    // Agrupa de 2 em 2 ticks formando OHLC
    const arr: { o: number; h: number; l: number; c: number }[] = [];
    for (let i = 0; i < history.length - 1; i += 2) {
      const a = history[i];
      const b = history[i + 1] ?? a;
      arr.push({ o: a, c: b, h: Math.max(a, b), l: Math.min(a, b) });
    }
    return arr.slice(-24);
  }, [history]);

  if (!candles.length) {
    return <div className="text-xs text-muted-foreground py-6 text-center">Sem dados de mercado ainda. Avance o tempo.</div>;
  }

  const min = Math.min(...candles.map((c) => c.l));
  const max = Math.max(...candles.map((c) => c.h));
  const range = Math.max(0.0001, max - min);
  const w = 100 / candles.length;
  const lastChange = candles[candles.length - 1].c - candles[candles.length - 1].o;

  return (
    <div className="w-full">
      <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="w-full" style={{ height }}>
        {candles.map((c, i) => {
          const up = c.c >= c.o;
          const color = up ? positiveColor : negativeColor;
          const x = i * w + w * 0.15;
          const bw = w * 0.7;
          const yH = height - ((c.h - min) / range) * height;
          const yL = height - ((c.l - min) / range) * height;
          const yO = height - ((c.o - min) / range) * height;
          const yC = height - ((c.c - min) / range) * height;
          const top = Math.min(yO, yC);
          const bh = Math.max(1, Math.abs(yC - yO));
          return (
            <g key={i}>
              <line x1={x + bw / 2} x2={x + bw / 2} y1={yH} y2={yL} stroke={color} strokeWidth={0.4} />
              <rect x={x} y={top} width={bw} height={bh} fill={color} opacity={0.85} />
            </g>
          );
        })}
      </svg>
      <div className="text-[10px] text-right number-mono mt-1" style={{ color: lastChange >= 0 ? positiveColor : negativeColor }}>
        {lastChange >= 0 ? "▲" : "▼"} {(lastChange / candles[candles.length - 1].o * 100).toFixed(2)}%
      </div>
    </div>
  );
}
