import { createServerSupabaseClient } from "@/lib/supabase/client";

// Trades, psychology, and trade_screenshots are restricted by RLS (auth.uid()).

export type TradeReplayTrade = {
  id: string;
  created_at: string;
  trade_date: string | null;
  closed_at: string | null;
  pair: string;
  side: "long" | "short";
  entry_price: number | null;
  exit_price: number | null;
  stop_loss: number | null;
  take_profit: number | null;
  position_size: number | null;
  profit_loss: number | null;
  rr: number | null;
  strategy_id: string | null;
  notes: string | null;
};

export type PsychologyRow = {
  id: string;
  trade_id: string;
  emotion: string | null;
  confidence: string | null;
  mistake: string | null;
};

export type TradeScreenshotRow = {
  id: string;
  trade_id: string;
  url: string;
  caption: string | null;
  created_at: string;
};

export type TradeReplayData = {
  trade: TradeReplayTrade;
  psychology: PsychologyRow | null;
  screenshots: TradeScreenshotRow[];
  metrics: {
    profitLoss: number | null;
    riskRewardRatio: number | null;
    tradeDuration: string | null; // human-readable e.g. "2h 15m" or null
  };
};

export async function getTradeReplayData(tradeId: string): Promise<TradeReplayData | null> {
  const supabase = await createServerSupabaseClient();

  const baseSelect =
    "id, created_at, pair, side, entry_price, exit_price, stop_loss, take_profit, position_size, profit_loss, rr, strategy_id, notes";

  const { data: withDates, error: e1 } = await supabase
    .from("trades")
    .select(`${baseSelect}, trade_date, closed_at`)
    .eq("id", tradeId)
    .single();

  let tradeRow: Record<string, unknown> | null = null;
  if (e1) {
    const { data: withoutDates, error: e2 } = await supabase
      .from("trades")
      .select(baseSelect)
      .eq("id", tradeId)
      .single();
    if (e2 || !withoutDates) return null;
    tradeRow = { ...withoutDates, trade_date: null, closed_at: null } as Record<string, unknown>;
  } else {
    tradeRow = withDates as Record<string, unknown>;
  }

  if (!tradeRow) return null;

  const trade = tradeRow as unknown as TradeReplayTrade;
  if (trade.trade_date === undefined) trade.trade_date = null;
  if (trade.closed_at === undefined) trade.closed_at = null;

  let psychology: PsychologyRow | null = null;
  let screenshots: TradeScreenshotRow[] = [];

  try {
    const [psychRes, screenRes] = await Promise.all([
      supabase
        .from("psychology")
        .select("id, trade_id, emotion, confidence, mistake")
        .eq("trade_id", tradeId)
        .maybeSingle(),
      supabase
        .from("trade_screenshots")
        .select("id, trade_id, url, caption, created_at")
        .eq("trade_id", tradeId)
        .order("created_at", { ascending: true }),
    ]);
    psychology = (psychRes.data ?? null) as PsychologyRow | null;
    screenshots = (screenRes.data ?? []) as TradeScreenshotRow[];
  } catch {
    // psychology or trade_screenshots tables may not exist yet
  }

  let tradeDuration: string | null = null;
  const opened = trade.trade_date
    ? new Date(trade.trade_date).getTime()
    : new Date(trade.created_at).getTime();
  const closed = trade.closed_at
    ? new Date(trade.closed_at).getTime()
    : null;
  if (closed != null && closed > opened) {
    const ms = closed - opened;
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    if (hours > 0) tradeDuration = `${hours}h ${minutes}m`;
    else if (minutes > 0) tradeDuration = `${minutes}m`;
    else tradeDuration = "< 1m";
  }

  return {
    trade,
    psychology,
    screenshots,
    metrics: {
      profitLoss: trade.profit_loss ?? null,
      riskRewardRatio: trade.rr ?? null,
      tradeDuration,
    },
  };
}
