import { createServerSupabaseClient } from "@/lib/supabase/client";

// user_id is set automatically via Supabase RLS (auth.uid() default).
// Do not pass user_id manually; all selects are restricted by RLS.

export type TradeRow = {
  id: string;
  created_at: string;
  user_id: string;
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

export type TradesQuery = {
  search?: string;
  strategyId?: string | null;
  sort?: "date_desc" | "date_asc";
};

export async function listTrades(params: TradesQuery = {}) {
  const supabase = await createServerSupabaseClient();
  const { search, strategyId, sort = "date_desc" } = params;

  let query = supabase
    .from("trades")
    .select(
      "id, created_at, pair, side, profit_loss, rr, strategy_id",
    );

  if (search && search.trim()) {
    query = query.ilike("pair", `%${search.trim()}%`);
  }

  if (strategyId && strategyId !== "all") {
    if (strategyId === "none") {
      query = query.is("strategy_id", null);
    } else {
      query = query.eq("strategy_id", strategyId);
    }
  }

  const { data, error } = await query.order("created_at", {
    ascending: sort === "date_asc",
  });

  if (error) throw error;
  return (data ?? []) as Array<
    Pick<
      TradeRow,
      "id" | "created_at" | "pair" | "side" | "profit_loss" | "rr" | "strategy_id"
    >
  >;
}

export async function getTradeById(id: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("trades")
    .select(
      "id, created_at, pair, side, entry_price, exit_price, stop_loss, take_profit, position_size, profit_loss, rr, strategy_id, notes",
    )
    .eq("id", id)
    .single();

  if (error) throw error;
  return data as Omit<TradeRow, "user_id">;
}

export type NewTradeInput = {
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

/** Create trade for current user. user_id is set via RLS default (auth.uid()). */
export async function createTrade(input: NewTradeInput) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("trades")
    .insert(input)
    .select("id")
    .single();

  if (error) throw error;
  return data as { id: string };
}

export async function updateTrade(id: string, input: NewTradeInput) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("trades").update(input).eq("id", id);
  if (error) throw error;
}

export async function deleteTrade(id: string) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("trades").delete().eq("id", id);
  if (error) throw error;
}


