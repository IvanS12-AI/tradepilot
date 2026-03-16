import Link from "next/link";
import { listTrades } from "@/lib/trades";
import { listStrategies } from "@/lib/strategies";
import { deleteTradeAction } from "./actions";

function formatDate(value: string) {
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

function formatResult(pl: number | null) {
  if (pl == null) return { label: "—", className: "text-mutedFg" };
  if (pl === 0) return { label: "$0", className: "text-mutedFg" };
  const label = `${pl > 0 ? "+" : ""}${pl}`;
  return {
    label,
    className: pl > 0 ? "text-emerald-400" : "text-rose-400",
  };
}

export default async function TradesPage({
  searchParams,
}: {
  searchParams?: { q?: string; strategy?: string; sort?: string };
}) {
  const q = searchParams?.q ?? "";
  const strategy = searchParams?.strategy ?? "all";
  const sort = searchParams?.sort === "date_asc" ? "date_asc" : "date_desc";

  const [trades, strategies] = await Promise.all([
    listTrades({
      search: q,
      strategyId: strategy,
      sort,
    }),
    listStrategies(),
  ]);

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-sm text-mutedFg">Your trade log</p>
          <h2 className="mt-1 text-lg font-semibold">Trades</h2>
        </div>
        <Link
          href="/trades/new"
          className="inline-flex h-9 items-center rounded-md bg-primary px-3.5 text-sm font-medium text-primaryFg hover:opacity-90"
        >
          Add trade
        </Link>
      </div>

      <form className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-bg p-3 text-sm">
        <div className="flex-1 min-w-[160px]">
          <input
            type="search"
            name="q"
            placeholder="Search pair…"
            defaultValue={q}
            className="h-9 w-full rounded-md border border-border bg-bg px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex items-center gap-2 min-w-[160px]">
          <label htmlFor="strategy" className="text-xs text-mutedFg">
            Strategy
          </label>
          <select
            id="strategy"
            name="strategy"
            defaultValue={strategy}
            className="h-9 flex-1 rounded-md border border-border bg-bg px-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="all">All</option>
            <option value="none">Unassigned</option>
            {strategies.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2 min-w-[140px]">
          <label htmlFor="sort" className="text-xs text-mutedFg">
            Sort
          </label>
          <select
            id="sort"
            name="sort"
            defaultValue={sort}
            className="h-9 flex-1 rounded-md border border-border bg-bg px-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="date_desc">Newest first</option>
            <option value="date_asc">Oldest first</option>
          </select>
        </div>
        <button
          type="submit"
          className="h-9 rounded-md border border-border px-3 text-xs font-medium text-mutedFg hover:bg-muted"
        >
          Apply
        </button>
      </form>

      <div className="overflow-hidden rounded-xl border border-border bg-bg">
        <div className="grid grid-cols-[1fr_1fr_1fr_80px_1fr_auto] gap-2 border-b border-border p-3 text-xs text-mutedFg">
          <span>Date</span>
          <span>Pair</span>
          <span>Result</span>
          <span>RR</span>
          <span>Strategy</span>
          <span />
        </div>

        {trades.length === 0 ? (
          <div className="p-6 text-sm text-mutedFg">
            No trades yet.{" "}
            <Link className="text-fg underline underline-offset-4" href="/trades/new">
              Add your first trade
            </Link>
            .
          </div>
        ) : (
          trades.map((t) => {
            const result = formatResult(t.profit_loss ?? null);
            return (
              <div
                key={t.id}
                className="grid grid-cols-[1fr_1fr_1fr_80px_1fr_auto] gap-2 border-t border-border/40 p-3 text-sm text-fg hover:bg-muted/70"
              >
                <Link
                  href={`/trades/${t.id}`}
                  className="contents [&>span]:hover:underline [&>span]:underline-offset-4"
                >
                  <span className="text-mutedFg">{formatDate(t.created_at)}</span>
                  <span className="font-medium">{t.pair}</span>
                  <span className={result.className}>{result.label}</span>
                  <span className="text-mutedFg">{t.rr ?? "—"}</span>
                  <span className="text-mutedFg">{t.strategy_id ?? "—"}</span>
                </Link>
                <span className="flex items-center justify-end gap-2 text-xs">
                  <Link
                    href={`/trades/${t.id}/edit`}
                    className="text-mutedFg hover:text-fg hover:underline underline-offset-4"
                  >
                    Edit
                  </Link>
                  <form action={deleteTradeAction} className="inline">
                    <input type="hidden" name="id" value={t.id} />
                    <button
                      type="submit"
                      className="text-rose-400 hover:text-rose-300"
                    >
                      Delete
                    </button>
                  </form>
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

