"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Point = { date: string; equity: number };

function formatDate(value: string) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "2-digit",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export function EquityCurve({ data }: { data: Point[] }) {
  const { theme } = useTheme();
  const compact = React.useMemo(() => {
    if (data.length <= 120) return data;
    const step = Math.ceil(data.length / 120);
    return data.filter((_, i) => i % step === 0 || i === data.length - 1);
  }, [data]);

  const isLight = theme === "light";
  const grid = isLight ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.06)";
  const tick = isLight ? "rgba(0,0,0,0.55)" : "rgba(255,255,255,0.55)";
  const stroke = isLight ? "rgba(10,10,10,0.85)" : "rgba(231,234,240,0.9)";

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={compact}>
          <CartesianGrid stroke={grid} vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={formatDate}
            axisLine={false}
            tickLine={false}
            tick={{ fill: tick, fontSize: 12 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: tick, fontSize: 12 }}
            width={50}
          />
          <Tooltip
            contentStyle={{
              background: isLight ? "rgba(255,255,255,0.96)" : "rgba(15, 22, 36, 0.9)",
              border: isLight ? "1px solid rgba(0,0,0,0.10)" : "1px solid rgba(255,255,255,0.12)",
              borderRadius: 12,
              color: isLight ? "rgba(10,10,10,1)" : "rgba(231,234,240,1)",
            }}
            labelFormatter={(v) => formatDate(String(v))}
          />
          <Line
            type="monotone"
            dataKey="equity"
            stroke={stroke}
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

