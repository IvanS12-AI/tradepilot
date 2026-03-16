import Link from "next/link";
import { notFound } from "next/navigation";
import { getStrategyDetail } from "@/lib/strategy-playbook";

function pct(v: number) {
  return `${Math.round(v * 100)}%`;
}

function money(v: number) {
  const sign = v > 0 ? "+" : "";
  return `${sign}${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(v)}`;
}

function formatDate(value: string | null) {
  if (!value) return "—";
  try {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export default async function StrategyDetailPage({
  params,
}: {
  params: { id: string };
}) {
  let strategy = null;
  try {
    strategy = await getStrategyDetail(params.id);
  } catch {
    strategy = null;
  }

  if (!strategy) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm text-mutedFg">Strategy</p>
          <h2 className="mt-1 text-lg font-semibold">{strategy.name}</h2>
        </div>
        <Link
          href="/strategies"
          className="text-sm text-mutedFg underline underline-offset-4 hover:text-fg"
        >
          Back to list
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-border bg-bg p-4 md:col-span-2">
          <p className="text-xs text-mutedFg">Description</p>
          <p className="mt-2 text-sm text-mutedFg">
            {strategy.description || "No description set."}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-bg p-4">
          <p className="text-xs text-mutedFg">Session</p>
          <p className="mt-2 text-sm">
            {strategy.session ?? "Any"}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-bg p-4">
          <p className="text-xs text-mutedFg">Risk / trade</p>
          <p className="mt-2 text-sm">
            {strategy.risk == null ? "—" : `${strategy.risk}%`}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-bg p-4">
        <p className="text-sm font-semibold">Rules (JSON)</p>
        <pre className="mt-2 overflow-x-auto rounded-lg bg-card px-3 py-2 text-xs text-mutedFg">
{JSON.stringify(strategy.rules ?? {}, null, 2)}
        </pre>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-border bg-bg p-4">
          <p className="text-xs text-mutedFg">Trades</p>
          <p className="mt-2 text-2xl font-semibold">
            {strategy.tradesCount}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-bg p-4">
          <p className="text-xs text-mutedFg">Win rate</p>
          <p className="mt-2 text-2xl font-semibold">
            {strategy.tradesCount === 0 ? "—" : pct(strategy.winRate)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-bg p-4">
          <p className="text-xs text-mutedFg">Profit</p>
          <p
            className={[
              "mt-2 text-2xl font-semibold",
              strategy.profit > 0
                ? "text-emerald-400"
                : strategy.profit < 0
                  ? "text-rose-400"
                  : "",
            ].join(" ")}
          >
            {money(strategy.profit)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-bg p-4">
          <p className="text-xs text-mutedFg">Average RR</p>
          <p className="mt-2 text-2xl font-semibold">
            {strategy.averageRr == null
              ? "—"
              : new Intl.NumberFormat("en-US", {
                  maximumFractionDigits: 2,
                  minimumFractionDigits: 2,
                }).format(strategy.averageRr)}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-bg">
        <div className="flex items-center justify-between border-b border-border p-4">
          <p className="text-sm font-semibold">Trades for this strategy</p>
          <Link
            href="/trades/new"
            className="text-sm text-mutedFg underline underline-offset-4 hover:text-fg"
          >
            Add trade
          </Link>
        </div>

        <div className="grid grid-cols-5 gap-2 border-b border-border p-3 text-xs text-mutedFg">
          <span>Date</span>
          <span>Pair</span>
          <span>Side</span>
          <span>Result</span>
          <span>RR</span>
        </div>

        {strategy.trades.length === 0 ? (
          <div className="p-6 text-sm text-mutedFg">
            No trades assigned to this strategy yet.
          </div>
        ) : (
          strategy.trades.map((t) => {
            const pl = t.profit_loss;
            const plClass =
              pl == null
                ? "text-mutedFg"
                : pl > 0
                  ? "text-emerald-400"
                  : "text-rose-400";
            return (
              <Link
                key={t.id}
                href={`/trades/${t.id}`}
                className="grid grid-cols-5 gap-2 border-t border-border/40 p-3 text-sm text-fg hover:bg-muted/70"
              >
                <span className="text-mutedFg">
                  {formatDate(t.trade_date ?? t.created_at)}
                </span>
                <span className="font-medium">{t.pair}</span>
                <span className="text-mutedFg capitalize">{t.side}</span>
                <span className={plClass}>
                  {pl == null ? "—" : money(pl)}
                </span>
                <span className="text-mutedFg">
                  {t.rr == null
                    ? "—"
                    : new Intl.NumberFormat("en-US", {
                        maximumFractionDigits: 2,
                        minimumFractionDigits: 2,
                      }).format(t.rr)}
                </span>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}

