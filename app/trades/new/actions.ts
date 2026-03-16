"use server";

import { redirect } from "next/navigation";
import { createTrade } from "@/lib/trades";
import { getCurrentUser } from "@/lib/supabase/client";
import { runAllChecks } from "@/lib/alerts";

function num(value: FormDataEntryValue | null) {
  const s = String(value ?? "").trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

function str(value: FormDataEntryValue | null) {
  const s = String(value ?? "").trim();
  return s ? s : null;
}

export async function createTradeAction(formData: FormData) {
  const pair = String(formData.get("pair") ?? "").trim();
  const side = String(formData.get("side") ?? "long") as "long" | "short";

  if (!pair) {
    redirect(`/trades/new?error=${encodeURIComponent("Pair is required.")}`);
  }

  const { id } = await createTrade({
    pair,
    side,
    entry_price: num(formData.get("entry_price")),
    exit_price: num(formData.get("exit_price")),
    stop_loss: num(formData.get("stop_loss")),
    take_profit: num(formData.get("take_profit")),
    position_size: num(formData.get("position_size")),
    profit_loss: num(formData.get("profit_loss")),
    rr: num(formData.get("rr")),
    strategy_id: str(formData.get("strategy_id")),
    notes: str(formData.get("notes")),
  });

  const user = await getCurrentUser();
  if (user) await runAllChecks(user.id);

  redirect(`/trades/${id}`);
}

