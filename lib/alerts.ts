import { createServerSupabaseClient } from "@/lib/supabase/client";

export type AlertType = "overtrading" | "loss_streak" | "high_risk";

export type AlertRow = {
  id: string;
  user_id: string;
  type: AlertType;
  message: string;
  created_at: string;
  read: boolean;
};

const OVERTRADING_THRESHOLD = 5;
const OVERTRADING_WINDOW_HOURS = 1;
const LOSS_STREAK_COUNT = 3;
const HIGH_RISK_PCT = 0.05;
const DEFAULT_BALANCE = 10000;

// user_id is set automatically via Supabase RLS (auth.uid() default).
// Do not pass user_id manually from frontend or in inserts.

/** Avoid duplicate alerts: only create if no unread alert of same type in the last period (ms). RLS restricts to current user. */
async function hasRecentUnreadAlert(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  type: AlertType,
  withinMs: number,
): Promise<boolean> {
  const since = new Date(Date.now() - withinMs).toISOString();
  const { data } = await supabase
    .from("alerts")
    .select("id")
    .eq("type", type)
    .eq("read", false)
    .gte("created_at", since)
    .limit(1);
  return (data?.length ?? 0) > 0;
}

/** Create alert for the current user. user_id is set via RLS default (auth.uid()). */
export async function createAlert(
  type: AlertType,
  message: string,
): Promise<void> {
  const supabase = await createServerSupabaseClient();

  const withinMs =
    type === "overtrading"
      ? OVERTRADING_WINDOW_HOURS * 60 * 60 * 1000
      : 24 * 60 * 60 * 1000;

  const exists = await hasRecentUnreadAlert(supabase, type, withinMs);
  if (exists) return;

  await supabase.from("alerts").insert({
    type,
    message,
    read: false,
  });
}

/** Get alerts for the current user. RLS restricts to auth.uid() = user_id; do not filter by user_id in code. */
export async function getAlerts(): Promise<AlertRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("alerts")
    .select("id, user_id, type, message, created_at, read")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) throw error;
  return (data ?? []) as AlertRow[];
}

export async function markAlertRead(alertId: string): Promise<void> {
  const supabase = await createServerSupabaseClient();
  await supabase.from("alerts").update({ read: true }).eq("id", alertId);
}

/** Mark all current user's alerts as read. RLS restricts which rows can be updated. */
export async function markAllAlertsRead(): Promise<void> {
  const supabase = await createServerSupabaseClient();
  await supabase.from("alerts").update({ read: true });
}

/** 1. Overtrading: more than 5 trades in the last hour. RLS restricts trades to current user. */
async function checkOvertrading(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
): Promise<void> {
  const since = new Date(
    Date.now() - OVERTRADING_WINDOW_HOURS * 60 * 60 * 1000,
  ).toISOString();

  const { data, error } = await supabase
    .from("trades")
    .select("id")
    .gte("created_at", since);

  if (error) throw error;
  const count = data?.length ?? 0;

  if (count > OVERTRADING_THRESHOLD) {
    await createAlert(
      "overtrading",
      `Overtrading detected. You opened more than ${OVERTRADING_THRESHOLD} trades in the last hour.`,
    );
  }
}

/** 2. Loss streak: 3 losing trades in a row (by created_at desc). RLS restricts trades to current user. */
async function checkLossStreak(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
): Promise<void> {
  const { data, error } = await supabase
    .from("trades")
    .select("profit_loss")
    .order("created_at", { ascending: false })
    .limit(LOSS_STREAK_COUNT);

  if (error) throw error;
  const rows = data ?? [];

  if (rows.length < LOSS_STREAK_COUNT) return;

  const allLosses = rows.every((r) => {
    const pl = r.profit_loss;
    return typeof pl === "number" && pl < 0;
  });

  if (allLosses) {
    await createAlert(
      "loss_streak",
      `You have ${LOSS_STREAK_COUNT} losses in a row. Consider taking a break.`,
    );
  }
}

/** 3. High risk: total open risk > 5% of balance. Open = profit_loss is null. RLS restricts trades to current user. */
async function checkHighRisk(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
): Promise<void> {
  const { data: tradesData } = await supabase
    .from("trades")
    .select("entry_price, stop_loss, position_size, profit_loss");

  const openTrades = (tradesData ?? []).filter(
    (t) => t.profit_loss == null || t.profit_loss === undefined,
  );

  let totalRisk = 0;
  for (const t of openTrades) {
    const entry = typeof t.entry_price === "number" ? t.entry_price : null;
    const stop = typeof t.stop_loss === "number" ? t.stop_loss : null;
    const size = typeof t.position_size === "number" ? t.position_size : 1;
    if (entry != null && stop != null) {
      totalRisk += Math.abs(entry - stop) * size;
    }
  }

  let balance = DEFAULT_BALANCE;
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("balance")
      .eq("id", user.id)
      .maybeSingle();
    const b = (profile as { balance?: number } | null)?.balance;
    if (b != null && Number.isFinite(b)) balance = Number(b);
  }

  if (balance <= 0) return;

  const riskPct = totalRisk / balance;
  if (riskPct > HIGH_RISK_PCT) {
    const pct = (riskPct * 100).toFixed(1);
    await createAlert(
      "high_risk",
      `High risk exposure. Your open risk (${pct}% of balance) exceeds 5%. Consider reducing position size or closing some trades.`,
    );
  }
}

/** Run all overtrading/loss-streak/high-risk checks. RLS ensures only current user's data is used. */
export async function runAllChecks(): Promise<void> {
  const supabase = await createServerSupabaseClient();
  await checkOvertrading(supabase);
  await checkLossStreak(supabase);
  await checkHighRisk(supabase);
}
