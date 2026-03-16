import Link from "next/link";
import { notFound } from "next/navigation";
import { loadTradeForEdit, updateTradeAction } from "./actions";
import { listStrategies } from "@/lib/strategies";

export default async function EditTradePage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  let trade = null;
  try {
    trade = await loadTradeForEdit(params.id);
  } catch {
    trade = null;
  }

  if (!trade) notFound();

  const strategies = await listStrategies();

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm text-mutedFg">Update trade</p>
          <h2 className="mt-1 text-lg font-semibold">Edit trade</h2>
        </div>
        <Link
          href={`/trades/${params.id}`}
          className="text-sm text-mutedFg underline underline-offset-4 hover:text-fg"
        >
          Back to detail
        </Link>
      </div>

      {error ? (
        <div className="rounded-lg border border-border bg-bg px-3 py-2 text-sm text-rose-300">
          {error}
        </div>
      ) : null}

      <form action={updateTradeAction} className="grid gap-4 md:grid-cols-2">
        <input type="hidden" name="id" value={trade.id} />

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="pair">
            Pair
          </label>
          <input
            id="pair"
            name="pair"
            defaultValue={trade.pair}
            required
            className="h-10 w-full rounded-md border border-border bg-bg px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="side">
            Side
          </label>
          <select
            id="side"
            name="side"
            defaultValue={trade.side}
            className="h-10 w-full rounded-md border border-border bg-bg px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="long">Long</option>
            <option value="short">Short</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="entry_price">
            Entry price
          </label>
          <input
            id="entry_price"
            name="entry_price"
            defaultValue={trade.entry_price ?? ""}
            inputMode="decimal"
            className="h-10 w-full rounded-md border border-border bg-bg px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="exit_price">
            Exit price
          </label>
          <input
            id="exit_price"
            name="exit_price"
            defaultValue={trade.exit_price ?? ""}
            inputMode="decimal"
            className="h-10 w-full rounded-md border border-border bg-bg px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="stop_loss">
            Stop loss
          </label>
          <input
            id="stop_loss"
            name="stop_loss"
            defaultValue={trade.stop_loss ?? ""}
            inputMode="decimal"
            className="h-10 w-full rounded-md border border-border bg-bg px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="take_profit">
            Take profit
          </label>
          <input
            id="take_profit"
            name="take_profit"
            defaultValue={trade.take_profit ?? ""}
            inputMode="decimal"
            className="h-10 w-full rounded-md border border-border bg-bg px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="position_size">
            Position size
          </label>
          <input
            id="position_size"
            name="position_size"
            defaultValue={trade.position_size ?? ""}
            inputMode="decimal"
            className="h-10 w-full rounded-md border border-border bg-bg px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="profit_loss">
            Profit / Loss
          </label>
          <input
            id="profit_loss"
            name="profit_loss"
            defaultValue={trade.profit_loss ?? ""}
            inputMode="decimal"
            className="h-10 w-full rounded-md border border-border bg-bg px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="rr">
            R:R
          </label>
          <input
            id="rr"
            name="rr"
            defaultValue={trade.rr ?? ""}
            inputMode="decimal"
            className="h-10 w-full rounded-md border border-border bg-bg px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="strategy_id">
            Strategy
          </label>
          <select
            id="strategy_id"
            name="strategy_id"
            defaultValue={trade.strategy_id ?? ""}
            className="h-10 w-full rounded-md border border-border bg-bg px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">None</option>
            {strategies.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1 md:col-span-2">
          <label className="text-sm font-medium" htmlFor="notes">
            Notes
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={5}
            defaultValue={trade.notes ?? ""}
            className="w-full rounded-md border border-border bg-bg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="md:col-span-2 flex gap-3">
          <button
            type="submit"
            className="h-10 rounded-md bg-primary px-6 text-sm font-medium text-primaryFg hover:opacity-90"
          >
            Save changes
          </button>
          <Link
            href={`/trades/${params.id}`}
            className="h-10 rounded-md border border-border px-4 text-sm font-medium text-mutedFg hover:bg-muted flex items-center"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

