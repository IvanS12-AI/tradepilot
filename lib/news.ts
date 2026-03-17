export type NewsItem = {
  title: string;
  url: string;
  image: string | null;
  source: string;
  publishedAt: string;
};

type FinnhubArticle = {
  category: string;
  datetime: number; // epoch seconds
  headline: string;
  id: number;
  image: string;
  source: string;
  summary: string;
  url: string;
};

type NewsApiResponse = {
  status: string;
  articles: Array<{
    title: string;
    url: string;
    urlToImage: string | null;
    source: { name: string };
    publishedAt: string;
  }>;
};

const MOCK_NEWS: NewsItem[] = [
  {
    title: "Fed signals possible rate cuts",
    url: "#",
    image: null,
    source: "Bloomberg",
    publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: "Bitcoin breaks key resistance",
    url: "#",
    image: null,
    source: "CoinDesk",
    publishedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: "US CPI data coming later today",
    url: "#",
    image: null,
    source: "Reuters",
    publishedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
  },
];

// Uses a free API key if present. If unset/unavailable, falls back to sample headlines.
export async function getMarketNews(): Promise<NewsItem[]> {
  const newsApiKey = process.env.NEWSAPI_KEY;
  const finnhubKey = process.env.FINNHUB_API_KEY;

  // Prefer NewsAPI when configured (matches the function signature in the prompt).
  if (newsApiKey) {
    try {
      const res = await fetch(
        `https://newsapi.org/v2/top-headlines?category=business&pageSize=10&apiKey=${newsApiKey}`,
        { next: { revalidate: 300 } },
      );
      if (!res.ok) return MOCK_NEWS;
      const data = (await res.json()) as NewsApiResponse;
      const articles = Array.isArray(data.articles) ? data.articles : [];
      return articles
        .filter((a) => a?.title && a?.url)
        .map((item) => ({
          title: item.title,
          url: item.url,
          image: item.urlToImage ?? null,
          source: item.source?.name ?? "Unknown",
          publishedAt: item.publishedAt,
        }));
    } catch {
      return MOCK_NEWS;
    }
  }

  // Otherwise use Finnhub if configured.
  if (finnhubKey) {
    try {
      const res = await fetch(
        `https://finnhub.io/api/v1/news?category=general&token=${finnhubKey}`,
        { next: { revalidate: 300 } },
      );
      if (!res.ok) return MOCK_NEWS;
      const data = (await res.json()) as FinnhubArticle[];
      if (!Array.isArray(data)) return MOCK_NEWS;
      return data.slice(0, 10).map((item) => ({
        title: item.headline,
        url: item.url,
        image: item.image || null,
        source: item.source,
        publishedAt: new Date(item.datetime * 1000).toISOString(),
      }));
    } catch {
      return MOCK_NEWS;
    }
  }

  return MOCK_NEWS;
}

