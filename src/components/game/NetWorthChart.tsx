import { useGame } from "@/game/store";
import { fmtShort } from "@/game/engine";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from "recharts";

interface TooltipPayload {
  value: number;
  payload: { label: string };
}

function PremiumTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayload[] }) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="glass rounded-xl px-3 py-2 border border-border/60"
      style={{ boxShadow: "0 8px 24px hsl(0 0% 0% / 0.4), 0 0 20px hsl(188 100% 50% / 0.1)" }}
    >
      <div className="text-[10px] text-muted-foreground">{payload[0]?.payload?.label}</div>
      <div className="text-sm font-black text-gradient-gold number-mono">{fmtShort(payload[0]?.value ?? 0)}</div>
    </div>
  );
}

export function NetWorthChart() {
  const hist = useGame((x) => x.state?.netWorthHistory ?? []);

  if (hist.length < 2) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div
          className="size-14 rounded-2xl flex items-center justify-center mb-3 opacity-60"
          style={{ background: "var(--grad-primary)" }}
        >
          <span className="text-2xl">📈</span>
        </div>
        <p className="text-sm text-muted-foreground">
          Avance o tempo para ver seu patrimônio crescer aqui.
        </p>
      </div>
    );
  }

  const data = hist.map((h) => ({
    label: `${String(h.month).padStart(2, "0")}/${h.year}`,
    value: h.value,
  }));

  const minVal = Math.min(...data.map((d) => d.value));
  const maxVal = Math.max(...data.map((d) => d.value));
  const isGrowing = data[data.length - 1].value >= data[0].value;

  return (
    <div style={{ height: 220 }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="netWorthGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor={isGrowing ? "hsl(152 90% 48%)" : "hsl(348 95% 62%)"} stopOpacity={0.4} />
              <stop offset="95%" stopColor={isGrowing ? "hsl(152 90% 48%)" : "hsl(348 95% 62%)"} stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="3 3"
            stroke="hsl(228 25% 14%)"
            strokeOpacity={0.6}
          />

          <XAxis
            dataKey="label"
            tick={{ fill: "hsl(225 16% 60%)", fontSize: 9 }}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
          />

          <YAxis
            tickFormatter={(v) => fmtShort(v)}
            tick={{ fill: "hsl(225 16% 60%)", fontSize: 9 }}
            axisLine={false}
            tickLine={false}
            width={58}
          />

          <Tooltip content={<PremiumTooltip />} />

          <Area
            type="monotone"
            dataKey="value"
            stroke={isGrowing ? "hsl(152 90% 48%)" : "hsl(348 95% 62%)"}
            strokeWidth={2.5}
            fill="url(#netWorthGrad)"
            dot={false}
            activeDot={{
              r: 5,
              fill: isGrowing ? "hsl(152 90% 48%)" : "hsl(348 95% 62%)",
              stroke: "hsl(228 35% 8%)",
              strokeWidth: 2,
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
