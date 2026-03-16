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

/** Avoid duplicate alerts: only create if no unread alert of same type in the last period (ms). */
async function hasRecentUnreadAlert(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  userId: string,
  type: AlertType,
  withinMs: number,
): Promise<boolean> {
  const since = new Date(Date.now() - withinMs).toISOString();
  const { data } = await supabase
    .from("alerts")
    .select("id")
    .eq("user_id", userId)
    .eq("type", type)
    .eq("read", false)
    .gte("created_at", since)
    .limit(1);
  return (data?.length ?? 0) > 0;
}

export async function createAlert(
  userId: string,
  type: AlertType,
  message: string,
): Promise<void> {
  const supabase = await createServerSupabaseClient();

  const withinMs =
    type === "overtrading"
      ? OVERTRADING_WINDOW_HOURS * 60 * 60 * 1000
      : 24 * 60 * 60 * 1000;

  const exists = await hasRecentUnreadAlert(supabase, userId, type, withinMs);
  if (exists) return;

  await supabase.from("alerts").insert({
    user_id: userId,
    type,
    message,
    read: false,
  });
}

export async function getAlerts(userId: string): Promise<AlertRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("alerts")
    .select("id, user_id, type, message, created_at, read")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) throw error;
  return (data ?? []) as AlertRow[];
}

export async function markAlertRead(alertId: string): Promise<void> {
  const supabase = await createServerSupabaseClient();
  await supabase.from("alerts").update({ read: true }).eq("id", alertId);
}

export async function markAllAlertsRead(userId: string): Promise<void> {
  const supabase = await createServerSupabaseClient();
  await supabase.from("alerts").update({ read: true }).eq("user_id", userId);
}

/** 1. Overtrading: more than 5 trades in the last hour */
async function checkOvertrading(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  userId: string,
): Promise<void> {
  const since = new Date(
    Date.now() - OVERTRADING_WINDOW_HOURS * 60 * 60 * 1000,
  ).toISOString();

  const { data, error } = await supabase
    .from("trades")
    .select("id")
    .eq("user_id", userId)
    .gte("created_at", since);

  if (error) throw error;
  const count = data?.length ?? 0;

  if (count > OVERTRADING_THRESHOLD) {
    await createAlert(
      userId,
      "overtrading",
      `Overtrading detected. You opened more than ${OVERTRADING_THRESHOLD} trades in the last hour.`,
    );
  }
}

/** 2. Loss streak: 3 losing trades in a row (by created_at desc) */
async function checkLossStreak(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  userId: string,
): Promise<void> {
  const { data, error } = await supabase
    .from("trades")
    .select("profit_loss")
    .eq("user_id", userId)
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
      userId,
      "loss_streak",
      `You have ${LOSS_STREAK_COUNT} losses in a row. Consider taking a break.`,
    );
  }
}

/** 3. High risk: total open risk > 5% of balance. Open = profit_loss is null. */
async function checkHighRisk(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  userId: string,
): Promise<void> {
  const { data: tradesData } = await supabase
    .from("trades")
    .select("entry_price, stop_loss, position_size, profit_loss")
    .eq("user_id", userId);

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
  const { data: profile } = await supabase
    .from("profiles")
    .select("balance")
    .eq("id", userId)
    .maybeSingle();
  const b = (profile as { balance?: number } | null)?.balance;
  if (b != null && Number.isFinite(b)) balance = Number(b);

  if (balance <= 0) return;

  const riskPct = totalRisk / balance;
  if (riskPct > HIGH_RISK_PCT) {
    const pct = (riskPct * 100).toFixed(1);
    await createAlert(
      userId,
      "high_risk",
      `High risk exposure. Your open risk (${pct}% of balance) exceeds 5%. Consider reducing position size or closing some trades.`,
    );
  }
}

/** Run all overtrading/loss-streak/high-risk checks and create alerts when needed */
export async function runAllChecks(userId: string): Promise<void> {
  const supabase = await createServerSupabaseClient();

  await checkOvertrading(supabase, userId);
  await checkLossStreak(supabase, userId);
  await checkHighRisk(supabase, userId);
}
