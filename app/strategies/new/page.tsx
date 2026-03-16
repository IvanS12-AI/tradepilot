import Link from "next/link";
import { createStrategyAction } from "./actions";

const exampleRules = `{
  "max_trades_per_day": 3,
  "rr_min": 2,
  "session": "London"
}`;

export default async function NewStrategyPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm text-mutedFg">Define a playbook</p>
          <h2 className="mt-1 text-lg font-semibold">New strategy</h2>
        </div>
        <Link
          href="/strategies"
          className="text-sm text-mutedFg underline underline-offset-4 hover:text-fg"
        >
          Back to list
        </Link>
      </div>

      {error ? (
        <div className="rounded-lg border border-border bg-bg px-3 py-2 text-sm text-rose-300">
          {error}
        </div>
      ) : null}

      <form action={createStrategyAction} className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="name">
              Name
            </label>
            <input
              id="name"
              name="name"
              required
              placeholder="London Breakout"
              className="h-10 w-full rounded-md border border-border bg-bg px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="session">
              Session
            </label>
            <select
              id="session"
              name="session"
              defaultValue=""
              className="h-10 w-full rounded-md border border-border bg-bg px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Any</option>
              <option value="Asia">Asia</option>
              <option value="London">London</option>
              <option value="New York">New York</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="risk">
              Risk (% per trade)
            </label>
            <input
              id="risk"
              name="risk"
              inputMode="decimal"
              placeholder="1"
              className="h-10 w-full rounded-md border border-border bg-bg px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="description">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            placeholder="Entry conditions, management rules, etc."
            className="w-full rounded-md border border-border bg-bg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="rules">
            Rules (JSON, optional)
          </label>
          <textarea
            id="rules"
            name="rules"
            rows={6}
            placeholder={exampleRules}
            className="w-full rounded-md border border-border bg-bg px-3 py-2 text-sm font-mono text-xs outline-none focus:ring-2 focus:ring-ring"
          />
          <p className="text-xs text-mutedFg">
            Store structured rules you can later parse programmatically.
          </p>
        </div>

        <button
          type="submit"
          className="h-10 rounded-md bg-primary px-6 text-sm font-medium text-primaryFg hover:opacity-90"
        >
          Create strategy
        </button>
      </form>
    </div>
  );
}

