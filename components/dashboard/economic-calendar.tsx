import type { EconomicEvent } from "@/lib/calendar";

function impactClass(impact: string) {
  const v = impact.toLowerCase();
  if (v.includes("high")) return "bg-rose-500/15 text-rose-300 border-rose-500/30";
  if (v.includes("medium")) return "bg-amber-500/15 text-amber-300 border-amber-500/30";
  return "bg-zinc-500/15 text-zinc-300 border-zinc-500/30";
}

function fmtTime(value: string) {
  const d = new Date(value);
  if (!Number.isFinite(d.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit" }).format(d);
}

function currencyFromCountry(country: string) {
  const map: Record<string, string> = {
    US: "USD",
    EU: "EUR",
    GB: "GBP",
    UK: "GBP",
    JP: "JPY",
    CA: "CAD",
    AU: "AUD",
    NZ: "NZD",
    CH: "CHF",
  };
  return map[country.toUpperCase()] ?? country.toUpperCase();
}

export function EconomicCalendar({ items }: { items: EconomicEvent[] }) {
  return (
    <div className="rounded-xl border border-border bg-bg">
      <div className="flex items-center justify-between border-b border-border p-4">
        <p className="text-sm font-semibold">Economic calendar</p>
        <p className="text-xs text-mutedFg">Upcoming events</p>
      </div>

      {items.length === 0 ? (
        <div className="p-4 text-sm text-mutedFg">No events available.</div>
      ) : (
        <div className="max-h-[420px] overflow-x-auto overflow-y-auto">
          <table className="min-w-[700px] w-full text-sm">
            <thead className="sticky top-0 bg-bg">
              <tr className="border-b border-border text-xs text-mutedFg">
                <th className="px-4 py-3 text-left font-medium">Time</th>
                <th className="px-4 py-3 text-left font-medium">Currency</th>
                <th className="px-4 py-3 text-left font-medium">Event</th>
                <th className="px-4 py-3 text-left font-medium">Impact</th>
                <th className="px-4 py-3 text-left font-medium">Forecast</th>
                <th className="px-4 py-3 text-left font-medium">Previous</th>
              </tr>
            </thead>
            <tbody>
              {items.slice(0, 15).map((e, idx) => (
                <tr
                  key={`${e.date}-${e.event}-${idx}`}
                  className="border-b border-border/60 transition-colors hover:bg-muted last:border-b-0"
                >
                  <td className="px-4 py-3 text-mutedFg">{fmtTime(e.date)}</td>
                  <td className="px-4 py-3 font-medium">{currencyFromCountry(e.country)}</td>
                  <td className="px-4 py-3">{e.event}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-md border px-2 py-1 text-[11px] font-medium ${impactClass(e.impact)}`}>
                      {e.impact || "Low"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-mutedFg">{e.forecast ?? "—"}</td>
                  <td className="px-4 py-3 text-mutedFg">{e.previous ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function EconomicCalendarSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-bg">
      <div className="flex items-center justify-between border-b border-border p-4">
        <div className="h-4 w-36 rounded bg-muted" />
        <div className="h-3 w-28 rounded bg-muted" />
      </div>
      <div className="p-4 space-y-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="h-10 w-full rounded bg-muted" />
        ))}
      </div>
    </div>
  );
}

