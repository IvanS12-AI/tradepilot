import Link from "next/link";
import { EquityCurve } from "@/components/dashboard/equity-curve";
import { getAnalyticsData } from "@/lib/analytics";
import { StrategyBarChart } from "@/components/analytics/strategy-bar";
import { StrategyWinRateBarChart } from "@/components/analytics/strategy-winrate-bar";
import { PairsPieChart } from "@/components/analytics/pairs-pie";
import { PairWinRateBarChart } from "@/components/analytics/pair-winrate-bar";
import { SessionWinRateChart } from "@/components/analytics/session-winrate";

function formatMoney(v: number) {
  const sign = v > 0 ? "+" : "";
  return `${sign}${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(v)}`;
}

export default async function AnalyticsPage() {
  const {
    equity,
    strategyPerformance,
    pairs,
    sessionWinRate,
    bestConditions,
  } = await getAnalyticsData();

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm text-mutedFg">Advanced breakdowns</p>
          <h2 className="mt-1 text-lg font-semibold">Analytics</h2>
        </div>
        <Link
          href="/trades"
          className="text-sm text-mutedFg underline underline-offset-4 hover:text-fg"
        >
          View trades
        </Link>
      </div>

      {/* Best Conditions – Behaviour insights */}
      <div className="rounded-xl border border-border bg-bg p-4">
        <p className="text-sm font-semibold">Best conditions</p>
        <p className="mt-1 text-xs text-mutedFg">
          Your best performance by session, pair, and strategy (by win rate).
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {bestConditions.bestSession ? (
            <div className="rounded-lg border border-border bg-card px-4 py-3 text-sm">
              <span className="text-mutedFg">Best session: </span>
              <span className="font-medium text-fg">
                Your best performance is during {bestConditions.bestSession.name}{" "}
                session with a{" "}
                {(bestConditions.bestSession.winRate * 100).toFixed(0)}% win rate
                {bestConditions.bestSession.trades > 0 &&
                  ` (${bestConditions.bestSession.trades} trades)`}.
              </span>
            </div>
          ) : null}
          {bestConditions.bestPair ? (
            <div className="rounded-lg border border-border bg-card px-4 py-3 text-sm">
              <span className="text-mutedFg">Best pair: </span>
              <span className="font-medium text-fg">
                {bestConditions.bestPair.name} is your best pair with a{" "}
                {(bestConditions.bestPair.winRate * 100).toFixed(0)}% win rate
                {bestConditions.bestPair.trades > 0 &&
                  ` (${bestConditions.bestPair.trades} trades)`}.
              </span>
            </div>
          ) : null}
          {bestConditions.bestStrategy ? (
            <div className="rounded-lg border border-border bg-card px-4 py-3 text-sm">
              <span className="text-mutedFg">Best strategy: </span>
              <span className="font-medium text-fg">
                &quot;{bestConditions.bestStrategy.name}&quot; performs best with a{" "}
                {(bestConditions.bestStrategy.winRate * 100).toFixed(0)}% win rate
                {bestConditions.bestStrategy.trades > 0 &&
                  ` (${bestConditions.bestStrategy.trades} trades)`}.
              </span>
            </div>
          ) : null}
          {!bestConditions.bestSession &&
            !bestConditions.bestPair &&
            !bestConditions.bestStrategy && (
              <p className="text-sm text-mutedFg">
                Log trades with closed P/L to see best conditions.
              </p>
            )}
        </div>
      </div>

      {/* Equity + Win rate by session */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-bg p-4 lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold">Equity curve</p>
            <p className="text-xs text-mutedFg">Cumulative P/L</p>
          </div>
          <div className="mt-4">
            <EquityCurve data={equity} />
          </div>
        </div>

        <div className="rounded-xl border border-border bg-bg p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold">1. Win rate by trading session</p>
            <p className="text-xs text-mutedFg">Asia / London / New York (UTC)</p>
          </div>
          <div className="mt-4">
            <SessionWinRateChart
              data={sessionWinRate.map((s) => ({
                session: s.session,
                trades: s.trades,
                winRatePct: s.winRate * 100,
              }))}
            />
          </div>
        </div>
      </div>

      {/* Win rate by pair – bar chart */}
      <div className="rounded-xl border border-border bg-bg p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold">2. Win rate by pair</p>
          <p className="text-xs text-mutedFg">
            Total trades, win rate, total profit per pair
          </p>
        </div>
        <div className="mt-4">
          <PairWinRateBarChart
            data={pairs.map((p) => ({
              pair: p.pair,
              trades: p.trades,
              winRatePct: p.winRate * 100,
              profit: p.profit,
            }))}
          />
        </div>
      </div>

      {/* Strategy performance – table + charts */}
      <div className="rounded-xl border border-border bg-bg p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold">3. Strategy performance</p>
          <p className="text-xs text-mutedFg">
            Join with strategies table; trades, win rate, profit, average RR
          </p>
        </div>

        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-xs text-mutedFg">Profit by strategy</p>
            <StrategyBarChart
              data={strategyPerformance.map((s) => ({
                strategyName: s.strategyName,
                profit: s.profit,
                winRate: s.winRate,
                trades: s.trades,
              }))}
            />
          </div>
          <div>
            <p className="mb-2 text-xs text-mutedFg">Win rate by strategy</p>
            <StrategyWinRateBarChart
              data={strategyPerformance.map((s) => ({
                strategyName: s.strategyName,
                winRatePct: s.winRate * 100,
                trades: s.trades,
                profit: s.profit,
              }))}
            />
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-border">
          <div className="grid grid-cols-5 gap-2 border-b border-border p-3 text-xs text-mutedFg">
            <span>Strategy</span>
            <span>Trades</span>
            <span>Win rate</span>
            <span>Avg RR</span>
            <span>Profit</span>
          </div>
          {strategyPerformance.length === 0 ? (
            <div className="p-6 text-sm text-mutedFg">
              No data yet. Log some trades to see analytics.
            </div>
          ) : (
            strategyPerformance.slice(0, 10).map((s) => (
              <div
                key={s.strategyId}
                className="grid grid-cols-5 gap-2 border-t border-border/40 p-3 text-sm text-fg"
              >
                <span className="font-medium">{s.strategyName}</span>
                <span className="text-mutedFg">{s.trades}</span>
                <span className="text-mutedFg">
                  {(s.winRate * 100).toFixed(0)}%
                </span>
                <span className="text-mutedFg">
                  {s.averageRr != null
                    ? s.averageRr.toFixed(2)
                    : "—"}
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
                  {formatMoney(s.profit)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Pairs – pie (distribution) */}
      <div className="rounded-xl border border-border bg-bg p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold">Pairs overview (distribution)</p>
          <p className="text-xs text-mutedFg">Trade count per pair; hover for win rate</p>
        </div>
        <div className="mt-4">
          <PairsPieChart data={pairs} />
        </div>
      </div>
    </div>
  );
}

