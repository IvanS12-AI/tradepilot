import { createServerSupabaseClient } from "@/lib/supabase/client";

// Strategies and trades are restricted by RLS (auth.uid()); no manual user_id filtering.

export type StrategyRecord = {
  id: string;
  name: string;
  description: string | null;
  session: "Asia" | "London" | "New York" | null;
  risk: number | null;
  rules: unknown | null;
  created_at: string;
};

export type StrategyWithStats = StrategyRecord & {
  trades: number;
  winRate: number; // 0..1
  profit: number;
};

export type StrategyDetail = StrategyRecord & {
  trades: {
    id: string;
    trade_date: string | null;
    created_at: string;
    pair: string;
    side: string;
    profit_loss: number | null;
    rr: number | null;
  }[];
  tradesCount: number;
  winRate: number;
  profit: number;
  averageRr: number | null;
};

export async function getStrategiesWithStats() {
  const supabase = await createServerSupabaseClient();

  const [{ data: strategyRows, error: strategiesError }, { data: tradeRows }] =
    await Promise.all([
      supabase
        .from("strategies")
        .select("id, name, description, session, risk, rules, created_at")
        .order("created_at", { ascending: true }),
      supabase
        .from("trades")
        .select("strategy_id, profit_loss, rr")
        .not("strategy_id", "is", null),
    ]);

  if (strategiesError) throw strategiesError;

  const strategies = (strategyRows ?? []) as StrategyRecord[];
  const trades = (tradeRows ?? []) as {
    strategy_id: string | null;
    profit_loss: number | null;
    rr: number | null;
  }[];

  const byStrategy = new Map<
    string,
    { trades: number; wins: number; losses: number; profit: number }
  >();

  for (const t of trades) {
    if (!t.strategy_id) continue;
    const curr = byStrategy.get(t.strategy_id) ?? {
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
    byStrategy.set(t.strategy_id, curr);
  }

  const withStats: StrategyWithStats[] = strategies.map((s) => {
    const agg = byStrategy.get(s.id) ?? {
      trades: 0,
      wins: 0,
      losses: 0,
      profit: 0,
    };
    const closed = agg.wins + agg.losses;
    const winRate = closed > 0 ? agg.wins / closed : 0;
    return {
      ...s,
      trades: agg.trades,
      winRate,
      profit: agg.profit,
    };
  });

  return withStats;
}

export async function getStrategyDetail(id: string): Promise<StrategyDetail> {
  const supabase = await createServerSupabaseClient();

  const [{ data: strategyRow, error }, { data: tradesData }] =
    await Promise.all([
      supabase
        .from("strategies")
        .select("id, name, description, session, risk, rules, created_at")
        .eq("id", id)
        .single(),
      supabase
        .from("trades")
        .select(
          "id, trade_date, created_at, pair, side, profit_loss, rr, strategy_id",
        )
        .eq("strategy_id", id)
        .order("trade_date", { ascending: true }),
    ]);

  if (error) throw error;

  const strategy = strategyRow as StrategyRecord;
  const trades =
    (tradesData ?? []) as StrategyDetail["trades"];

  let wins = 0;
  let losses = 0;
  let profit = 0;
  let rrSum = 0;
  let rrCount = 0;

  for (const t of trades) {
    const pl = typeof t.profit_loss === "number" ? t.profit_loss : null;
    if (pl != null) {
      profit += pl;
      if (pl > 0) wins += 1;
      else if (pl < 0) losses += 1;
    }
    const rr = typeof t.rr === "number" ? t.rr : null;
    if (rr != null) {
      rrSum += rr;
      rrCount += 1;
    }
  }

  const tradesCount = trades.length;
  const closed = wins + losses;
  const winRate = closed > 0 ? wins / closed : 0;
  const averageRr = rrCount > 0 ? rrSum / rrCount : null;

  return {
    ...strategy,
    trades,
    tradesCount,
    winRate,
    profit,
    averageRr,
  };
}

