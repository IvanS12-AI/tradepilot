export type MarketNewsItem = {
  id: number;
  title: string;
  source: string;
  time: string; // relative e.g. "2 hours ago"
  impactLabel: string;
  url?: string;
};

type FinnhubArticle = {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image: string;
  source: string;
  summary: string;
  url: string;
};

function relativeTime(epochSeconds: number): string {
  const now = Date.now();
  const then = epochSeconds * 1000;
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} minute${diffMins === 1 ? "" : "s"} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
  return new Date(then).toLocaleDateString();
}

function impactFromCategory(category: string): string {
  const map: Record<string, string> = {
    crypto: "Crypto",
    forex: "Forex",
    merger: "M&A",
    general: "Market",
  };
  return map[category] ?? "Market";
}

const MOCK_NEWS: MarketNewsItem[] = [
  {
    id: 1,
    title: "Fed signals possible rate cuts",
    source: "Bloomberg",
    time: "2 hours ago",
    impactLabel: "High",
  },
  {
    id: 2,
    title: "Bitcoin breaks key resistance",
    source: "CoinDesk",
    time: "3 hours ago",
    impactLabel: "Crypto",
  },
  {
    id: 3,
    title: "US CPI data coming later today",
    source: "Reuters",
    time: "4 hours ago",
    impactLabel: "High",
  },
  {
    id: 4,
    title: "S&P 500 futures edge higher ahead of earnings",
    source: "CNBC",
    time: "5 hours ago",
    impactLabel: "Market",
  },
  {
    id: 5,
    title: "Oil prices steady as demand outlook softens",
    source: "Reuters",
    time: "6 hours ago",
    impactLabel: "Market",
  },
];

export async function getMarketNews(limit = 5): Promise<MarketNewsItem[]> {
  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey) {
    return MOCK_NEWS.slice(0, limit);
  }

  try {
    const res = await fetch(
      `https://finnhub.io/api/v1/news?category=general&token=${apiKey}`,
      { next: { revalidate: 300 } }
    );
    if (!res.ok) return MOCK_NEWS.slice(0, limit);

    const data = (await res.json()) as FinnhubArticle[];
    if (!Array.isArray(data) || data.length === 0) return MOCK_NEWS.slice(0, limit);

    return data.slice(0, limit).map((a) => ({
      id: a.id,
      title: a.headline,
      source: a.source,
      time: relativeTime(a.datetime),
      impactLabel: impactFromCategory(a.category),
      url: a.url,
    }));
  } catch {
    return MOCK_NEWS.slice(0, limit);
  }
}
