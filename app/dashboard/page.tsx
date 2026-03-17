import Link from "next/link";
import { Suspense } from "react";
import { getDashboardData } from "@/lib/dashboard";
import { getMarketNews } from "@/lib/news";
import { getEconomicEvents } from "@/lib/calendar";
import { EquityCurve } from "@/components/dashboard/equity-curve";
import { AlertPanel } from "@/components/dashboard/alert-panel";
import { NewsFeed, NewsFeedSkeleton } from "@/components/dashboard/news-feed";
import {
  EconomicCalendar,
  EconomicCalendarSkeleton,
} from "@/components/dashboard/economic-calendar";

function pct(v: number) {
  return `${Math.round(v * 100)}%`;
}

function num(v: number | null, digits = 2) {
  if (v == null) return "—";
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(v);
}

function money(v: number) {
  const sign = v > 0 ? "+" : "";
  return `${sign}${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(v)}`;
}

function formatDate(value: string) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export default async function DashboardPage() {
  const dashboardData = await getDashboardData();
  const { metrics, equity, recentTrades, alerts } = dashboardData;

  return (
    <div className="space-y-6">
        {alerts.length > 0 && (
          <AlertPanel alerts={alerts} />
        )}

        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm text-mutedFg">Overview</p>
            <h2 className="mt-1 text-lg font-semibold">Dashboard</h2>
          </div>
          <Link
            href="/trades/new"
            className="inline-flex h-9 items-center rounded-md bg-primary px-3.5 text-sm font-medium text-primaryFg hover:opacity-90"
          >
            Add trade
          </Link>
        </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-bg p-4">
          <p className="text-xs text-mutedFg">Win Rate</p>
          <p className="mt-2 text-2xl font-semibold">{pct(metrics.winRate)}</p>
        </div>
        <div className="rounded-xl border border-border bg-bg p-4">
          <p className="text-xs text-mutedFg">Profit Factor</p>
          <p className="mt-2 text-2xl font-semibold">
            {metrics.profitFactor == null ? "—" : num(metrics.profitFactor, 2)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-bg p-4">
          <p className="text-xs text-mutedFg">Average RR</p>
          <p className="mt-2 text-2xl font-semibold">
            {metrics.averageRr == null ? "—" : num(metrics.averageRr, 2)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-bg p-4">
          <p className="text-xs text-mutedFg">Total Profit</p>
          <p
            className={[
              "mt-2 text-2xl font-semibold",
              metrics.totalProfit > 0
                ? "text-emerald-400"
                : metrics.totalProfit < 0
                  ? "text-rose-400"
                  : "",
            ].join(" ")}
          >
            {money(metrics.totalProfit)}
          </p>
        </div>
      </div>

      {/* Market context */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Suspense fallback={<NewsFeedSkeleton />}>
          <NewsFeedSection />
        </Suspense>
        <Suspense fallback={<EconomicCalendarSkeleton />}>
          <EconomicCalendarSection />
        </Suspense>
      </div>

      <div className="rounded-xl border border-border bg-bg p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold">Equity curve</p>
          <p className="text-xs text-mutedFg">Cumulative profit/loss</p>
        </div>
        <div className="mt-4">
          <EquityCurve data={equity} />
        </div>
      </div>

      <div className="rounded-xl border border-border bg-bg">
        <div className="flex items-center justify-between border-b border-border p-4">
          <p className="text-sm font-semibold">Recent trades</p>
          <Link
            href="/trades"
            className="text-sm text-mutedFg underline underline-offset-4 hover:text-fg"
          >
            View all
          </Link>
        </div>

        <div className="grid grid-cols-5 gap-2 border-b border-border p-3 text-xs text-mutedFg">
          <span>Date</span>
          <span>Pair</span>
          <span>Result</span>
          <span>RR</span>
          <span>Strategy</span>
        </div>

        {recentTrades.length === 0 ? (
          <div className="p-6 text-sm text-mutedFg">
            No trades yet.{" "}
            <Link className="text-fg underline underline-offset-4" href="/trades/new">
              Add your first trade
            </Link>
            .
          </div>
        ) : (
          recentTrades.map((t) => (
            <Link
              key={t.id}
              href={`/trades/${t.id}`}
              className="grid grid-cols-5 gap-2 p-3 text-sm text-fg transition-colors hover:bg-muted"
            >
              <span className="text-mutedFg">{formatDate(t.created_at)}</span>
              <span className="font-medium">{t.pair}</span>
              <span
                className={
                  t.profit_loss == null
                    ? "text-mutedFg"
                    : t.profit_loss > 0
                      ? "text-emerald-400"
                      : "text-rose-400"
                }
              >
                {t.profit_loss == null ? "—" : money(t.profit_loss)}
              </span>
              <span className="text-mutedFg">{t.rr ?? "—"}</span>
              <span className="text-mutedFg">{t.strategy_id ?? "—"}</span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

async function NewsFeedSection() {
  const items = await getMarketNews();
  return <NewsFeed items={items} />;
}

async function EconomicCalendarSection() {
  const items = await getEconomicEvents();
  return <EconomicCalendar items={items} />;
}

