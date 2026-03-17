import Image from "next/image";
import Link from "next/link";
import type { NewsItem } from "@/lib/news";

function formatRelative(value: string) {
  const then = new Date(value).getTime();
  const diff = Date.now() - then;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (!Number.isFinite(then)) return value;
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(value).toLocaleDateString();
}

export function NewsFeed({ items }: { items: NewsItem[] }) {
  return (
    <div className="rounded-xl border border-border bg-bg">
      <div className="flex items-center justify-between border-b border-border p-4">
        <p className="text-sm font-semibold">Financial news</p>
        <p className="text-xs text-mutedFg">Latest headlines</p>
      </div>

      {items.length === 0 ? (
        <div className="p-4 text-sm text-mutedFg">No news available.</div>
      ) : (
        <div className="max-h-[420px] overflow-y-auto">
          {items.slice(0, 10).map((n, idx) => (
            <Link
              key={`${n.url}-${idx}`}
              href={n.url}
              target={n.url.startsWith("http") ? "_blank" : undefined}
              rel={n.url.startsWith("http") ? "noopener noreferrer" : undefined}
              className="flex gap-3 border-b border-border/60 p-4 transition-colors hover:bg-muted last:border-b-0"
            >
              <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                {n.image ? (
                  <Image
                    src={n.image}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="80px"
                    unoptimized
                  />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-muted to-bg" />
                )}
              </div>

              <div className="min-w-0">
                <p className="line-clamp-2 text-sm font-medium text-fg">
                  {n.title}
                </p>
                <p className="mt-1 text-xs text-mutedFg">
                  {n.source} · {formatRelative(n.publishedAt)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function NewsFeedSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-bg">
      <div className="flex items-center justify-between border-b border-border p-4">
        <div className="h-4 w-28 rounded bg-muted" />
        <div className="h-3 w-24 rounded bg-muted" />
      </div>
      <div className="p-4 space-y-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex gap-3">
            <div className="h-14 w-20 rounded-md bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-5/6 rounded bg-muted" />
              <div className="h-3 w-1/3 rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

