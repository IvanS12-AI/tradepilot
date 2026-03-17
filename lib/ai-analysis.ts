export type AiTradeInput = {
  pair: string;
  entry: number | null;
  exit: number | null;
  sl: number | null;
  tp: number | null;
  rr: number | null;
  result: number | null; // profit/loss
  notes?: string | null;
  psychology?: string | null;
};

export async function analyzeTrade(trade: AiTradeInput): Promise<string> {
  const prompt = `
You are a professional trading coach.

Analyze this trade:

Pair: ${trade.pair}
Entry: ${trade.entry ?? "—"}
Exit: ${trade.exit ?? "—"}
Stop Loss: ${trade.sl ?? "—"}
Take Profit: ${trade.tp ?? "—"}
RR: ${trade.rr ?? "—"}
Result: ${trade.result ?? "—"}

Notes: ${trade.notes || "none"}
Psychology: ${trade.psychology || "none"}

Give feedback:

1. What was done well
2. What was done wrong
3. Risk management analysis
4. Psychology insights
5. Specific improvement advice

Keep it short and actionable. Use bullet points under each section.
`;

  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error || "AI request failed");
  }

  const data = (await res.json()) as { text?: string };
  return data.text ?? "";
}

