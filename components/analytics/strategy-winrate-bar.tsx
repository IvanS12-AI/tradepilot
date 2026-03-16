"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTheme } from "next-themes";

export type StrategyWinRateDatum = {
  strategyName: string;
  winRatePct: number;
  trades: number;
  profit: number;
};

type TooltipContentProps = {
  active?: boolean;
  payload?: Array<{ payload?: unknown }>;
};

function StrategyWinRateTooltip({
  active,
  payload,
  isLight,
}: TooltipContentProps & { isLight: boolean }) {
  if (!active || !payload?.length) return null;
  const p = payload[0]?.payload as StrategyWinRateDatum | undefined;
  if (!p) return null;
  const profitStr =
    p.profit >= 0 ? `+${p.profit.toFixed(2)}` : p.profit.toFixed(2);

  return (
    <div
      style={{
        background: isLight
          ? "rgba(255,255,255,0.96)"
          : "rgba(15, 22, 36, 0.9)",
        border: isLight
          ? "1px solid rgba(0,0,0,0.10)"
          : "1px solid rgba(255,255,255,0.12)",
        borderRadius: 12,
        padding: "10px 12px",
        color: isLight ? "rgba(10,10,10,1)" : "rgba(231,234,240,1)",
      }}
    >
      <div style={{ fontSize: 12, fontWeight: 600 }}>{p.strategyName}</div>
      <div style={{ marginTop: 4, fontSize: 12, opacity: 0.8 }}>
        {p.trades} trades • {p.winRatePct.toFixed(0)}% win
      </div>
      <div style={{ marginTop: 4, fontSize: 12 }}>Profit: {profitStr}</div>
    </div>
  );
}

export function StrategyWinRateBarChart({
  data,
}: {
  data: StrategyWinRateDatum[];
}) {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const grid = isLight ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.06)";
  const tick = isLight ? "rgba(0,0,0,0.55)" : "rgba(255,255,255,0.55)";
  const bar = isLight ? "rgba(10,10,10,0.85)" : "rgba(231,234,240,0.9)";

  const compact = data.slice(0, 8);

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={compact} margin={{ left: 8, right: 8 }}>
          <CartesianGrid stroke={grid} vertical={false} />
          <XAxis
            dataKey="strategyName"
            axisLine={false}
            tickLine={false}
            tick={{ fill: tick, fontSize: 12 }}
          />
          <YAxis
            domain={[0, 100]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: tick, fontSize: 12 }}
            width={46}
          />
          <Tooltip content={<StrategyWinRateTooltip isLight={isLight} />} />
          <Bar
            dataKey="winRatePct"
            fill={bar}
            radius={[10, 10, 0, 0]}
            name="Win rate %"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
