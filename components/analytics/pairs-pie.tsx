"use client";

import { PieChart, Pie, ResponsiveContainer, Tooltip, Cell } from "recharts";
import { useTheme } from "next-themes";

export type PairPieDatum = {
  pair: string;
  trades: number;
  winRate: number; // 0..1
};

const DARK = [
  "#e7eaf0",
  "#c7cedc",
  "#aab4c9",
  "#8693b5",
  "#6e7ba0",
  "#556086",
  "#3f4763",
  "#2f3347",
];

const LIGHT = [
  "#0a0a0a",
  "#2a2a2a",
  "#444",
  "#666",
  "#888",
  "#9a9a9a",
  "#b0b0b0",
  "#c6c6c6",
];

type TooltipContentProps = {
  active?: boolean;
  payload?: Array<{ payload?: unknown }>;
};

function PairsTooltip({
  active,
  payload,
  isLight,
}: TooltipContentProps & { isLight: boolean }) {
  if (!active || !payload?.length) return null;
  const p = payload[0]?.payload as PairPieDatum | undefined;
  if (!p) return null;

  return (
    <div
      style={{
        background: isLight ? "rgba(255,255,255,0.96)" : "rgba(15, 22, 36, 0.9)",
        border: isLight
          ? "1px solid rgba(0,0,0,0.10)"
          : "1px solid rgba(255,255,255,0.12)",
        borderRadius: 12,
        padding: "10px 12px",
        color: isLight ? "rgba(10,10,10,1)" : "rgba(231,234,240,1)",
      }}
    >
      <div style={{ fontSize: 12, fontWeight: 600 }}>{p.pair}</div>
      <div style={{ marginTop: 4, fontSize: 12, opacity: 0.8 }}>
        {p.trades} trades • {(p.winRate * 100).toFixed(0)}% win
      </div>
    </div>
  );
}

export function PairsPieChart({ data }: { data: PairPieDatum[] }) {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const palette = isLight ? LIGHT : DARK;

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip
            content={<PairsTooltip isLight={isLight} />}
          />
          <Pie
            data={data}
            dataKey="trades"
            nameKey="pair"
            innerRadius={62}
            outerRadius={92}
            paddingAngle={2}
            stroke="transparent"
          >
            {data.map((_, i) => (
              <Cell key={i} fill={palette[i % palette.length]} opacity={0.92} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

