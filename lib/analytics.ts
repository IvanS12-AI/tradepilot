import { createServerSupabaseClient } from "@/lib/supabase/client";

// Trades and strategies are restricted by RLS (auth.uid()); no manual user_id filtering.

type Trade = {
  id: string;
  created_at: string;
  trade_date?: string | null;
  pair: string;
  profit_loss: number | null;
  rr: number | null;
  strategy_id: string | null;
};

type Strategy = {
  id: string;
  name: string;
};

export type StrategyPerformance = {
  strategyId: string;
  strategyName: string;
  trades: number;
  winRate: number; // 0..1
  profit: number;
  averageRr: number | null;
};

export type PairSlice = {
  pair: string;
  trades: number;
  winRate: number; // 0..1
  profit: number;
};

export type BestCondition = {
  name: string;
  winRate: number; // 0..1
  trades: number;
};

export type BestConditions = {
  bestSession: BestCondition | null;
  bestPair: BestCondition | null;
  bestStrategy: BestCondition | null;
};

export type SessionWinRate = {
  session: "Asia" | "London" | "New York";
  winRate: number; // 0..1
  trades: number;
};

export type EquityPoint = { date: string; equity: number };

function classifySessionUtc(d: Date): SessionWinRate["session"] {
  const h = d.getUTCHours();
  // Simple UTC-based buckets (can be refined later per exchange/market).
  if (h >= 0 && h < 7) return "Asia";
  if (h >= 7 && h < 13) return "London";
  return "New York";
}

export async function getAnalyticsData() {
  const supabase = await createServerSupabaseClient();

  const [{ data: tradesData, error: tradesError }, { data: stratData }] =
    await Promise.all([
      supabase
        .from("trades")
        .select("id, trade_date, created_at, pair, profit_loss, rr, strategy_id")
        .limit(1000),
      supabase.from("strategies").select("id, name").limit(1000),
    ]);

  if (tradesError) throw tradesError;

  const trades = (tradesData ?? []) as Trade[];
  const strategies = (stratData ?? []) as Strategy[];
  const strategyNameById = new Map(
    strategies.map((s) => [s.id, s.name] as const),
  );

  // Sort chronologically by trade_date, falling back to created_at.
  const orderedTrades = [...trades].sort((a, b) => {
    const aDate = a.trade_date ?? a.created_at;
    const bDate = b.trade_date ?? b.created_at;
    return aDate < bDate ? -1 : aDate > bDate ? 1 : 0;
  });

  // Equity curve (cumulative P/L)
  const equity: EquityPoint[] = [];
  let running = 0;
  for (const t of orderedTrades) {
    const pl = typeof t.profit_loss === "number" ? t.profit_loss : 0;
    running += pl;
    equity.push({ date: t.trade_date ?? t.created_at, equity: running });
  }

  // Strategy performance: trades, win rate, profit, average RR
  const byStrategy = new Map<
    string,
    {
      trades: number;
      wins: number;
      losses: number;
      profit: number;
      rrSum: number;
      rrCount: number;
    }
  >();
  for (const t of trades) {
    const id = t.strategy_id ?? "unassigned";
    const curr = byStrategy.get(id) ?? {
      trades: 0,
      wins: 0,
      losses: 0,
      profit: 0,
      rrSum: 0,
      rrCount: 0,
    };

    curr.trades += 1;
    const pl = typeof t.profit_loss === "number" ? t.profit_loss : null;
    if (pl != null) {
      curr.profit += pl;
      if (pl > 0) curr.wins += 1;
      else if (pl < 0) curr.losses += 1;
    }
    const rr = typeof t.rr === "number" ? t.rr : null;
    if (rr != null) {
      curr.rrSum += rr;
      curr.rrCount += 1;
    }
    byStrategy.set(id, curr);
  }

  const strategyPerformance: StrategyPerformance[] = Array.from(
    byStrategy.entries(),
  )
    .map(([strategyId, v]) => {
      const closed = v.wins + v.losses;
      const winRate = closed > 0 ? v.wins / closed : 0;
      const averageRr =
        v.rrCount > 0 ? v.rrSum / v.rrCount : null;
      return {
        strategyId,
        strategyName:
          strategyId === "unassigned"
            ? "Unassigned"
            : strategyNameById.get(strategyId) ?? "Unknown",
        trades: v.trades,
        winRate,
        profit: v.profit,
        averageRr,
      };
    })
    .sort((a, b) => b.profit - a.profit);

  // Win rate by pair: total trades, win rate, total profit
  const byPair = new Map<
    string,
    { trades: number; wins: number; losses: number; profit: number }
  >();
  for (const t of trades) {
    const key = t.pair ?? "—";
    const curr = byPair.get(key) ?? {
      trades: 0,
      wins: 0,
      losses: 0,
      profit: 0,
    };
    curr.trades += 1;
    const pl = typeof t.profit_loss === "number" ? t.profit_loss : null;
    if (pl != null) {
      curr.profit += pl;
      if (pl > 0) curr.wins += 1;
      else if (pl < 0) curr.losses += 1;
    }
    byPair.set(key, curr);
  }

  const pairs: PairSlice[] = Array.from(byPair.entries())
    .map(([pair, v]) => {
      const closed = v.wins + v.losses;
      const winRate = closed > 0 ? v.wins / closed : 0;
      return { pair, trades: v.trades, winRate, profit: v.profit };
    })
    .sort((a, b) => b.trades - a.trades)
    .slice(0, 10);

  // Winrate by session (UTC buckets)
  const bySession = new Map<
    SessionWinRate["session"],
    { wins: number; losses: number; trades: number }
  >();
  for (const t of trades) {
    const session = classifySessionUtc(new Date(t.created_at));
    const curr = bySession.get(session) ?? { wins: 0, losses: 0, trades: 0 };
    curr.trades += 1;
    const pl = typeof t.profit_loss === "number" ? t.profit_loss : null;
    if (pl != null) {
      if (pl > 0) curr.wins += 1;
      else if (pl < 0) curr.losses += 1;
    }
    bySession.set(session, curr);
  }

  const sessionsOrder: SessionWinRate["session"][] = ["Asia", "London", "New York"];
  const sessionWinRate: SessionWinRate[] = sessionsOrder.map((s) => {
    const v = bySession.get(s) ?? { wins: 0, losses: 0, trades: 0 };
    const closed = v.wins + v.losses;
    return {
      session: s,
      trades: v.trades,
      winRate: closed > 0 ? v.wins / closed : 0,
    };
  });

  // Best conditions: highest win rate among those with at least 1 closed trade
  function pickBest(
    items: { name: string; winRate: number; trades: number }[],
  ): BestCondition | null {
    const withClosed = items.filter((x) => x.trades > 0);
    if (withClosed.length === 0) return null;
    return withClosed.reduce((best, cur) =>
      cur.winRate > best.winRate ? cur : best,
    );
  }

  const bestSession = pickBest(
    sessionWinRate.map((s) => ({
      name: s.session,
      winRate: s.winRate,
      trades: s.trades,
    })),
  );

  const bestPair = pickBest(
    pairs.map((p) => ({
      name: p.pair,
      winRate: p.winRate,
      trades: p.trades,
    })),
  );

  const bestStrategy = pickBest(
    strategyPerformance.map((s) => ({
      name: s.strategyName,
      winRate: s.winRate,
      trades: s.trades,
    })),
  );

  const bestConditions: BestConditions = {
    bestSession,
    bestPair,
    bestStrategy,
  };

  return {
    equity,
    strategyPerformance,
    pairs,
    sessionWinRate,
    bestConditions,
  };
}

