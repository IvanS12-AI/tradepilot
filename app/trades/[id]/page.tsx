import Link from "next/link";
import { notFound } from "next/navigation";
import { getTradeReplayData } from "@/lib/trade-replay";
import { TradeReplayChart } from "@/components/trades/trade-replay-chart";
import { ScreenshotUploadForm } from "@/components/trades/screenshot-upload-form";
import { AiAnalysisCard } from "@/components/trades/ai-analysis";
import Image from "next/image";

function Row({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-bg p-4">
      <p className="text-xs text-mutedFg">{label}</p>
      <div className="mt-2 text-sm text-fg">{value}</div>
    </div>
  );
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

function num(v: number | null) {
  if (v == null) return "—";
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 4,
    minimumFractionDigits: 2,
  }).format(v);
}

function money(v: number | null) {
  if (v == null) return "—";
  const sign = v > 0 ? "+" : "";
  return `${sign}${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(v)}`;
}

export default async function TradeDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const data = await getTradeReplayData(params.id);

  if (!data) notFound();

  const { trade, psychology, screenshots, metrics } = data;
  const pl = trade.profit_loss;
  const plClass =
    pl == null ? "text-mutedFg" : pl > 0 ? "text-emerald-400" : "text-rose-400";

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm text-mutedFg">Trade replay</p>
          <h2 className="mt-1 text-lg font-semibold">{trade.pair}</h2>
        </div>
        <Link
          href="/trades"
          className="text-sm text-mutedFg underline underline-offset-4 hover:text-fg"
        >
          Back to trades
        </Link>
      </div>

      {/* Trade Info */}
      <div className="rounded-xl border border-border bg-bg p-4">
        <p className="mb-4 text-sm font-semibold text-fg">Trade info</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Row label="Pair" value={trade.pair} />
          <Row label="Side" value={<span className="capitalize">{trade.side}</span>} />
          <Row label="Trade date" value={formatDate(trade.trade_date ?? trade.created_at)} />
          <Row label="Entry price" value={num(trade.entry_price)} />
          <Row label="Exit price" value={num(trade.exit_price)} />
          <Row label="Stop loss" value={num(trade.stop_loss)} />
          <Row label="Take profit" value={num(trade.take_profit)} />
          <Row label="Position size" value={num(trade.position_size)} />
          <Row label="Profit / Loss" value={<span className={plClass}>{money(pl)}</span>} />
          <Row label="R:R" value={num(trade.rr)} />
        </div>
      </div>

      {/* Trade Metrics */}
      <div className="rounded-xl border border-border bg-bg p-4">
        <p className="mb-4 text-sm font-semibold text-fg">Trade metrics</p>
        <div className="grid gap-4 sm:grid-cols-3">
          <Row
            label="Profit / Loss"
            value={<span className={plClass}>{money(metrics.profitLoss)}</span>}
          />
          <Row label="Risk reward ratio" value={metrics.riskRewardRatio != null ? num(metrics.riskRewardRatio) : "—"} />
          <Row label="Trade duration" value={metrics.tradeDuration ?? "—"} />
        </div>
      </div>

      {/* Chart */}
      <div>
        <p className="mb-2 text-sm font-semibold text-fg">Chart</p>
        <TradeReplayChart
          pair={trade.pair}
          side={trade.side}
          entry_price={trade.entry_price}
          exit_price={trade.exit_price}
          stop_loss={trade.stop_loss}
          take_profit={trade.take_profit}
        />
      </div>

      {/* Notes */}
      <div className="rounded-xl border border-border bg-bg p-4">
        <p className="text-sm font-semibold text-fg">Notes</p>
        <p className="mt-2 whitespace-pre-wrap text-sm text-mutedFg">
          {trade.notes ?? "—"}
        </p>
      </div>

      {/* Psychology */}
      <div className="rounded-xl border border-border bg-bg p-4">
        <p className="text-sm font-semibold text-fg">Psychology</p>
        {psychology ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Row label="Emotion" value={psychology.emotion ?? "—"} />
            <Row label="Confidence" value={psychology.confidence ?? "—"} />
            <Row label="Mistake" value={psychology.mistake ?? "—"} />
          </div>
        ) : (
          <p className="mt-2 text-sm text-mutedFg">No psychology data for this trade.</p>
        )}
      </div>

      {/* AI Analysis */}
      <AiAnalysisCard
        trade={{
          pair: trade.pair,
          entry: trade.entry_price ?? null,
          exit: trade.exit_price ?? null,
          sl: trade.stop_loss ?? null,
          tp: trade.take_profit ?? null,
          rr: trade.rr ?? null,
          result: trade.profit_loss ?? null,
          notes: trade.notes ?? null,
          psychology: psychology
            ? `Emotion: ${psychology.emotion ?? "—"}, Confidence: ${psychology.confidence ?? "—"}, Mistake: ${psychology.mistake ?? "—"}`
            : null,
        }}
      />

      {/* Screenshots */}
      <div className="rounded-xl border border-border bg-bg p-4">
        <p className="text-sm font-semibold text-fg">Screenshots</p>
        <ScreenshotUploadForm tradeId={trade.id} />
        {screenshots.length > 0 ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {screenshots.map((s) => (
              <div key={s.id} className="overflow-hidden rounded-lg border border-border">
                <div className="relative aspect-video w-full bg-muted">
                  <Image
                    src={s.url}
                    alt={s.caption ?? "Trade screenshot"}
                    fill
                    className="object-contain"
                    sizes="(max-width: 640px) 100vw, 50vw"
                    unoptimized
                  />
                </div>
                {s.caption && (
                  <p className="border-t border-border p-2 text-xs text-mutedFg">
                    {s.caption}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm text-mutedFg">No screenshots uploaded.</p>
        )}
      </div>
    </div>
  );
}
