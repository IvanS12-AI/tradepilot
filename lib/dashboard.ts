import { createServerSupabaseClient } from "@/lib/supabase/client";
import { getCurrentUser } from "@/lib/supabase/client";
import { runAllChecks, getAlerts } from "@/lib/alerts";
import type { AlertRow } from "@/lib/alerts";

// Trades and alerts are restricted by RLS (auth.uid()); no manual user_id filtering.

export type DashboardTrade = {
  id: string;
  created_at: string;
  trade_date?: string | null;
  pair: string;
  profit_loss: number | null;
  rr: number | null;
  strategy_id: string | null;
};

export type DashboardMetrics = {
  winRate: number; // 0..1
  profitFactor: number | null;
  averageRr: number | null;
  totalProfit: number;
};

export type EquityPoint = { date: string; equity: number };

export async function getDashboardData(): Promise<{
  metrics: DashboardMetrics;
  equity: EquityPoint[];
  recentTrades: DashboardTrade[];
  alerts: AlertRow[];
}> {
  const supabase = await createServerSupabaseClient();
  const user = await getCurrentUser();

  if (user) {
    await runAllChecks();
  }

  // Pull enough rows to compute metrics + curve quickly.
  const { data, error } = await supabase
    .from("trades")
    .select("id, trade_date, created_at, pair, profit_loss, rr, strategy_id")
    .limit(500);

  if (error) throw error;

  const trades = (data ?? []) as DashboardTrade[];

  // Ensure trades are ordered chronologically by trade_date, falling back to created_at.
  const ordered = [...trades].sort((a, b) => {
    const aDate = a.trade_date ?? a.created_at;
    const bDate = b.trade_date ?? b.created_at;
    return aDate < bDate ? -1 : aDate > bDate ? 1 : 0;
  });

  let wins = 0;
  let losses = 0;
  let sumWins = 0;
  let sumLossesAbs = 0;
  let rrSum = 0;
  let rrCount = 0;
  let totalProfit = 0;

  const equity: EquityPoint[] = [];
  let running = 0;

  for (const t of ordered) {
    const pl = typeof t.profit_loss === "number" ? t.profit_loss : null;
    if (pl != null) {
      totalProfit += pl;
      running += pl;
      if (pl > 0) {
        wins += 1;
        sumWins += pl;
      } else if (pl < 0) {
        losses += 1;
        sumLossesAbs += Math.abs(pl);
      }
    }

    const rr = typeof t.rr === "number" ? t.rr : null;
    if (rr != null) {
      rrSum += rr;
      rrCount += 1;
    }

    equity.push({
      date: t.trade_date ?? t.created_at,
      equity: running,
    });
  }

  const closed = wins + losses;
  const winRate = closed > 0 ? wins / closed : 0;
  const profitFactor =
    sumLossesAbs > 0 ? sumWins / sumLossesAbs : sumWins > 0 ? null : null;
  const averageRr = rrCount > 0 ? rrSum / rrCount : null;

  const recentTrades = [...ordered]
    .sort((a, b) => {
      const aDate = a.trade_date ?? a.created_at;
      const bDate = b.trade_date ?? b.created_at;
      return aDate < bDate ? 1 : aDate > bDate ? -1 : 0;
    })
    .slice(0, 8);

  const alerts = user ? await getAlerts() : [];

  return {
    metrics: {
      winRate,
      profitFactor,
      averageRr,
      totalProfit,
    } satisfies DashboardMetrics,
    equity,
    recentTrades,
    alerts,
  };
}

