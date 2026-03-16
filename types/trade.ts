export type TradeSide = "long" | "short";

export type Trade = {
  id: string;
  created_at: string;
  pair: string;
  side: TradeSide;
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

