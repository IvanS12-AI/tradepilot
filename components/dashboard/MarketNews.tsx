import Link from "next/link";
import type { MarketNewsItem } from "@/lib/market-news";

export function MarketNews({ items }: { items: MarketNewsItem[] }) {
  return (
    <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-5">
      <h3 className="text-sm font-semibold text-white">Market News</h3>
      <ul className="mt-4 space-y-1">
        {items.slice(0, 5).map((item) => (
          <li key={item.id}>
            <Link
              href={item.url ?? "#"}
              target={item.url ? "_blank" : undefined}
              rel={item.url ? "noopener noreferrer" : undefined}
              className="block rounded-lg px-2 py-2.5 text-sm transition-colors hover:bg-neutral-800"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-medium text-neutral-200">
                  • {item.title}
                </span>
                <span className="shrink-0 rounded bg-neutral-700 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-neutral-300">
                  {item.impactLabel}
                </span>
              </div>
              <p className="mt-1 text-xs text-neutral-500">
                Source: {item.source} · {item.time}
              </p>
            </Link>
          </li>
        ))}
      </ul>
      {items.length === 0 && (
        <p className="mt-4 text-sm text-neutral-500">No news available.</p>
      )}
    </div>
  );
}
