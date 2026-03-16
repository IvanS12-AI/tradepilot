import Link from "next/link";
import { getStrategiesWithStats } from "@/lib/strategy-playbook";
import { StrategyBarChart } from "@/components/analytics/strategy-bar";

function pct(v: number) {
  return `${Math.round(v * 100)}%`;
}

function money(v: number) {
  const sign = v > 0 ? "+" : "";
  return `${sign}${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(v)}`;
}

export default async function StrategiesPage() {
  const strategies = await getStrategiesWithStats();

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm text-mutedFg">Playbook</p>
          <h2 className="mt-1 text-lg font-semibold">Strategies</h2>
        </div>
        <Link
          href="/strategies/new"
          className="inline-flex h-9 items-center rounded-md bg-primary px-3.5 text-sm font-medium text-primaryFg hover:opacity-90"
        >
          New strategy
        </Link>
      </div>

      {strategies.length > 0 && (
        <div className="rounded-xl border border-border bg-bg p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold">Strategy analytics</p>
            <p className="text-xs text-mutedFg">
              Profit by strategy, tooltip shows winrate.
            </p>
          </div>
          <div className="mt-4">
            <StrategyBarChart
              data={strategies.map((s) => ({
                strategyName: s.name,
                profit: s.profit,
                winRate: s.winRate,
                trades: s.trades,
              }))}
            />
          </div>
        </div>
      )}

      <div className="rounded-xl border border-border bg-bg">
        <div className="border-b border-border p-4">
          <p className="text-sm font-semibold">Strategies</p>
          <p className="mt-1 text-xs text-mutedFg">
            Overview of all strategies with performance.
          </p>
        </div>
        <div className="grid grid-cols-6 gap-2 border-b border-border p-3 text-xs text-mutedFg">
          <span>Name</span>
          <span>Session</span>
          <span>Risk</span>
          <span>Trades</span>
          <span>Win rate</span>
          <span>Profit</span>
        </div>
        {strategies.length === 0 ? (
          <div className="p-6 text-sm text-mutedFg">
            No strategies yet.{" "}
            <Link
              href="/strategies/new"
              className="text-fg underline underline-offset-4"
            >
              Create your first strategy
            </Link>
            .
          </div>
        ) : (
          strategies.map((s) => (
            <Link
              key={s.id}
              href={`/strategies/${s.id}`}
              className="grid grid-cols-6 gap-2 border-t border-border/40 p-3 text-sm text-fg hover:bg-muted/70"
            >
              <span className="font-medium truncate">{s.name}</span>
              <span className="text-mutedFg">
                {s.session ?? "—"}
              </span>
              <span className="text-mutedFg">
                {s.risk == null ? "—" : `${s.risk}%`}
              </span>
              <span className="text-mutedFg">{s.trades}</span>
              <span className="text-mutedFg">
                {s.trades === 0 ? "—" : pct(s.winRate)}
              </span>
              <span
                className={
                  s.profit > 0
                    ? "text-emerald-400"
                    : s.profit < 0
                      ? "text-rose-400"
                      : "text-mutedFg"
                }
              >
                {money(s.profit)}
              </span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

