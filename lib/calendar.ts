export type EconomicEvent = {
  date: string;
  country: string;
  event: string;
  impact: string;
  actual: string | number | null;
  forecast: string | number | null;
  previous: string | number | null;
};

type FmpEvent = {
  date: string;
  country: string;
  event: string;
  impact: string;
  actual: string | number | null;
  forecast: string | number | null;
  previous: string | number | null;
};

const MOCK_EVENTS: EconomicEvent[] = [
  {
    date: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    country: "US",
    event: "CPI (YoY)",
    impact: "High",
    actual: null,
    forecast: "3.1%",
    previous: "3.2%",
  },
  {
    date: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
    country: "EU",
    event: "ECB Rate Decision",
    impact: "High",
    actual: null,
    forecast: "4.50%",
    previous: "4.50%",
  },
  {
    date: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
    country: "UK",
    event: "BoE Gov Speech",
    impact: "Medium",
    actual: null,
    forecast: null,
    previous: null,
  },
];

export async function getEconomicEvents(): Promise<EconomicEvent[]> {
  const apiKey = process.env.FMP_API_KEY;
  if (!apiKey) return MOCK_EVENTS;

  try {
    const res = await fetch(
      `https://financialmodelingprep.com/api/v3/economic_calendar?apikey=${apiKey}`,
      { next: { revalidate: 300 } },
    );
    if (!res.ok) return MOCK_EVENTS;

    const data = (await res.json()) as FmpEvent[];
    if (!Array.isArray(data)) return MOCK_EVENTS;

    return data.slice(0, 15).map((event) => ({
      date: event.date,
      country: event.country,
      event: event.event,
      impact: event.impact,
      actual: event.actual ?? null,
      forecast: event.forecast ?? null,
      previous: event.previous ?? null,
    }));
  } catch {
    return MOCK_EVENTS;
  }
}

